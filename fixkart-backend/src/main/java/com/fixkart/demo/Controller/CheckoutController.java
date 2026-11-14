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
            @NotBlank @Size(max=500) String deliveryAddress,
            @NotBlank @Pattern(regexp="[A-Za-z0-9_-]{16,64}") String requestKey, @PositiveOrZero BigDecimal reviewedUnitPrice, @PositiveOrZero BigDecimal reviewedTotal) {}

    public record Receipt(Long id, Long productId, String productName, Integer quantity, BigDecimal originalTotal, BigDecimal discount, BigDecimal totalPrice, String status) {
        static Receipt from(Order order) {
            return new Receipt(order.getId(), order.getProduct().getId(), order.getProduct().getName(),
                    order.getQuantity(), order.getOriginalTotal(), order.getDiscount(), order.getTotalPrice(), order.getStatus());
        }
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Receipt checkout(Authentication user, @Valid @RequestBody CheckoutRequest request) {
        return Receipt.from(orders.checkout(Long.valueOf(user.getName()), request.productId(),
                request.quantity(), request.deliveryAddress().trim(), request.requestKey(), request.reviewedUnitPrice(), request.reviewedTotal()));
    }

    @GetMapping("/{id}")
    public Receipt receipt(Authentication user, @PathVariable Long id) {
        return Receipt.from(orders.customerReceipt(Long.valueOf(user.getName()), id));
    }
}
