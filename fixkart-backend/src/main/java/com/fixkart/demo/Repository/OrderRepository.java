package com.fixkart.demo.Repository;

import com.fixkart.demo.Entity.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select o from Order o where o.id = :id")
    java.util.Optional<Order> findByIdForUpdate(@org.springframework.data.repository.query.Param("id") Long id);
    long countByCustomerId(Long customerId);
    long countByStatus(String status);
    List<Order> findTop5ByOrderByOrderDateDescIdDesc();
    java.util.Optional<Order> findByCustomerIdAndRequestKey(Long customerId, String requestKey);
    java.util.Optional<Order> findByIdAndCustomerId(Long id, Long customerId);
    List<Order> findByCustomerId(Long customerId);
}

