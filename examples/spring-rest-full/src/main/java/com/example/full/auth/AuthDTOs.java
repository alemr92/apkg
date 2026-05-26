package com.example.full.auth;

public record AuthResponse(String token, Long userId, String email, String role) {}
public record LoginRequest(String email, String password) {}
public record RegisterRequest(String email, String password, String name) {}
public record ChangePasswordRequest(String oldPassword, String newPassword) {}
public record AccountDTO(Long id, String email, String role) {
    public static AccountDTO from(Account a) { return new AccountDTO(a.getId(), a.getEmail(), a.getRole()); }
}
public class AuthException extends RuntimeException {
    public AuthException(String msg) { super(msg); }
}
