package com.example.full.auth;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        return ResponseEntity.status(201).body(authService.register(request));
    }

    @GetMapping("/me")
    public ResponseEntity<AccountDTO> me(@RequestHeader("Authorization") String token) {
        return authService.validateToken(token.replace("Bearer ", ""))
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.status(401).build());
    }

    @PutMapping("/password")
    public ResponseEntity<Void> changePassword(
            @RequestAttribute Long accountId,
            @RequestBody ChangePasswordRequest request) {
        authService.changePassword(accountId, request.getOldPassword(), request.getNewPassword());
        return ResponseEntity.noContent().build();
    }
}
