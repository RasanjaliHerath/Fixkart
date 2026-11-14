package com.fixkart.demo.Repository;

import com.fixkart.demo.Entity.RepairBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RepairBookingRepository extends JpaRepository<RepairBooking, Long> {
    long countByCustomerId(Long customerId);
    long countByStatus(String status);
    List<RepairBooking> findTop5ByOrderByBookingDateDescIdDesc();
    List<RepairBooking> findByCustomerIdOrderByBookingDateDescIdDesc(Long customerId);
    java.util.Optional<RepairBooking> findByIdAndCustomerId(Long id, Long customerId);
    List<RepairBooking> findByEmailIgnoreCase(String email);
}
