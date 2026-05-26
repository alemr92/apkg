package com.example.security.admin;

import com.example.security.auth.AppUser;
import com.example.security.auth.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * AdminService — operaciones de gestión de usuarios (solo ADMIN).
 */
@Service
public class AdminService {

    private final UserRepository userRepository;

    public AdminService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public List<AppUser> findAllUsers() {
        return userRepository.findAll();
    }

    public Map<String, Object> getSystemStats() {
        long total = userRepository.count();
        return Map.of(
                "totalUsers", total,
                "status", "UP"
        );
    }

    @Transactional
    public void promoteToAdmin(Long userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setRole(AppUser.Role.ADMIN);
            userRepository.save(user);
        });
    }

    @Transactional
    public void disableUser(Long userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setEnabled(false);
            userRepository.save(user);
        });
    }

    @Transactional
    public void enableUser(Long userId) {
        userRepository.findById(userId).ifPresent(user -> {
            user.setEnabled(true);
            userRepository.save(user);
        });
    }
}
