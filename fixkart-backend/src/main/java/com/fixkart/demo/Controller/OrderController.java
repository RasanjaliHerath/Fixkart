package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.Order;
import com.fixkart.demo.Service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.security.Principal;
import jakarta.validation.constraints.*;
import com.fixkart.demo.Entity.OrderStatusHistory;

@RestController
@RequestMapping("/api/orders")
public class OrderController {
    private final OrderService orders;
    public OrderController(OrderService orders) { this.orders = orders; }
    @GetMapping public List<Order> getAllOrders() { return orders.getAllOrders(); }
    @GetMapping("/{id}") public Order getOrder(@PathVariable Long id) { return orders.getOrderById(id); }
    @GetMapping("/customer/{customerId}") public List<Order> byCustomer(@PathVariable Long customerId) { return orders.getOrdersByCustomer(customerId); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public Order placeOrder(@Valid @RequestBody OrderRequest request) {
        return orders.placeOrder(request.customerId(), request.productId(), request.quantity(), request.type());
    }
    public record StatusChange(@NotBlank String status, @NotNull @PositiveOrZero Long expectedRevision) {}
    public record StatusCorrection(@NotBlank String status, @NotNull @PositiveOrZero Long expectedRevision,
            @NotBlank @Size(max = 500) String reason, boolean terminalConfirmed) {}

    @GetMapping("/{id}/status-history")
    public List<OrderStatusHistory> history(@PathVariable Long id) { return orders.getStatusHistory(id); }

    @PatchMapping("/{id}/status")
    public Order updateStatus(@PathVariable Long id, @Valid @RequestBody StatusChange change, Principal admin) {
        return orders.updateOrderStatus(id, change.expectedRevision(), change.status(), admin.getName());
    }

    @PatchMapping("/{id}/status-correction")
    public Order correctStatus(@PathVariable Long id, @Valid @RequestBody StatusCorrection correction, Principal admin) {
        return orders.correctOrderStatus(id, correction.expectedRevision(), correction.status(), correction.reason(),
                correction.terminalConfirmed(), admin.getName());
    }
    public record ArchiveStatus(@jakarta.validation.constraints.NotNull Boolean archived) {}
    @PatchMapping("/{id}/archive")
    public Order archive(@PathVariable Long id, @Valid @RequestBody ArchiveStatus status) {
        return orders.setArchived(id, status.archived());
    }
    public record Cancellation(@NotNull @PositiveOrZero Long expectedRevision) {}
    @PatchMapping("/{id}/cancel")
    public Order cancel(@PathVariable Long id, @Valid @RequestBody Cancellation cancellation, Principal admin) {
        return orders.cancelOrder(id, cancellation.expectedRevision(), admin.getName());
    }
}
