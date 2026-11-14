package com.fixkart.demo.Entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "contact_messages")
public class ContactMessage {
    public enum Status { UNREAD, READ, RESOLVED }

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    public Long id;
    @Column(nullable = false, length = 120)
    public String name;
    @Column(nullable = false, length = 190)
    public String email;
    @Column(nullable = false, length = 160)
    public String subject;
    @Column(nullable = false, length = 4000)
    public String message;
    @Column(nullable = false)
    public Instant submittedAt;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 16)
    public Status status = Status.UNREAD;
}
