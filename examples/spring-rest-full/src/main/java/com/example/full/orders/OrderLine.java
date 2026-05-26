package com.example.full.orders;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "order_lines")
public class OrderLine {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;

    private Long productId;
    private String productName;
    private String productSku;
    private Integer quantity;
    private BigDecimal unitPrice;
    private BigDecimal discount;

    public OrderLine() {}

    public BigDecimal getLineTotal() {
        BigDecimal gross = unitPrice.multiply(BigDecimal.valueOf(quantity));
        return discount != null ? gross.subtract(discount) : gross;
    }

    public Long getId() { return id; }
    public Order getOrder() { return order; }
    public void setOrder(Order o) { this.order = o; }
    public Long getProductId() { return productId; }
    public void setProductId(Long p) { this.productId = p; }
    public String getProductName() { return productName; }
    public void setProductName(String n) { this.productName = n; }
    public String getProductSku() { return productSku; }
    public void setProductSku(String s) { this.productSku = s; }
    public Integer getQuantity() { return quantity; }
    public void setQuantity(Integer q) { this.quantity = q; }
    public BigDecimal getUnitPrice() { return unitPrice; }
    public void setUnitPrice(BigDecimal p) { this.unitPrice = p; }
    public BigDecimal getDiscount() { return discount; }
    public void setDiscount(BigDecimal d) { this.discount = d; }
}
