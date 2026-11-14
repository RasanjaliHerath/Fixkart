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
    @GetMapping public List<Customer> getAllCustomers() { return customers.getAllCustomers(); }
    @GetMapping("/{id}") public Customer getCustomer(@PathVariable Long id) { return customers.getCustomerById(id); }
    @PostMapping @ResponseStatus(HttpStatus.CREATED) public Customer addCustomer(@Valid @RequestBody Customer customer) { return customers.addCustomer(customer); }
    @PutMapping("/{id}") public Customer updateCustomer(@PathVariable Long id, @Valid @RequestBody Customer customer) { return customers.updateCustomer(id, customer); }
    @DeleteMapping("/{id}") @ResponseStatus(HttpStatus.NO_CONTENT) public void deleteCustomer(@PathVariable Long id) { customers.deleteCustomer(id); }
}
