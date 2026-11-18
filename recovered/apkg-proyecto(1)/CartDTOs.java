package com.example.full.cart;

import java.math.BigDecimal;
import java.util.List;

public record CartItem(Long productId, String name, BigDecimal price, int quantity) {}
public record CartDTO(List<CartItem> items, BigDecimal total, int itemCount) {}
