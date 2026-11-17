package com.fixkart.demo.Entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "order_status_history", indexes = @Index(columnList = "order_id"))
public class OrderStatusHistory {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "order_id", nullable = false)
    @com.fasterxml.jackson.annotation.JsonIgnore
    private Order order;
    @Column(nullable = false, length = 40)
    public String previousStatus;
    @Column(nullable = false, length = 40)
    public String newStatus;
    @Column(nullable = false)
    public Instant changedAt;
    public String admin;
    @Column(nullable = false, length = 500)
    public String reason;

    protected OrderStatusHistory() {}

    public OrderStatusHistory(Order order, String previousStatus, String newStatus, String admin, String reason) {
        this.order = order;
        this.previousStatus = previousStatus;
        this.newStatus = newStatus;
        this.changedAt = Instant.now();
        this.admin = admin;
        this.reason = reason;
    }
}
