package com.example.full.auth;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class AuthService {

    private final AccountRepository accountRepository;
    private final TokenService tokenService;
    private final BCryptPasswordEncoder passwordEncoder;

    public AuthService(AccountRepository accountRepository, TokenService tokenService) {
        this.accountRepository = accountRepository;
        this.tokenService = tokenService;
        this.passwordEncoder = new BCryptPasswordEncoder();
    }

    @Transactional
    public AuthResponse login(LoginRequest request) {
        Account account = accountRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new AuthException("Invalid credentials"));
        if (!passwordEncoder.matches(request.getPassword(), account.getPasswordHash())) {
            throw new AuthException("Invalid credentials");
        }
        account.setLastLogin(LocalDateTime.now());
        accountRepository.save(account);
        String token = tokenService.generate(account.getId(), account.getRole());
        return new AuthResponse(token, account.getId(), account.getEmail(), account.getRole());
    }

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (accountRepository.existsByEmail(request.getEmail())) {
            throw new AuthException("Email already registered");
        }
        Account account = new Account(
                request.getEmail(),
                passwordEncoder.encode(request.getPassword()),
                "USER"
        );
        accountRepository.save(account);
        String token = tokenService.generate(account.getId(), account.getRole());
        return new AuthResponse(token, account.getId(), account.getEmail(), account.getRole());
    }

    public Optional<AccountDTO> validateToken(String token) {
        return tokenService.validate(token)
                .flatMap(claims -> accountRepository.findById(Long.parseLong(claims.getSubject())))
                .map(AccountDTO::from);
    }

    @Transactional
    public void changePassword(Long accountId, String oldPassword, String newPassword) {
        Account account = accountRepository.findById(accountId)
                .orElseThrow(() -> new AuthException("Account not found"));
        if (!passwordEncoder.matches(oldPassword, account.getPasswordHash())) {
            throw new AuthException("Wrong current password");
        }
        account.setPasswordHash(passwordEncoder.encode(newPassword));
        accountRepository.save(account);
    }
}
