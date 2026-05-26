package com.example.full.shared;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.logging.Logger;

/**
 * EmailService — envía emails transaccionales.
 * En producción integraría con SendGrid, SES, etc.
 */
@Service
public class EmailService {

    private static final Logger log = Logger.getLogger(EmailService.class.getName());

    public void sendOrderConfirmation(String to, Long orderId, BigDecimal total) {
        log.info(String.format("EMAIL order_confirmation to=%s orderId=%d total=%s", to, orderId, total));
    }

    public void sendOrderCancellation(String to, Long orderId) {
        log.info(String.format("EMAIL order_cancellation to=%s orderId=%d", to, orderId));
    }

    public void sendShipmentNotification(String to, Long orderId, String tracking) {
        log.info(String.format("EMAIL shipment to=%s orderId=%d tracking=%s", to, orderId, tracking));
    }

    public void sendWelcome(String to, String name) {
        log.info(String.format("EMAIL welcome to=%s name=%s", to, name));
    }

    public void sendPasswordReset(String to, String token) {
        log.info(String.format("EMAIL password_reset to=%s token=***", to));
    }
}
