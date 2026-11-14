package com.fixkart.demo.Entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "demo_repair_bookings")
public class RepairBooking {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank @Column(name = "customer_name", nullable = false, length = 120)
    private String customerName;
    @NotBlank @Email @Column(nullable = false, length = 190)
    private String email;
    @NotBlank @Column(nullable = false, length = 32)
    private String phone;
    @NotBlank @Column(name = "device_model", nullable = false, length = 120)
    private String deviceModel;
    @NotBlank @Column(nullable = false, length = 1000)
    private String fault;
    @Column(nullable = false, length = 40)
    private String status = "PENDING";
    @Column(name = "booking_date", nullable = false)
    private LocalDateTime bookingDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id")
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Customer customer;

    public void setCustomer(Customer customer) { this.customer = customer; }

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(name = "demo_repair_photos", joinColumns = @JoinColumn(name = "booking_id"))
    @Column(name = "stored_name", nullable = false, length = 48)
    private java.util.Set<String> photos = new java.util.LinkedHashSet<>();

    @com.fasterxml.jackson.annotation.JsonProperty(access = com.fasterxml.jackson.annotation.JsonProperty.Access.READ_ONLY)
    public java.util.Set<String> getPhotos() { return photos; }

    public RepairBooking() { }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }
    public String getDeviceModel() { return deviceModel; }
    public void setDeviceModel(String deviceModel) { this.deviceModel = deviceModel; }
    public String getFault() { return fault; }
    public void setFault(String fault) { this.fault = fault; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public LocalDateTime getBookingDate() { return bookingDate; }
    public void setBookingDate(LocalDateTime bookingDate) { this.bookingDate = bookingDate; }
}
