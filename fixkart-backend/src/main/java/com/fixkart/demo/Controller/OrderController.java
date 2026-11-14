package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.Order;
import com.fixkart.demo.Service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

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
    @PatchMapping("/{id}/status") public Order updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        return orders.updateOrderStatus(id, body.get("status"));
    }
    @PatchMapping("/{id}/cancel") public Order cancel(@PathVariable Long id) { return orders.cancelOrder(id); }
}
