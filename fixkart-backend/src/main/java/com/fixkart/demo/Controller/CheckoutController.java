package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.Order;
import com.fixkart.demo.Service.OrderService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/checkout")
public class CheckoutController {
    private final OrderService orders;
    public CheckoutController(OrderService orders) { this.orders = orders; }

    public record CheckoutRequest(@NotNull @Positive Long productId, @NotNull @Positive Integer quantity,
            @Size(max=500) String deliveryAddress, @Valid Delivery delivery, @Positive Long savedAddressId,
            @NotBlank @Pattern(regexp="[A-Za-z0-9_-]{16,64}") String requestKey, @PositiveOrZero BigDecimal reviewedUnitPrice, @PositiveOrZero BigDecimal reviewedTotal) {}

    public record Delivery(@NotBlank @Size(min=5,max=160) String address1,
            @Size(max=140) String address2, @NotBlank @Size(max=80) String city,
            @NotBlank String district, @Pattern(regexp="[0-9]{0,5}") String postalCode,
            @Size(max=300) String notes) {
        private static final java.util.Set<String> DISTRICTS = java.util.Set.of("Ampara", "Anuradhapura", "Badulla", "Batticaloa", "Colombo", "Galle", "Gampaha", "Hambantota", "Jaffna", "Kalutara", "Kandy", "Kegalle", "Kilinochchi", "Kurunegala", "Mannar", "Matale", "Matara", "Monaragala", "Mullaitivu", "Nuwara Eliya", "Polonnaruwa", "Puttalam", "Ratnapura", "Trincomalee", "Vavuniya");

        String snapshot() {
            if (address1.strip().length() < 5 || !DISTRICTS.contains(district)
                    || (postalCode != null && !postalCode.isEmpty() && postalCode.length() != 5))
                throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST, "Check delivery details");
            return java.util.stream.Stream.of(address1, address2, city, district, postalCode, notes)
                    .filter(value -> value != null && !value.isBlank()).map(String::strip)
                    .collect(java.util.stream.Collectors.joining(", "));
        }
    }

    public record Receipt(Long id, Long productId, String productName, Integer quantity, BigDecimal originalTotal, BigDecimal discount, BigDecimal totalPrice, String status) {
        static Receipt from(Order order) {
            return new Receipt(order.getId(), order.getProduct().getId(), order.getProduct().getName(),
                    order.getQuantity(), order.getOriginalTotal(), order.getDiscount(), order.getTotalPrice(), order.getStatus());
        }
    }

    // Place an order for the signed-in customer
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Receipt checkout(Authentication user, @Valid @RequestBody CheckoutRequest request) {
        String snapshot = request.delivery() == null ? request.deliveryAddress() : request.delivery().snapshot();
        if (snapshot == null || snapshot.isBlank() || snapshot.length() > 500
                || (request.savedAddressId() != null && request.delivery() == null))
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST, "Check delivery details");
        return Receipt.from(orders.checkout(Long.valueOf(user.getName()), request.productId(),
                request.quantity(), snapshot.strip(), request.requestKey(), request.reviewedUnitPrice(), request.reviewedTotal(), request.savedAddressId()));
    }

    // Recover a checkout receipt by request key
    @GetMapping("/attempts/{key}")
    public Receipt recover(Authentication user, @PathVariable @Pattern(regexp="[A-Za-z0-9_-]{16,64}") String key) {
        return Receipt.from(orders.recoverCheckout(Long.valueOf(user.getName()), key));
    }

    // Get a receipt for the signed-in customer
    @GetMapping("/{id}")
    public Receipt receipt(Authentication user, @PathVariable Long id) {
        return Receipt.from(orders.customerReceipt(Long.valueOf(user.getName()), id));
    }
}
