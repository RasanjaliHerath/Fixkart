package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.RepairBooking;
import com.fixkart.demo.Service.RepairBookingService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/repairs")
public class RepairBookingController {
    private final RepairBookingService bookings;
    public RepairBookingController(RepairBookingService bookings) { this.bookings = bookings; }
    @org.springframework.beans.factory.annotation.Autowired
    private com.fixkart.demo.Service.ImageStorage images;

    @GetMapping("/{id}/photos/{name}")
    public org.springframework.http.ResponseEntity<org.springframework.core.io.FileSystemResource> photo(
            @PathVariable Long id, @PathVariable String name) {
        if (!bookings.getBookingById(id).getPhotos().contains(name))
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.NOT_FOUND);
        return images.read("repairs", name, true);
    }

    @GetMapping public List<RepairBooking> getAllBookings() { return bookings.getAllBookings(); }
    @GetMapping("/{id}") public RepairBooking getBooking(@PathVariable Long id) { return bookings.getBookingById(id); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public RepairBooking createBooking(@Valid @RequestBody RepairBooking booking) { return bookings.createBooking(booking); }
    @PutMapping("/{id}") public RepairBooking updateBooking(@PathVariable Long id, @Valid @RequestBody RepairBooking booking) { return bookings.updateBooking(id, booking); }
    public record StatusUpdate(@jakarta.validation.constraints.NotBlank String status, @jakarta.validation.constraints.Size(max=40) String expectedStatus) {}
    @PatchMapping("/{id}/status")
    public RepairBooking updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdate update) {
        return bookings.updateStatus(id, update.status(), update.expectedStatus());
    }
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @org.springframework.transaction.annotation.Transactional
    public void deleteBooking(@PathVariable Long id) {
        var names = java.util.Set.copyOf(bookings.getBookingById(id).getPhotos());
        bookings.deleteBooking(id);
        names.forEach(images::removeRepairAfterCommit);
    }
}
