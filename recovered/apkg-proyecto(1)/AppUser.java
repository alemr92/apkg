package com.example.security.auth;

import jakarta.persistence.*;

/**
 * AppUser — entidad de usuario con rol.
 * Nota: no se llama "User" para evitar conflicto con palabra reservada SQL.
 */
@Entity
@Table(name = "app_users")
public class AppUser {

    public enum Role { USER, MODERATOR, ADMIN }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String username;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false)
    private String email;

    @Enumerated(EnumType.STRING)
    private Role role;

    private boolean enabled = true;

    public AppUser() {}

    public AppUser(String username, String password, String email, Role role) {
        this.username = username;
        this.password = password;
        this.email = email;
        this.role = role;
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public void setUsername(String u) { this.username = u; }
    public String getPassword() { return password; }
    public void setPassword(String p) { this.password = p; }
    public String getEmail() { return email; }
    public void setEmail(String e) { this.email = e; }
    public Role getRole() { return role; }
    public void setRole(Role r) { this.role = r; }
    public boolean isEnabled() { return enabled; }
    public void setEnabled(boolean e) { this.enabled = e; }
}
