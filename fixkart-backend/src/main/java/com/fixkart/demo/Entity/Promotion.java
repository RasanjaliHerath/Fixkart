package com.fixkart.demo.Entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.Set;

@Entity
public class Promotion {
    public enum DiscountType { PERCENTAGE, FIXED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @NotBlank @Size(max=160) public String title;
    @Size(max=1000) @Column(length=1000) public String description;
    @NotNull @Enumerated(EnumType.STRING) public DiscountType discountType;
    @NotNull @DecimalMin("0.01") @Digits(integer=8, fraction=2)
    @Column(precision=10, scale=2) public BigDecimal discountValue;
    @NotNull public Instant startsAt;
    @NotNull public Instant endsAt;
    public boolean active;
    @NotNull @Size(max=500) @ElementCollection(fetch=FetchType.EAGER)
    public Set<@Positive Long> productIds = Set.of();
    @Size(max=80) public String category;
    public String imageUrl;
    public Instant createdAt;
    public Instant updatedAt;
}
