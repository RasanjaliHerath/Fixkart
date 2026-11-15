package com.fixkart.demo.Repository;

import com.fixkart.demo.Entity.RepairBooking;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface RepairBookingRepository extends JpaRepository<RepairBooking, Long> {
    @org.springframework.data.jpa.repository.Lock(jakarta.persistence.LockModeType.PESSIMISTIC_WRITE)
    @org.springframework.data.jpa.repository.Query("select booking from RepairBooking booking where booking.id = :id")
    java.util.Optional<RepairBooking> findByIdForUpdate(@org.springframework.data.repository.query.Param("id") Long id);

    long countByCustomerId(Long customerId);
    long countByStatus(String status);
    List<RepairBooking> findTop5ByOrderByBookingDateDescIdDesc();
    List<RepairBooking> findByCustomerIdOrderByBookingDateDescIdDesc(Long customerId);
    java.util.Optional<RepairBooking> findByIdAndCustomerId(Long id, Long customerId);
    List<RepairBooking> findByEmailIgnoreCase(String email);
}
