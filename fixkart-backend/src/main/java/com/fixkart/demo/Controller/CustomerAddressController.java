package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.CustomerAddress;
import com.fixkart.demo.Service.CustomerAddressService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customer-addresses")
public class CustomerAddressController {
    private final CustomerAddressService addresses;

    public CustomerAddressController(CustomerAddressService addresses) { this.addresses = addresses; }

    // List saved addresses
    @GetMapping
    public List<CustomerAddress> list(Authentication user) { return addresses.list(customerId(user)); }

    // Add a saved address
    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CustomerAddress add(Authentication user, @Valid @RequestBody CustomerAddressService.Input input) {
        return addresses.add(customerId(user), input);
    }

    // Update a saved address
    @PutMapping("/{id}")
    public CustomerAddress update(Authentication user, @PathVariable Long id,
            @Valid @RequestBody CustomerAddressService.Input input) {
        return addresses.update(customerId(user), id, input);
    }

    // Set the default address
    @PatchMapping("/{id}/default")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void setDefault(Authentication user, @PathVariable Long id) { addresses.setDefault(customerId(user), id); }

    // Delete a saved address
    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication user, @PathVariable Long id) { addresses.delete(customerId(user), id); }

    private Long customerId(Authentication user) { return Long.valueOf(user.getName()); }
}
