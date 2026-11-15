package com.fixkart.demo.Repository;

import com.fixkart.demo.Entity.CustomerAddress;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CustomerAddressRepository extends JpaRepository<CustomerAddress, Long> {
    boolean existsByIdAndCustomerId(Long id, Long customerId);
    List<CustomerAddress> findByCustomerIdOrderByIdAsc(Long customerId);
}
