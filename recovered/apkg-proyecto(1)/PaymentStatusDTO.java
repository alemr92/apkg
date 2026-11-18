package com.example.full.payment;

public class PaymentStatusDTO {
    private final Long orderId;
    private final String status;
    private final String errorMessage;

    public PaymentStatusDTO(Long orderId, String status, String errorMessage) {
        this.orderId = orderId;
        this.status = status;
        this.errorMessage = errorMessage;
    }

    public Long getOrderId() { return orderId; }
    public String getStatus() { return status; }
    public String getErrorMessage() { return errorMessage; }
}
