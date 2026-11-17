package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.Customer;
import com.fixkart.demo.Service.CustomerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/customers")
public class CustomerController {
    private final CustomerService customers;
    public CustomerController(CustomerService customers) { this.customers = customers; }
    // List all customers
    @GetMapping public List<Customer> getAllCustomers() { return customers.getAllCustomers(); }
    // Get a customer by ID
    @GetMapping("/{id}") public Customer getCustomer(@PathVariable Long id) { return customers.getCustomerById(id); }
    // Add a customer
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public Customer addCustomer(@Valid @RequestBody Customer customer) { return customers.addCustomer(customer); }
    // Update customer details
    @PutMapping("/{id}") public Customer updateCustomer(@PathVariable Long id, @Valid @RequestBody Customer customer) { return customers.updateCustomer(id, customer); }
    public record AccountStatus(@jakarta.validation.constraints.NotNull Boolean deactivated) {}
    // Deactivate or restore a customer account
    @PatchMapping("/{id}/account-status")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void accountStatus(@PathVariable Long id, @Valid @RequestBody AccountStatus status) {
        customers.setDeactivated(id, status.deactivated());
    }
    // Reject permanent customer deletion
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void deleteCustomer(@PathVariable Long id) { customers.deleteCustomer(id); }
}
