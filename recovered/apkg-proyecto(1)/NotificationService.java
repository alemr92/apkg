package com.example.medium.shared;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.logging.Logger;

/**
 * NotificationService — envía notificaciones por email/push.
 * En producción integraría con un proveedor externo (SendGrid, FCM, etc).
 */
@Service
public class NotificationService {

    private static final Logger log = Logger.getLogger(NotificationService.class.getName());

    public void sendOrderConfirmation(Long userId, Long orderId, BigDecimal total) {
        log.info(String.format("ORDER_CONFIRMATION: user=%d order=%d total=%s", userId, orderId, total));
    }

    public void sendOrderCancellation(Long userId, Long orderId) {
        log.info(String.format("ORDER_CANCELLATION: user=%d order=%d", userId, orderId));
    }

    public void sendShipmentNotification(Long userId, Long orderId) {
        log.info(String.format("SHIPMENT_NOTIFICATION: user=%d order=%d", userId, orderId));
    }

    public void sendWelcomeEmail(Long userId, String email) {
        log.info(String.format("WELCOME_EMAIL: user=%d email=%s", userId, email));
    }
}
