package com.fixkart.demo.Service;

import com.fixkart.demo.Entity.Customer;
import com.fixkart.demo.Repository.CustomerRepository;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;
import java.util.List;

@Service
public class CustomerService {
    private final CustomerRepository customers;
    public CustomerService(CustomerRepository customers) { this.customers = customers; }
    public Customer addCustomer(Customer customer) {
        customer.setId(null);
        if (customers.findByEmailIgnoreCase(customer.getEmail()).isPresent()) throw duplicateEmail();
        try { return customers.save(customer); } catch (DataIntegrityViolationException ex) { throw duplicateEmail(); }
    }
    public List<Customer> getAllCustomers() { return customers.findAll(); }
    public Customer getCustomerById(Long id) { return customers.findById(id).orElseThrow(() -> ProductService.missing("Customer", id)); }
    @org.springframework.transaction.annotation.Transactional
    public Customer updateCustomer(Long id, Customer details) {
        Customer customer = getCustomerById(id);
        customers.findByEmailIgnoreCase(details.getEmail()).filter(found -> !found.getId().equals(id)).ifPresent(found -> { throw duplicateEmail(); });
        customer.setName(details.getName()); customer.setEmail(details.getEmail()); customer.setPhone(details.getPhone()); customer.setAddress(details.getAddress());
        try { return customers.save(customer); } catch (DataIntegrityViolationException ex) { throw duplicateEmail(); }
    }
    @org.springframework.transaction.annotation.Transactional
    public void setDeactivated(Long id, boolean deactivated) {
        Customer customer = customers.findByIdForCheckout(id).orElseThrow(() -> ProductService.missing("Customer", id));
        customer.setDeactivated(deactivated);
    }

    public void deleteCustomer(Long id) {
        getCustomerById(id);
        throw new ResponseStatusException(HttpStatus.CONFLICT,
                "Permanent customer deletion is unavailable. Deactivate the account to preserve linked records.");
    }
    private ResponseStatusException duplicateEmail() { return new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered"); }
}
