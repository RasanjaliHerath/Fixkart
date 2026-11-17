package com.fixkart.demo.Controller;

import com.fixkart.demo.Repository.*;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminOverviewController {
    private final ProductRepository products;
    private final CustomerRepository customers;
    private final OrderRepository orders;
    private final RepairBookingRepository repairs;

    public AdminOverviewController(ProductRepository products, CustomerRepository customers,
            OrderRepository orders, RepairBookingRepository repairs) {
        this.products = products;
        this.customers = customers;
        this.orders = orders;
        this.repairs = repairs;
    }

    public record Activity(Long id, String name, String status) {}
    public record Overview(long products, long customers, long orders, long repairs,
            long pendingOrders, long pendingRepairs, long lowStock, List<Activity> recentOrders, List<Activity> recentRepairs) {}
    public record CustomerSummary(Long id, String name, String email, String phone, String address,
            long orders, long repairs, boolean deactivated) {}

    // Get dashboard totals and recent activity
    @GetMapping("/overview")
    public Overview overview() {
        return new Overview(products.count(), customers.countByPasswordHashIsNotNull(), orders.count(), repairs.count(),
                orders.countByStatus("PLACED"), repairs.countByStatus("PENDING"), products.countByStockLessThanEqual(5),
                orders.findTop5ByOrderByOrderDateDescIdDesc().stream()
                        .map(order -> new Activity(order.getId(), order.getProduct().getName(), order.getStatus())).toList(),
                repairs.findTop5ByOrderByBookingDateDescIdDesc().stream()
                        .map(booking -> new Activity(booking.getId(), booking.getDeviceModel(), booking.getStatus())).toList());
    }

    // List customers by account status
    @GetMapping("/customers")
    public List<CustomerSummary> customers(@RequestParam(defaultValue = "false") boolean deactivated) {
        return customers.findByDeactivated(deactivated).stream().map(customer -> new CustomerSummary(customer.getId(),
                customer.getName(), customer.getEmail(), customer.getPhone(), customer.getAddress(),
                orders.countByCustomerId(customer.getId()), repairs.countByCustomerId(customer.getId()), customer.isDeactivated())).toList();
    }
}
