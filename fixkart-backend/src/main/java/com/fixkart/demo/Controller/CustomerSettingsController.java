package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.Customer;
import com.fixkart.demo.Repository.CustomerRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/customer-auth/settings")
public class CustomerSettingsController {
    private final CustomerRepository customers;
    private final PasswordEncoder passwords;
    private final Map<Long, Integer> attempts = new HashMap<>();
    private long attemptWindow;

    public CustomerSettingsController(CustomerRepository customers, PasswordEncoder passwords) {
        this.customers = customers;
        this.passwords = passwords;
    }

    public record Profile(@NotBlank @Size(max=120) String name,
            @NotBlank @Pattern(regexp="[+0-9 ()-]{7,32}") String phone) {}
    public record Preferences(@NotNull Boolean orderUpdates, @NotNull Boolean repairUpdates, @NotNull Boolean offers) {}
    public record PasswordChange(@NotBlank @Size(max=72) String currentPassword,
            @NotBlank @Size(min=12,max=72) String newPassword, @NotBlank @Size(max=72) String confirmation) {}

    // Update the customer profile
    @PutMapping("/profile")
    @Transactional
    public Customer profile(Authentication user, @Valid @RequestBody Profile input) {
        String phone = input.phone().strip();
        if (phone.chars().filter(Character::isDigit).count() < 7)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid phone number");
        var customer = locked(id(user));
        customer.setName(input.name().strip());
        customer.setPhone(phone);
        return customer;
    }

    // Get notification preferences
    @GetMapping("/notifications")
    public Preferences notifications(Authentication user) {
        return customers.findById(id(user)).map(this::preferences).orElseThrow(this::missing);
    }

    // Update notification preferences
    @PutMapping("/notifications")
    @Transactional
    public Preferences updateNotifications(Authentication user, @Valid @RequestBody Preferences input) {
        var customer = locked(id(user));
        customer.setOrderUpdates(input.orderUpdates());
        customer.setRepairUpdates(input.repairUpdates());
        customer.setOfferNews(input.offers());
        return preferences(customer);
    }

    // Change the customer password
    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Transactional
    public void changePassword(Authentication user, @Valid @RequestBody PasswordChange input) {
        Long id = id(user);
        if (!input.newPassword().equals(input.confirmation()) || input.newPassword().equals(input.currentPassword())
                || input.newPassword().getBytes(StandardCharsets.UTF_8).length > 72
                || input.currentPassword().getBytes(StandardCharsets.UTF_8).length > 72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Check the new password and confirmation");
        limit(id);
        var customer = locked(id);
        if (customer.getPasswordHash() == null || !passwords.matches(input.currentPassword(), customer.getPasswordHash()))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Current password is incorrect");
        customer.setPasswordHash(passwords.encode(input.newPassword()));
    }

    private synchronized void limit(Long id) {
        long window = System.currentTimeMillis() / 600_000;
        if (window != attemptWindow) {
            attempts.clear();
            attemptWindow = window;
        }
        if (attempts.getOrDefault(id, 0) >= 5 || (!attempts.containsKey(id) && attempts.size() >= 10_000))
            throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
        attempts.merge(id, 1, Integer::sum);
    }

    private Long id(Authentication user) { return Long.valueOf(user.getName()); }
    private Customer locked(Long id) { return customers.findByIdForCheckout(id).orElseThrow(this::missing); }
    private ResponseStatusException missing() { return new ResponseStatusException(HttpStatus.UNAUTHORIZED); }
    private Preferences preferences(Customer customer) {
        return new Preferences(customer.isOrderUpdates(), customer.isRepairUpdates(), customer.isOfferNews());
    }
}
