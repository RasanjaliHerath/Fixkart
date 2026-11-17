package com.fixkart.demo.Repository;

import com.fixkart.demo.Entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface CustomerRepository extends JpaRepository<Customer, Long> {
    long countByPasswordHashIsNotNull();
    java.util.List<Customer> findByDeactivated(boolean deactivated);
    Optional<Customer> findByEmailIgnoreCase(String email);

    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select c from Customer c where c.id = :id")
    Optional<Customer> findByIdForCheckout(@org.springframework.data.repository.query.Param("id") Long id);

    Optional<Customer> findByEmail(String email);
}
