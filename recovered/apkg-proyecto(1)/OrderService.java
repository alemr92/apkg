package com.example.full.orders;

// ─── APKG AI Review ───────────────────────────────────────────
// 📌 Múltiples puntos críticos
// ⚠️  Category: risk | Priority: high
// 💡 Recommendation: Review and refactor this class based on
//    the architectural analysis above.
// ────────────────────────────────────────────────────────────────


// ─── APKG AI Review ───────────────────────────────────────────
// 📌 Hotspot arquitectónico detectado
// ⚠️  Category: observation | Priority: high
// 💡 Recommendation: Review and refactor this class based on
//    the architectural analysis above.
// ────────────────────────────────────────────────────────────────


import com.example.full.cart.CartService;
import com.example.full.payment.PaymentService;
import com.example.full.shared.AuditService;
import com.example.full.shared.EmailService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final CartService cartService;
    private final PaymentService paymentService;
    private final EmailService emailService;
    private final AuditService auditService;

    public OrderService(OrderRepository orderRepository, CartService cartService,
                        PaymentService paymentService, EmailService emailService,
                        AuditService auditService) {
        this.orderRepository = orderRepository;
        this.cartService     = cartService;
        this.paymentService  = paymentService;
        this.emailService    = emailService;
        this.auditService    = auditService;
    }

    public List<OrderDTO> findByAccount(Long accountId) {
        return orderRepository.findByAccountId(accountId)
                .stream().map(OrderDTO::from).collect(Collectors.toList());
    }

    public Optional<OrderDTO> findById(Long id) {
        return orderRepository.findById(id).map(OrderDTO::from);
    }

    public List<OrderDTO> findByStatus(String status) {
        return orderRepository.findByStatus(Order.Status.valueOf(status))
                .stream().map(OrderDTO::from).collect(Collectors.toList());
    }

    @Transactional
    public OrderDTO checkout(CheckoutRequest req, Long accountId, String email) {
        var cartItems = cartService.getCart(accountId).items();
        if (cartItems.isEmpty()) {
            throw new IllegalStateException("Cart is empty");
        }

        Order order = new Order();
        order.setAccountId(accountId);
        order.setCustomerEmail(email);
        order.setShippingAddress(req.getShippingAddress());

        BigDecimal subtotal = BigDecimal.ZERO;
        for (var item : cartItems) {
            OrderLine line = new OrderLine();
            line.setOrder(order);
            line.setProductId(item.productId());
            line.setProductName(item.name());
            line.setQuantity(item.quantity());
            line.setUnitPrice(item.price());
            order.getLines().add(line);
            subtotal = subtotal.add(line.getLineTotal());
        }

        BigDecimal tax      = subtotal.multiply(BigDecimal.valueOf(0.21));
        BigDecimal shipping = subtotal.compareTo(BigDecimal.valueOf(50)) >= 0 ? BigDecimal.ZERO : BigDecimal.valueOf(4.99);
        order.setSubtotal(subtotal);
        order.setTaxAmount(tax);
        order.setShippingCost(shipping);
        order.setTotal(subtotal.add(tax).add(shipping));

        orderRepository.save(order);
        auditService.record("ORDER_CREATED", accountId, "order=" + order.getId());

        // Process payment
        boolean paid = paymentService.processPayment(order.getId(), order.getTotal(), req.getPaymentToken());
        if (paid) {
            order.setStatus(Order.Status.PAID);
            order.setPaidAt(LocalDateTime.now());
            orderRepository.save(order);
            cartService.clearCart(accountId);
            emailService.sendOrderConfirmation(email, order.getId(), order.getTotal());
        }

        return OrderDTO.from(order);
    }

    @Transactional
    public Optional<OrderDTO> cancel(Long id, Long accountId) {
        return orderRepository.findById(id).map(order -> {
            if (!order.getAccountId().equals(accountId)) {
                throw new SecurityException("Not authorized to cancel this order");
            }
            if (order.getStatus() == Order.Status.SHIPPED || order.getStatus() == Order.Status.DELIVERED) {
                throw new IllegalStateException("Cannot cancel order in status: " + order.getStatus());
            }
            order.setStatus(Order.Status.CANCELLED);
            orderRepository.save(order);
            if (order.getStatus() == Order.Status.PAID) {
                paymentService.refund(order.getId(), order.getTotal());
            }
            emailService.sendOrderCancellation(order.getCustomerEmail(), order.getId());
            auditService.record("ORDER_CANCELLED", accountId, "order=" + id);
            return OrderDTO.from(order);
        });
    }

    @Transactional
    public Optional<OrderDTO> updateStatus(Long id, String newStatus) {
        return orderRepository.findById(id).map(order -> {
            order.setStatus(Order.Status.valueOf(newStatus));
            orderRepository.save(order);
            if (Order.Status.SHIPPED.name().equals(newStatus)) {
                emailService.sendShipmentNotification(order.getCustomerEmail(), order.getId(), order.getTrackingNumber());
            }
            return OrderDTO.from(order);
        });
    }

    public OrderStatsDTO getStats() {
        long pending   = orderRepository.countByStatus(Order.Status.PENDING_PAYMENT);
        long paid      = orderRepository.countByStatus(Order.Status.PAID);
        long shipped   = orderRepository.countByStatus(Order.Status.SHIPPED);
        long delivered = orderRepository.countByStatus(Order.Status.DELIVERED);
        long total     = orderRepository.count();
        return new OrderStatsDTO(total, pending, paid, shipped, delivered);
    }
}
