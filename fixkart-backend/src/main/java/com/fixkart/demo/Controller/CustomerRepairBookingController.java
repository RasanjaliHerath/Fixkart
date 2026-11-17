package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.RepairBooking;
import com.fixkart.demo.Service.CustomerService;
import com.fixkart.demo.Service.RepairBookingService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/repair-bookings")
public class CustomerRepairBookingController {
    private final CustomerService customers;
    private final RepairBookingService bookings;

    public CustomerRepairBookingController(CustomerService customers, RepairBookingService bookings) {
        this.customers = customers;
        this.bookings = bookings;
    }

    public record Request(@NotBlank @Size(max = 120) String deviceModel,
            @NotBlank @Size(max = 1000) String fault,
            @NotBlank @Pattern(regexp = "[+0-9 ()-]{7,32}") String phone) {}

    public record Summary(Long id, String deviceModel, String fault, LocalDateTime bookingDate, String status, java.util.Set<String> photos) {
        static Summary from(RepairBooking booking) {
            return new Summary(booking.getId(), booking.getDeviceModel(), booking.getFault(),
                    booking.getBookingDate(), booking.getStatus(), booking.getPhotos());
        }
    }

    // Book a repair without photos
    @PostMapping(consumes = "application/json")
    @ResponseStatus(HttpStatus.CREATED)
    public Summary create(Authentication user, @Valid @RequestBody Request request) {
        var customer = customers.getCustomerById(Long.valueOf(user.getName()));
        var booking = new RepairBooking();
        booking.setCustomer(customer);
        booking.setCustomerName(customer.getName());
        booking.setEmail(customer.getEmail());
        booking.setPhone(request.phone().trim());
        booking.setDeviceModel(request.deviceModel().trim());
        booking.setFault(request.fault().trim());
        return Summary.from(bookings.createBooking(booking));
    }

    @org.springframework.beans.factory.annotation.Autowired
    private com.fixkart.demo.Service.ImageStorage images;

    // Book a repair with optional photos
    @PostMapping(consumes = "multipart/form-data")
    @ResponseStatus(HttpStatus.CREATED)
    @org.springframework.transaction.annotation.Transactional
    public Summary createWithPhotos(Authentication user, @Valid @RequestPart Request booking,
            @RequestPart(required = false) List<org.springframework.web.multipart.MultipartFile> photos) {
        if (photos != null && photos.size() > 3)
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose up to three photos");
        Summary saved = create(user, booking);
        RepairBooking entity = bookings.customerBooking(Long.valueOf(user.getName()), saved.id());
        if (photos != null) for (var photo : photos) entity.getPhotos().add(images.store("repairs", photo));
        return Summary.from(entity);
    }

    // Get a photo from a customer repair booking
    @GetMapping("/my/{id}/photos/{name}")
    public org.springframework.http.ResponseEntity<org.springframework.core.io.FileSystemResource> photo(
            Authentication user, @PathVariable Long id, @PathVariable String name) {
        if (!bookings.customerBooking(Long.valueOf(user.getName()), id).getPhotos().contains(name))
            throw new org.springframework.web.server.ResponseStatusException(HttpStatus.NOT_FOUND);
        return images.read("repairs", name, true);
    }

    // List repair bookings for the signed-in customer
    @GetMapping("/my")
    public List<Summary> list(Authentication user) {
        return bookings.customerBookings(Long.valueOf(user.getName())).stream().map(Summary::from).toList();
    }

    // Get a customer repair booking by ID
    @GetMapping("/my/{id}")
    public Summary detail(Authentication user, @PathVariable Long id) {
        return Summary.from(bookings.customerBooking(Long.valueOf(user.getName()), id));
    }
}
