package com.fixkart.demo.Entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

@Entity
@org.hibernate.annotations.DynamicUpdate
@Table(name = "demo_customers", uniqueConstraints = @UniqueConstraint(name = "uk_demo_customer_email", columnNames = "email"))
public class Customer {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank @Column(nullable = false, length = 120)
    private String name;
    @NotBlank @Email @Column(nullable = false, length = 190)
    private String email;
    @NotBlank @Column(nullable = false, length = 32)
    private String phone;
    @NotBlank @Column(nullable = false, length = 500)
    private String address;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name = "password_hash", length = 60)
    private String passwordHash;

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String hash) { passwordHash = hash; }

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean orderUpdates;
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean repairUpdates;
    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean offerNews;

    public boolean isOrderUpdates() { return orderUpdates; }
    public void setOrderUpdates(boolean value) { orderUpdates = value; }
    public boolean isRepairUpdates() { return repairUpdates; }
    public void setRepairUpdates(boolean value) { repairUpdates = value; }
    public boolean isOfferNews() { return offerNews; }
    public void setOfferNews(boolean value) { offerNews = value; }

    @Column(nullable = false, columnDefinition = "boolean default false")
    private boolean deactivated;

    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(length = 36)
    private String sessionVersion;

    public boolean isDeactivated() { return deactivated; }
    public String getSessionVersion() { return sessionVersion; }
    public void setDeactivated(boolean value) {
        if (value && !deactivated) sessionVersion = java.util.UUID.randomUUID().toString();
        deactivated = value;
    }

    public Customer() { }
    public Customer(String name, String email, String phone, String address) {
        this.name = name; this.email = email; this.phone = phone; this.address = address;
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }
}
