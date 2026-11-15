package com.fixkart.demo.Service;

import com.fixkart.demo.Entity.RepairBooking;
import com.fixkart.demo.Repository.RepairBookingRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class RepairBookingService {
    private static final java.util.Set<String> ALLOWED_STATUSES = java.util.Set.of("PENDING", "IN_PROGRESS", "COMPLETED", "CANCELLED");
    private final RepairBookingRepository bookings;
    public RepairBookingService(RepairBookingRepository bookings) { this.bookings = bookings; }
    public RepairBooking createBooking(RepairBooking booking) {
        booking.setId(null); booking.setStatus("PENDING"); booking.setBookingDate(LocalDateTime.now());
        return bookings.save(booking);
    }
    public List<RepairBooking> customerBookings(Long customerId) {
        return bookings.findByCustomerIdOrderByBookingDateDescIdDesc(customerId);
    }

    public RepairBooking customerBooking(Long customerId, Long id) {
        return bookings.findByIdAndCustomerId(id, customerId)
                .orElseThrow(() -> ProductService.missing("Repair booking", id));
    }

    public List<RepairBooking> getAllBookings() { return bookings.findAll(); }
    public RepairBooking getBookingById(Long id) { return bookings.findById(id).orElseThrow(() -> ProductService.missing("Repair booking", id)); }
    @org.springframework.transaction.annotation.Transactional
    public RepairBooking updateBooking(Long id, RepairBooking details) {
        RepairBooking booking = lockBooking(id);
        booking.setCustomerName(details.getCustomerName()); booking.setEmail(details.getEmail()); booking.setPhone(details.getPhone());
        booking.setDeviceModel(details.getDeviceModel()); booking.setFault(details.getFault());
        if (details.getStatus() != null && !details.getStatus().isBlank()) {
            String status = details.getStatus().trim().toUpperCase(java.util.Locale.ROOT);
            applyStatus(booking, status);
        }
        return bookings.save(booking);
    }
    @org.springframework.transaction.annotation.Transactional
    public RepairBooking updateStatus(Long id, String status, String expectedStatus) {
        RepairBooking booking = lockBooking(id);
        if (expectedStatus != null && !booking.getStatus().equals(expectedStatus))
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT, "Repair status changed. Refresh and try again.");
        applyStatus(booking, status.trim().toUpperCase(java.util.Locale.ROOT));
        return bookings.save(booking);
    }

    private RepairBooking lockBooking(Long id) {
        return bookings.findByIdForUpdate(id).orElseThrow(() -> ProductService.missing("Repair booking", id));
    }

    private void applyStatus(RepairBooking booking, String next) {
        String current = booking.getStatus();
        if (current.equals(next)) return;
        if (!ALLOWED_STATUSES.contains(next))
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.BAD_REQUEST, "Unsupported repair status");
        boolean allowed = switch (current) {
            case "PENDING", "UNDER_REVIEW" -> next.equals("IN_PROGRESS") || next.equals("CANCELLED");
            case "IN_PROGRESS" -> next.equals("COMPLETED") || next.equals("CANCELLED");
            default -> false;
        };
        if (!allowed)
            throw new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.CONFLICT, "Invalid repair status transition");
        booking.setStatus(next);
    }

    public void deleteBooking(Long id) { bookings.delete(getBookingById(id)); }
    public List<RepairBooking> findByEmail(String email) { return bookings.findByEmailIgnoreCase(email); }
}
