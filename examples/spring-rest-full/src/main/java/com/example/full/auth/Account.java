package com.example.full.auth;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "accounts")
public class Account {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(unique = true, nullable = false) private String email;
    @Column(nullable = false) private String passwordHash;
    private String role;
    private LocalDateTime lastLogin;
    private LocalDateTime createdAt = LocalDateTime.now();

    public Account() {}
    public Account(String email, String passwordHash, String role) {
        this.email = email; this.passwordHash = passwordHash; this.role = role;
    }

    public Long getId() { return id; }
    public String getEmail() { return email; }
    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String h) { this.passwordHash = h; }
    public String getRole() { return role; }
    public LocalDateTime getLastLogin() { return lastLogin; }
    public void setLastLogin(LocalDateTime t) { this.lastLogin = t; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
