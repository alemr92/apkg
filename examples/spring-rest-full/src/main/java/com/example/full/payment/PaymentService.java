package com.example.full.payment;

import com.example.full.shared.AuditService;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.logging.Logger;

/**
 * PaymentService — abstrae la pasarela de pago externa.
 * En producción delegaría en Stripe, Redsys o similar.
 */
@Service
public class PaymentService {

    private static final Logger log = Logger.getLogger(PaymentService.class.getName());
    private final AuditService auditService;

    public PaymentService(AuditService auditService) {
        this.auditService = auditService;
    }

    public boolean processPayment(Long orderId, BigDecimal amount, String paymentToken) {
        // Stub: accept any non-null token
        boolean success = paymentToken != null && !paymentToken.isBlank();
        log.info(String.format("PAYMENT orderId=%d amount=%s success=%b", orderId, amount, success));
        if (success) {
            auditService.record("PAYMENT_OK", null, "order=" + orderId + " amount=" + amount);
        } else {
            auditService.record("PAYMENT_FAILED", null, "order=" + orderId);
        }
        return success;
    }

    public void refund(Long orderId, BigDecimal amount) {
        log.info(String.format("REFUND orderId=%d amount=%s", orderId, amount));
        auditService.record("REFUND", null, "order=" + orderId + " amount=" + amount);
    }

    public PaymentStatusDTO getStatus(Long orderId) {
        return new PaymentStatusDTO(orderId, "COMPLETED", null);
    }
}
