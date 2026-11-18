package com.example.medium.shared;

import com.example.medium.products.ProductService;
import org.springframework.stereotype.Service;

/**
 * InventoryService — gestiona reservas y disponibilidad de stock.
 * Capa de indirección entre OrderService y ProductService.
 */
@Service
public class InventoryService {

    private final ProductService productService;

    public InventoryService(ProductService productService) {
        this.productService = productService;
    }

    public boolean checkAvailability(Long productId, int quantity) {
        return productService.findById(productId)
                .map(p -> p.getStock() != null && p.getStock() >= quantity)
                .orElse(false);
    }

    public boolean reserveStock(Long productId, int quantity) {
        return productService.reduceStock(productId, quantity);
    }

    public void releaseStock(Long productId, int quantity) {
        productService.findById(productId).ifPresent(p -> {
            p.setStock((p.getStock() != null ? p.getStock() : 0) + quantity);
            productService.update(productId, p);
        });
    }
}
