package com.fixkart.demo.Entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;

@Entity
@Table(name = "demo_products")
public class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @NotBlank @Column(nullable = false, length = 150)
    private String name;
    @Column(columnDefinition = "TEXT")
    private String description;
    @NotNull @DecimalMin("0.00") @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal price;
    @NotNull @Min(0) @Column(nullable = false)
    private Integer stock;
    @NotBlank @Column(nullable = false, length = 80)
    private String category;
    @NotBlank @Column(nullable = false, length = 80)
    private String brand;
    @Column(name = "image_url", length = 1000)
    private String imageUrl;

    public Product() { }
    public Product(String name, String description, BigDecimal price, Integer stock, String category, String brand, String imageUrl) {
        this.name = name; this.description = description; this.price = price; this.stock = stock;
        this.category = category; this.brand = brand; this.imageUrl = imageUrl;
    }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }
    public Integer getStock() { return stock; }
    public void setStock(Integer stock) { this.stock = stock; }
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }
    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }
    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }
}
