package com.example.medium.orders;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/**
 * OrderController — fat controller (smell deliberado para demo de APKG).
 * Tiene lógica de validación y transformación que debería estar en el servicio.
 * 11 métodos hacen que este controlador supere el umbral de "fat controller".
 */
@RestController
@RequestMapping("/api/orders")
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @GetMapping
    public List<OrderDTO> listOrders(@RequestParam(required = false) String status) {
        if (status != null) {
            try {
                return orderService.findByStatus(status.toUpperCase());
            } catch (IllegalArgumentException e) {
                return List.of(); // invalid status → empty
            }
        }
        return orderService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderDTO> getOrder(@PathVariable Long id) {
        return orderService.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    public List<OrderDTO> getOrdersByUser(@PathVariable Long userId) {
        return orderService.findByUser(userId);
    }

    @PostMapping
    public ResponseEntity<?> createOrder(@RequestBody CreateOrderRequest request) {
        // Validation logic that belongs in the service — fat controller smell
        if (request.getUserId() == null) {
            return ResponseEntity.badRequest().body(Map.of("error", "userId is required"));
        }
        if (request.getLines() == null || request.getLines().isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Order must have at least one line"));
        }
        for (CreateOrderRequest.OrderLineRequest line : request.getLines()) {
            if (line.getQuantity() == null || line.getQuantity() <= 0) {
                return ResponseEntity.badRequest().body(Map.of("error", "Quantity must be positive"));
            }
            if (line.getProductId() == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "productId is required"));
            }
        }
        try {
            OrderDTO order = orderService.createOrder(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(order);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable Long id) {
        try {
            return orderService.cancelOrder(id)
                    .map(o -> ResponseEntity.ok((Object) o))
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("error", e.getMessage()));
        }
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String newStatus = body.get("status");
        if (newStatus == null || newStatus.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "status field is required"));
        }
        // Business validation in controller — fat controller smell
        List<String> allowedStatuses = List.of("CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED");
        if (!allowedStatuses.contains(newStatus.toUpperCase())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid status: " + newStatus));
        }
        try {
            return orderService.updateStatus(id, newStatus.toUpperCase())
                    .map(o -> ResponseEntity.ok((Object) o))
                    .orElse(ResponseEntity.notFound().build());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/{id}/total")
    public ResponseEntity<Map<String, BigDecimal>> getOrderTotal(@PathVariable Long id) {
        if (!orderService.findById(id).isPresent()) {
            return ResponseEntity.notFound().build();
        }
        BigDecimal total = orderService.calculateOrderTotal(id);
        return ResponseEntity.ok(Map.of("total", total));
    }

    @GetMapping("/pending")
    public List<OrderDTO> getPendingOrders() {
        return orderService.getPendingOrders();
    }

    @GetMapping("/stats")
    public Map<String, Long> getStats() {
        // Stats aggregation in controller — another fat controller symptom
        long pending = orderService.countPendingOrders();
        long total = orderService.findAll().size();
        long confirmed = orderService.findByStatus("CONFIRMED").size();
        long shipped = orderService.findByStatus("SHIPPED").size();
        return Map.of(
                "total", total,
                "pending", pending,
                "confirmed", (long) confirmed,
                "shipped", (long) shipped
        );
    }
}
