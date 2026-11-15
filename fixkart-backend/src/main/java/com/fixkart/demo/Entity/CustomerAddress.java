package com.fixkart.demo.Entity;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

@Entity
@Table(name = "customer_addresses", indexes = @Index(columnList = "customer_id"))
public class CustomerAddress {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @JsonIgnore @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    public Customer customer;
    @Column(nullable = false, length = 16) public String label;
    @Column(nullable = false, length = 90) public String recipient;
    @Column(nullable = false, length = 20) public String phone;
    @Column(nullable = false, length = 140) public String address1;
    @Column(nullable = false, length = 140) public String address2;
    @Column(nullable = false, length = 80) public String city;
    @Column(nullable = false, length = 80) public String district;
    @Column(nullable = false, length = 12) public String postalCode;
    @Column(name = "is_default", nullable = false) public boolean isDefault;
}
