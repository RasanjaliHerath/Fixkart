package com.fixkart.demo.Controller;

import com.fixkart.demo.Entity.Customer;
import com.fixkart.demo.Repository.CustomerRepository;
import com.fixkart.demo.Service.CustomerService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.nio.charset.StandardCharsets;
import java.util.Locale;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/customer-auth")
public class CustomerAuthController {
    private final CustomerRepository customers;
    private final CustomerService service;
    private final PasswordEncoder passwords;
    private final String dummyHash;

    public CustomerAuthController(CustomerRepository customers, CustomerService service, PasswordEncoder passwords) {
        this.customers = customers;
        this.service = service;
        this.passwords = passwords;
        this.dummyHash = passwords.encode(java.util.UUID.randomUUID().toString());
    }

    public record Registration(@NotBlank @Size(max=120) String name, @NotBlank @Email @Size(max=190) String email,
            @NotBlank @Pattern(regexp="[+0-9 ()-]{7,32}") String phone, @NotBlank @Size(max=500) String address,
            @NotBlank @Size(min=8,max=72) String password) {}
    public record Credentials(@NotBlank @Email @Size(max=190) String email, @NotBlank @Size(max=72) String password) {}

    // Register a customer account
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Customer register(@Valid @RequestBody Registration form) {
        if (form.password().getBytes(StandardCharsets.UTF_8).length > 72)
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password exceeds 72 UTF-8 bytes");
        Customer customer = new Customer(form.name().trim(), normalize(form.email()), form.phone().trim(), form.address().trim());
        customer.setPasswordHash(passwords.encode(form.password()));
        return service.addCustomer(customer);
    }

    // Sign in a customer
    @PostMapping("/login")
    public Customer login(@Valid @RequestBody Credentials form, HttpServletRequest request, HttpServletResponse response) {
        Customer customer = customers.findByEmailIgnoreCase(normalize(form.email())).orElse(null);
        String hash = customer == null ? null : customer.getPasswordHash();
        if (form.password().getBytes(StandardCharsets.UTF_8).length > 72 ||
                !passwords.matches(form.password(), hash == null ? dummyHash : hash) || hash == null || customer.isDeactivated())
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Invalid email or password");
        request.getSession();
        request.changeSessionId();
        var csrf = org.springframework.security.web.csrf.CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrf.setCookiePath("/");
        csrf.saveToken(null, request, response);
        var context = SecurityContextHolder.createEmptyContext();
        var authentication = UsernamePasswordAuthenticationToken.authenticated(
                customer.getId().toString(), null, AuthorityUtils.createAuthorityList("ROLE_CUSTOMER"));
        authentication.setDetails(customer.getSessionVersion());
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        new HttpSessionSecurityContextRepository().saveContext(context, request, response);
        return customer;
    }

    // Get the signed-in customer
    @GetMapping("/me")
    public Customer me(Authentication authentication) {
        return service.getCustomerById(Long.valueOf(authentication.getName()));
    }

    private static String normalize(String email) { return email.trim().toLowerCase(Locale.ROOT); }
}
