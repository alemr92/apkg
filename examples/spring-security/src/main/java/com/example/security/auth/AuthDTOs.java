package com.example.security.auth;

/**
 * AuthDTOs — contratos de datos para registro, login y tokens.
 */
public class AuthDTOs {

    public record RegisterRequest(String username, String email, String password) {}

    public record LoginRequest(String username, String password) {}

    public record TokenResponse(String accessToken, String refreshToken, String tokenType, long expiresIn) {
        public static TokenResponse of(String access, String refresh) {
            return new TokenResponse(access, refresh, "Bearer", 86400);
        }
    }

    public record RefreshRequest(String refreshToken) {}

    public record UserResponse(Long id, String username, String email, String role) {}
}
