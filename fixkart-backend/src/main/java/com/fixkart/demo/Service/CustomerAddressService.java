package com.fixkart.demo.Service;

import com.fixkart.demo.Entity.CustomerAddress;
import com.fixkart.demo.Repository.CustomerAddressRepository;
import com.fixkart.demo.Repository.CustomerRepository;
import jakarta.validation.constraints.*;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class CustomerAddressService {
    public record Input(@NotBlank @Pattern(regexp="Home|Office|Other") String label,
            @NotBlank @Size(max=90) String recipient,
            @NotBlank @Size(max=20) @Pattern(regexp="[+0-9 ()-]+") String phone,
            @NotBlank @Size(max=140) String address1, @Size(max=140) String address2,
            @NotBlank @Size(max=80) String city, @NotBlank @Size(max=80) String district,
            @Pattern(regexp="[0-9]{0,12}") String postalCode) {}

    private final CustomerAddressRepository addresses;
    private final CustomerRepository customers;

    public CustomerAddressService(CustomerAddressRepository addresses, CustomerRepository customers) {
        this.addresses = addresses;
        this.customers = customers;
    }

    public List<CustomerAddress> list(Long customerId) {
        return addresses.findByCustomerIdOrderByIdAsc(customerId);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public CustomerAddress add(Long customerId, Input input) {
        var customer = customers.findByIdForCheckout(customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        var address = new CustomerAddress();
        address.customer = customer;
        address.isDefault = list(customerId).isEmpty();
        apply(address, input);
        return addresses.save(address);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public CustomerAddress update(Long customerId, Long id, Input input) {
        var address = owned(lockedList(customerId), id);
        apply(address, input);
        return address;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void setDefault(Long customerId, Long id) {
        var entries = lockedList(customerId);
        var selected = owned(entries, id);
        entries.forEach(address -> address.isDefault = address == selected);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void delete(Long customerId, Long id) {
        var entries = lockedList(customerId);
        var address = owned(entries, id);
        if (address.isDefault) entries.stream().filter(other -> other != address).findFirst()
                .ifPresent(next -> next.isDefault = true);
        addresses.delete(address);
    }

    private List<CustomerAddress> lockedList(Long customerId) {
        customers.findByIdForCheckout(customerId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED));
        return list(customerId);
    }

    private CustomerAddress owned(List<CustomerAddress> entries, Long id) {
        return entries.stream().filter(address -> address.id.equals(id)).findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Address not found"));
    }

    private void apply(CustomerAddress address, Input input) {
        if (!input.phone().replaceAll("[^0-9]", "").matches("(?:0?7[0-9]{8}|947[0-9]{8})"))
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Enter a valid Sri Lankan mobile number");
        address.label = input.label();
        address.recipient = input.recipient().strip();
        address.phone = input.phone().strip();
        address.address1 = input.address1().strip();
        address.address2 = input.address2() == null ? "" : input.address2().strip();
        address.city = input.city().strip();
        address.district = input.district().strip();
        address.postalCode = input.postalCode() == null ? "" : input.postalCode();
    }
}
