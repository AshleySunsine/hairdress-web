package ru.ash.hairdress_web.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.ToString;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.Instant;

@Entity
@Table(name = "clients")
@Data
@ToString
public class Client {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "name", length = 255, nullable = false)
    private String name;

    @Column(name = "comment", length = 255)
    private String comment;

    @Column(name = "phone", length = 255)
    private String phone;

    @Column(name = "birth_date")
    private Instant birthDate;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private Instant createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private Instant updatedAt;

    @Column(name = "last_visit_date")
    private Instant lastVisitDate;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "username", length = 255)
    private String username;
}