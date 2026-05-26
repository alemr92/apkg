package com.example.full.admin;

import com.example.full.catalog.CatalogService;
import com.example.full.orders.OrderService;
import com.example.full.shared.AuditService;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.Map;

/**
 * AdminService — agrega métricas y datos para el panel de administración.
 * Consulta múltiples servicios de dominio y los centraliza.
 */
@Service
public class AdminService {

    private final OrderService orderService;
    private final CatalogService catalogService;
    private final AuditService auditService;

    public AdminService(OrderService orderService, CatalogService catalogService,
                        AuditService auditService) {
        this.orderService  = orderService;
        this.catalogService = catalogService;
        this.auditService  = auditService;
    }

    @Cacheable("admin-stats")
    public Map<String, Object> getDashboardStats() {
        var orderStats = orderService.getStats();
        var catalog    = catalogService.getSummary();
        return Map.of(
                "orders",        orderStats,
                "catalog",       catalog,
                "auditEntries",  auditService.count()
        );
    }

    public Map<String, Object> getSystemHealth() {
        Runtime rt = Runtime.getRuntime();
        long usedMb = (rt.totalMemory() - rt.freeMemory()) / (1024 * 1024);
        return Map.of(
                "status",      "UP",
                "memoryUsedMb", usedMb,
                "memoryMaxMb",  rt.maxMemory() / (1024 * 1024),
                "processors",  rt.availableProcessors()
        );
    }

    public Object getAuditLog(int limit) {
        return auditService.getRecent(limit);
    }
}
