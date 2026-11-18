package com.example.full.cart;

import com.example.full.catalog.CatalogService;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

/**
 * CartService — gestiona carritos en Redis (TTL 24h).
 */
@Service
public class CartService {

    private static final String KEY_PREFIX = "cart:";
    private static final long TTL_HOURS = 24L;

    private final RedisTemplate<String, CartItem> redisTemplate;
    private final CatalogService catalogService;

    public CartService(RedisTemplate<String, CartItem> redisTemplate, CatalogService catalogService) {
        this.redisTemplate = redisTemplate;
        this.catalogService = catalogService;
    }

    public CartDTO getCart(Long userId) {
        String key = KEY_PREFIX + userId;
        List<CartItem> items = redisTemplate.opsForList().range(key, 0, -1);
        return buildCartDTO(items != null ? items : Collections.emptyList());
    }

    public CartDTO addItem(Long userId, Long productId, int quantity) {
        catalogService.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found: " + productId));
        String key = KEY_PREFIX + userId;
        List<CartItem> items = redisTemplate.opsForList().range(key, 0, -1);
        if (items == null) items = new ArrayList<>();
        Optional<CartItem> existing = items.stream().filter(i -> i.productId().equals(productId)).findFirst();
        if (existing.isPresent()) {
            items = items.stream().map(i -> i.productId().equals(productId)
                    ? new CartItem(i.productId(), i.name(), i.price(), i.quantity() + quantity)
                    : i).collect(Collectors.toList());
        } else {
            var product = catalogService.findById(productId).orElseThrow();
            items.add(new CartItem(productId, product.getName(), product.getPrice(), quantity));
        }
        redisTemplate.delete(key);
        redisTemplate.opsForList().rightPushAll(key, items);
        redisTemplate.expire(key, TTL_HOURS, TimeUnit.HOURS);
        return buildCartDTO(items);
    }

    public CartDTO removeItem(Long userId, Long productId) {
        String key = KEY_PREFIX + userId;
        List<CartItem> items = redisTemplate.opsForList().range(key, 0, -1);
        if (items == null) return buildCartDTO(Collections.emptyList());
        items = items.stream().filter(i -> !i.productId().equals(productId)).collect(Collectors.toList());
        redisTemplate.delete(key);
        if (!items.isEmpty()) {
            redisTemplate.opsForList().rightPushAll(key, items);
            redisTemplate.expire(key, TTL_HOURS, TimeUnit.HOURS);
        }
        return buildCartDTO(items);
    }

    public void clearCart(Long userId) {
        redisTemplate.delete(KEY_PREFIX + userId);
    }

    private CartDTO buildCartDTO(List<CartItem> items) {
        BigDecimal total = items.stream()
                .map(i -> i.price().multiply(BigDecimal.valueOf(i.quantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        int count = items.stream().mapToInt(CartItem::quantity).sum();
        return new CartDTO(items, total, count);
    }
}
