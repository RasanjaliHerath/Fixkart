package com.fixkart.demo;

import com.fixkart.demo.Entity.Customer;
import com.fixkart.demo.Entity.Order;
import com.fixkart.demo.Entity.Product;
import com.fixkart.demo.Repository.CustomerRepository;
import com.fixkart.demo.Repository.OrderRepository;
import com.fixkart.demo.Repository.ProductRepository;
import com.fixkart.demo.Service.OrderService;
import org.junit.jupiter.api.Test;
import java.math.BigDecimal;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

class OrderServiceTest {
    private final OrderRepository orders = mock(OrderRepository.class);
    private final CustomerRepository customers = mock(CustomerRepository.class);
    private final ProductRepository products = mock(ProductRepository.class);
    private final OrderService service = new OrderService(orders, customers, products, new com.fixkart.demo.Service.PromotionPricing(mock(com.fixkart.demo.Repository.PromotionRepository.class)), mock(com.fixkart.demo.Repository.CustomerAddressRepository.class));

    @Test
    void placeOrderCalculatesTotalAndDeductsStock() {
        Customer customer = new Customer("Sam", "sam@example.com", "0712345678", "Colombo");
        Product product = new Product("Screen", "Phone screen", new BigDecimal("2500.00"), 5, "Parts", "FixKart", null);
        when(customers.findById(1L)).thenReturn(Optional.of(customer));
        when(products.findByIdForUpdate(2L)).thenReturn(Optional.of(product));
        when(orders.save(any(Order.class))).thenAnswer(call -> call.getArgument(0));

        Order order = service.placeOrder(1L, 2L, 2, "PURCHASE");

        assertEquals(new BigDecimal("5000.00"), order.getTotalPrice());
        assertEquals(3, product.getStock());
        verify(orders).save(order);
    }

    @Test
    void cancellationCanRestoreStockExactlyToIntegerLimit() {
        Product product = productFixture(Integer.MAX_VALUE - 1);
        Order order = placedOrder(product);
        when(orders.save(order)).thenReturn(order);

        assertSame(order, service.cancelOrder(1L));
        assertEquals(Integer.MAX_VALUE, product.getStock());
        assertEquals("CANCELLED", order.getStatus());
    }

    @Test
    void cancellationOverflowLeavesStockAndOrderUnchanged() {
        Product product = productFixture(Integer.MAX_VALUE);
        Order order = placedOrder(product);

        var error = assertThrows(org.springframework.web.server.ResponseStatusException.class,
                () -> service.cancelOrder(1L));
        assertEquals(409, error.getStatusCode().value());
        assertEquals(Integer.MAX_VALUE, product.getStock());
        assertEquals("PLACED", order.getStatus());
        verify(orders, never()).save(any(Order.class));
    }

    private Product productFixture(int stock) {
        Product product = new Product("Screen", "", BigDecimal.ONE, stock, "Parts", "FixKart", null);
        product.setId(2L);
        when(products.findByIdForUpdate(2L)).thenReturn(Optional.of(product));
        return product;
    }

    private Order placedOrder(Product product) {
        Order order = new Order();
        order.setProduct(product);
        order.setQuantity(1);
        order.setStatus("PLACED");
        when(orders.findByIdForUpdate(1L)).thenReturn(Optional.of(order));
        return order;
    }
}
