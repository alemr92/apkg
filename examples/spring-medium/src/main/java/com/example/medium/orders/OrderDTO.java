package com.example.medium.orders;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

public class OrderDTO {
    private Long id;
    private Long userId;
    private BigDecimal total;
    private String status;
    private LocalDateTime createdAt;
    private List<OrderItemDTO> items;

    public static OrderDTO from(Order order) {
        OrderDTO dto = new OrderDTO();
        dto.id = order.getId();
        dto.userId = order.getUserId();
        dto.total = order.getTotal();
        dto.status = order.getStatus().name();
        dto.createdAt = order.getCreatedAt();
        dto.items = order.getItems().stream().map(OrderItemDTO::from).collect(Collectors.toList());
        return dto;
    }

    public Long getId() { return id; }
    public Long getUserId() { return userId; }
    public BigDecimal getTotal() { return total; }
    public String getStatus() { return status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public List<OrderItemDTO> getItems() { return items; }
}
