package com.fixkart.demo.Service;

import com.fixkart.demo.Entity.Customer;
import com.fixkart.demo.Entity.Order;
import com.fixkart.demo.Entity.OrderStatusHistory;
import com.fixkart.demo.Repository.OrderStatusHistoryRepository;
import com.fixkart.demo.Entity.Product;
import com.fixkart.demo.Repository.CustomerRepository;
import com.fixkart.demo.Repository.OrderRepository;
import com.fixkart.demo.Repository.ProductRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class OrderService {
    private static final List<String> LIFECYCLE = List.of(
            "PLACED", "CONFIRMED", "PROCESSING", "PACKED", "SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED");
    private final com.fixkart.demo.Repository.CustomerAddressRepository addresses;
    private final PromotionPricing pricing;
    private final OrderRepository orders;
    private final OrderStatusHistoryRepository history;
    private final CustomerRepository customers;
    private final ProductRepository products;
    public OrderService(OrderRepository orders, CustomerRepository customers, ProductRepository products, PromotionPricing pricing, com.fixkart.demo.Repository.CustomerAddressRepository addresses, OrderStatusHistoryRepository history) {
        this.addresses = addresses;
        this.history = history;
        this.pricing = pricing;
        this.orders = orders; this.customers = customers; this.products = products;
    }
    @Transactional
    public Order placeOrder(Long customerId, Long productId, Integer quantity, String type) {
        return placeOrder(customerId, productId, quantity, type, null, null);
    }

    private Order placeOrder(Long customerId, Long productId, Integer quantity, String type, java.math.BigDecimal reviewedPrice, java.math.BigDecimal reviewedTotal) {
        if (quantity == null || quantity < 1) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Quantity must be at least 1");
        Customer customer = customers.findById(customerId).orElseThrow(() -> ProductService.missing("Customer", customerId));
        Product product = products.findByIdForUpdate(productId).orElseThrow(() -> ProductService.missing("Product", productId));
        if (reviewedPrice != null && product.getPrice().compareTo(reviewedPrice) != 0)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Product price changed");
        if (product.getStock() < quantity) throw new ResponseStatusException(HttpStatus.CONFLICT, "Insufficient product stock");
        var quote = pricing.quote(product, quantity);
        if ((reviewedTotal == null && reviewedPrice != null && quote.discount().signum() > 0)
                || (reviewedTotal != null && quote.totalPrice().compareTo(reviewedTotal) != 0))
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Checkout total changed");
        product.setStock(product.getStock() - quantity);
        Order order = new Order();
        order.setCustomer(customer); order.setProduct(product); order.setQuantity(quantity);
        order.setType(type); order.setStatus("PLACED");
        order.setOriginalTotal(quote.originalTotal());
        order.setDiscount(quote.discount());
        order.setTotalPrice(quote.totalPrice());
        order.setOrderDate(LocalDateTime.now());
        return orders.save(order);
    }
    @Transactional(isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED)
    public Order checkout(Long customerId, Long productId, Integer quantity, String address, String key, java.math.BigDecimal reviewedPrice, java.math.BigDecimal reviewedTotal, Long savedAddressId) {
        customers.findByIdForCheckout(customerId).orElseThrow(() -> ProductService.missing("Customer", customerId));
        var previous = orders.findByCustomerIdAndRequestKey(customerId, key);
        if (previous.isPresent()) {
            Order order = previous.get();
            if (!order.getProduct().getId().equals(productId) || !order.getQuantity().equals(quantity)
                    || !address.equals(order.getDeliveryAddress()))
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Request key already used for different checkout details");
            return order;
        }
        if (savedAddressId != null && !addresses.existsByIdAndCustomerId(savedAddressId, customerId))
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Saved address not found");
        if (reviewedTotal == null && reviewedPrice == null)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Review the checkout total before ordering");
        Order order = placeOrder(customerId, productId, quantity, "PURCHASE", reviewedPrice, reviewedTotal);
        order.setDeliveryAddress(address);
        order.setRequestKey(key);
        return order;
    }

    @Transactional(isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED)
    public Order recoverCheckout(Long customerId, String key) {
        customers.findByIdForCheckout(customerId).orElseThrow(() -> ProductService.missing("Customer", customerId));
        return orders.findByCustomerIdAndRequestKey(customerId, key)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Checkout receipt not found"));
    }

    public Order customerReceipt(Long customerId, Long id) {
        return orders.findByIdAndCustomerId(id, customerId)
                .orElseThrow(() -> ProductService.missing("Order", id));
    }

    @Transactional
    public Order setArchived(Long id, boolean archived) {
        Order order = orders.findByIdForUpdate(id).orElseThrow(() -> ProductService.missing("Order", id));
        if (archived && !"DELIVERED".equals(order.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only delivered orders can be archived");
        }
        if (archived && order.getArchivedAt() == null) order.setArchivedAt(java.time.Instant.now());
        if (!archived) order.setArchivedAt(null);
        return order;
    }

    public List<Order> getAllOrders() { return orders.findAll(); }
    public Order getOrderById(Long id) { return orders.findById(id).orElseThrow(() -> ProductService.missing("Order", id)); }
    public List<Order> getOrdersByCustomer(Long customerId) {
        if (!customers.existsById(customerId)) throw ProductService.missing("Customer", customerId);
        return orders.findByCustomerId(customerId);
    }
    public List<OrderStatusHistory> getStatusHistory(Long id) {
        getOrderById(id);
        return history.findByOrderIdOrderByIdDesc(id);
    }

    @Transactional
    public Order updateOrderStatus(Long id, long expectedRevision, String status, String admin) {
        Order order = lockStatus(id, expectedRevision);
        int current = LIFECYCLE.indexOf(order.getStatus());
        int next = LIFECYCLE.indexOf(status);
        if (current < 0 || next != current + 1)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Only the next fulfillment status is allowed");
        return recordStatus(order, status, admin, "Normal fulfillment update");
    }

    @Transactional
    public Order correctOrderStatus(Long id, long expectedRevision, String status, String reason,
            boolean terminalConfirmed, String admin) {
        Order order = lockStatus(id, expectedRevision);
        int current = LIFECYCLE.indexOf(order.getStatus());
        int next = LIFECYCLE.indexOf(status);
        if (current <= 0 || next != current - 1)
            throw new ResponseStatusException(HttpStatus.CONFLICT,
                    "Corrections can only return to the previous fulfillment stage. Cancelled orders require inventory reconciliation.");
        if ("DELIVERED".equals(order.getStatus()) && !terminalConfirmed)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Confirm the delivered status correction separately");
        if (reason == null || reason.isBlank() || reason.length() > 500)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a correction reason up to 500 characters");
        return recordStatus(order, status, admin, reason.strip());
    }

    private Order lockStatus(Long id, long expectedRevision) {
        Order order = orders.findByIdForUpdate(id).orElseThrow(() -> ProductService.missing("Order", id));
        if (order.getStatusRevision() != expectedRevision)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Order status changed. Refresh and review the latest status.");
        return order;
    }

    private Order recordStatus(Order order, String status, String admin, String reason) {
        history.save(new OrderStatusHistory(order, order.getStatus(), status, admin, reason));
        order.setStatus(status);
        order.advanceStatusRevision();
        return orders.save(order);
    }

    @Transactional
    public Order cancelOrder(Long id, long expectedRevision, String admin) {
        Order order = lockStatus(id, expectedRevision);
        if ("CANCELLED".equalsIgnoreCase(order.getStatus())) return order;
        if (!"PLACED".equalsIgnoreCase(order.getStatus())) throw new ResponseStatusException(HttpStatus.CONFLICT, "Only a placed order can be cancelled");
        Product product = products.findByIdForUpdate(order.getProduct().getId()).orElseThrow(() -> ProductService.missing("Product", order.getProduct().getId()));
        long restoredStock = (long) product.getStock() + order.getQuantity();
        if (restoredStock < 0 || restoredStock > Integer.MAX_VALUE)
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Cancellation would exceed the valid stock range");
        product.setStock((int) restoredStock);
        return recordStatus(order, "CANCELLED", admin, "Order cancelled and stock restored");
    }
}
