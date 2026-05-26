package com.example.full.orders;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public class OrderDTO {
    private Long id;
    private Long accountId;
    private String customerEmail;
    private String status;
    private BigDecimal subtotal;
    private BigDecimal taxAmount;
    private BigDecimal shippingCost;
    private BigDecimal total;
    private String shippingAddress;
    private String trackingNumber;
    private LocalDateTime createdAt;
    private LocalDateTime paidAt;
    private List<OrderLineDTO> lines;

    public static OrderDTO from(Order o) {
        OrderDTO dto = new OrderDTO();
        dto.id              = o.getId();
        dto.accountId       = o.getAccountId();
        dto.customerEmail   = o.getCustomerEmail();
        dto.status          = o.getStatus().name();
        dto.subtotal        = o.getSubtotal();
        dto.taxAmount       = o.getTaxAmount();
        dto.shippingCost    = o.getShippingCost();
        dto.total           = o.getTotal();
        dto.shippingAddress = o.getShippingAddress();
        dto.trackingNumber  = o.getTrackingNumber();
        dto.createdAt       = o.getCreatedAt();
        dto.paidAt          = o.getPaidAt();
        dto.lines           = o.getLines().stream().map(OrderLineDTO::from).collect(Collectors.toList());
        return dto;
    }

    // Getters omitted for brevity (standard getters for all fields)
    public Long getId() { return id; }
    public String getStatus() { return status; }
    public BigDecimal getTotal() { return total; }
    public List<OrderLineDTO> getLines() { return lines; }
}

class OrderLineDTO {
    private Long productId;
    private String productName;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal lineTotal;

    static OrderLineDTO from(OrderLine l) {
        OrderLineDTO dto = new OrderLineDTO();
        dto.productId   = l.getProductId();
        dto.productName = l.getProductName();
        dto.quantity    = l.getQuantity();
        dto.unitPrice   = l.getUnitPrice();
        dto.lineTotal   = l.getLineTotal();
        return dto;
    }

    public Long getProductId() { return productId; }
    public String getProductName() { return productName; }
    public Integer getQuantity() { return quantity; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public BigDecimal getLineTotal() { return lineTotal; }
}

class OrderStatsDTO {
    private final long total;
    private final long pending;
    private final long paid;
    private final long shipped;
    private final long delivered;

    OrderStatsDTO(long total, long pending, long paid, long shipped, long delivered) {
        this.total = total; this.pending = pending; this.paid = paid;
        this.shipped = shipped; this.delivered = delivered;
    }

    public long getTotal() { return total; }
    public long getPending() { return pending; }
    public long getPaid() { return paid; }
    public long getShipped() { return shipped; }
    public long getDelivered() { return delivered; }
}

class CheckoutRequest {
    private String shippingAddress;
    private String paymentToken;

    public String getShippingAddress() { return shippingAddress; }
    public void setShippingAddress(String a) { this.shippingAddress = a; }
    public String getPaymentToken() { return paymentToken; }
    public void setPaymentToken(String t) { this.paymentToken = t; }
}
