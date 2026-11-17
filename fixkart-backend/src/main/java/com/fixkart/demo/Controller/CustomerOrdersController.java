package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.Order;
import com.fixkart.demo.Service.OrderService;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class CustomerOrdersController {
    private final OrderService orders;

    public CustomerOrdersController(OrderService orders) {
        this.orders = orders;
    }

    public record Summary(Long id, Long productId, String productName, Integer quantity,
            BigDecimal originalTotal, BigDecimal discount, BigDecimal totalPrice, String status, LocalDateTime orderDate) {
        static Summary from(Order order) {
            return new Summary(order.getId(), order.getProduct().getId(), order.getProduct().getName(),
                    order.getQuantity(), order.getOriginalTotal(), order.getDiscount(), order.getTotalPrice(), order.getStatus(), order.getOrderDate());
        }
    }

    // List orders for the signed-in customer
    @GetMapping("/api/orders/my")
    public List<Summary> myOrders(Authentication user) {
        return orders.getOrdersByCustomer(Long.valueOf(user.getName())).stream()
                .sorted(Comparator.comparing(Order::getOrderDate).thenComparing(Order::getId).reversed())
                .map(Summary::from)
                .toList();
    }
}
