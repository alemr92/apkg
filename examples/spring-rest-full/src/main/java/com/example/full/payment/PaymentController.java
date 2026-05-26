package com.example.full.payment;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.Map;

/**
 * PaymentController — endpoints de pago y reembolso.
 * Solo accesible con roles ADMIN o SYSTEM en producción.
 */
@RestController
@RequestMapping("/api/payments")
public class PaymentController {

    private final PaymentService paymentService;

    public PaymentController(PaymentService paymentService) {
        this.paymentService = paymentService;
    }

    @GetMapping("/{orderId}/status")
    public ResponseEntity<PaymentStatusDTO> getStatus(@PathVariable Long orderId) {
        return ResponseEntity.ok(paymentService.getStatus(orderId));
    }

    @PostMapping("/{orderId}/process")
    public ResponseEntity<Map<String, Object>> processPayment(
            @PathVariable Long orderId,
            @RequestBody Map<String, Object> body) {
        String token = (String) body.get("paymentToken");
        BigDecimal amount = new BigDecimal(String.valueOf(body.getOrDefault("amount", "0")));
        boolean success = paymentService.processPayment(orderId, amount, token);
        return ResponseEntity.ok(Map.of(
                "orderId", orderId,
                "success", success,
                "message", success ? "Pago procesado correctamente." : "Pago rechazado."
        ));
    }

    @PostMapping("/{orderId}/refund")
    public ResponseEntity<Map<String, String>> refund(
            @PathVariable Long orderId,
            @RequestBody Map<String, Object> body) {
        BigDecimal amount = new BigDecimal(String.valueOf(body.getOrDefault("amount", "0")));
        paymentService.refund(orderId, amount);
        return ResponseEntity.ok(Map.of("message", "Reembolso iniciado para el pedido " + orderId));
    }
}
