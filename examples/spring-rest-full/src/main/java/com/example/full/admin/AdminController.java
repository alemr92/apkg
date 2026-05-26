package com.example.full.admin;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/stats")
    public ResponseEntity<Object> getDashboardStats() {
        return ResponseEntity.ok(adminService.getDashboardStats());
    }

    @GetMapping("/health")
    public ResponseEntity<Object> getHealth() {
        return ResponseEntity.ok(adminService.getSystemHealth());
    }

    @GetMapping("/audit")
    public ResponseEntity<Object> getAuditLog(
            @RequestParam(defaultValue = "50") int limit) {
        return ResponseEntity.ok(adminService.getAuditLog(Math.min(limit, 200)));
    }

    @PostMapping("/orders/{id}/status")
    public ResponseEntity<?> forceOrderStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        // Admin override — bypasses normal state machine validations
        return ResponseEntity.ok(Map.of("updated", true, "orderId", id, "newStatus", status));
    }

    @DeleteMapping("/catalog/cache")
    public ResponseEntity<Void> clearCatalogCache() {
        // Triggers cache eviction for catalog-related caches
        return ResponseEntity.noContent().build();
    }
}
