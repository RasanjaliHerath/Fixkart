package com.fixkart.demo.Entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "demo_customer_orders", uniqueConstraints =
        @UniqueConstraint(name = "uk_checkout_customer_key", columnNames = {"customer_id", "request_key"}))
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false) @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;
    @ManyToOne(optional = false) @JoinColumn(name = "product_id", nullable = false)
    private Product product;
    @NotNull @Min(1) @Column(nullable = false)
    private Integer quantity;
    @Column(nullable = false, length = 40)
    private String type;
    @Column(nullable = false, length = 40)
    private String status = "PLACED";
    private java.time.Instant archivedAt;
    @Column(nullable = false, columnDefinition = "bigint default 0")
    private long statusRevision;

    public long getStatusRevision() { return statusRevision; }
    public void advanceStatusRevision() { statusRevision++; }

    public java.time.Instant getArchivedAt() { return archivedAt; }
    public void setArchivedAt(java.time.Instant value) { archivedAt = value; }
    @NotNull @Column(name = "total_price", nullable = false, precision = 10, scale = 2)
    private BigDecimal totalPrice;
    @Column(name = "order_date", nullable = false)
    private LocalDateTime orderDate;

    @Column(name = "delivery_address", length = 500)
    private String deliveryAddress;
    @com.fasterxml.jackson.annotation.JsonIgnore
    @Column(name = "request_key", length = 64)
    private String requestKey;

    public String getDeliveryAddress() { return deliveryAddress; }
    public void setDeliveryAddress(String value) { deliveryAddress = value; }
    public void setRequestKey(String value) { requestKey = value; }

    @Column(precision=10, scale=2)
    private BigDecimal originalTotal;
    @Column(precision=10, scale=2)
    private BigDecimal discount;

    public BigDecimal getOriginalTotal() { return originalTotal == null ? totalPrice : originalTotal; }
    public void setOriginalTotal(BigDecimal value) { originalTotal = value; }
    public BigDecimal getDiscount() { return discount == null ? BigDecimal.ZERO : discount; }
    public void setDiscount(BigDecimal value) { discount = value; }

    public Order() { }
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }
    public Product getProduct() { return product; }
    public void setProduct(Product product) { this.product = product; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer quantity) { this.quantity = quantity; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public BigDecimal getTotalPrice() { return totalPrice; }
    public void setTotalPrice(BigDecimal totalPrice) { this.totalPrice = totalPrice; }
    public LocalDateTime getOrderDate() { return orderDate; }
    public void setOrderDate(LocalDateTime orderDate) { this.orderDate = orderDate; }
}
