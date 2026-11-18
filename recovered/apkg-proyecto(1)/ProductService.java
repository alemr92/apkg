package com.example.medium.products;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public List<ProductDTO> findAll() {
        return productRepository.findAll().stream().map(ProductDTO::from).collect(Collectors.toList());
    }

    public Optional<ProductDTO> findById(Long id) {
        return productRepository.findById(id).map(ProductDTO::from);
    }

    public List<ProductDTO> findByCategory(String category) {
        return productRepository.findByCategory(category).stream().map(ProductDTO::from).collect(Collectors.toList());
    }

    public List<ProductDTO> findLowStock(int threshold) {
        return productRepository.findLowStock(threshold).stream().map(ProductDTO::from).collect(Collectors.toList());
    }

    @Transactional
    public ProductDTO create(ProductDTO dto) {
        Product p = new Product(dto.getName(), dto.getDescription(), dto.getPrice(), dto.getStock(), dto.getCategory());
        return ProductDTO.from(productRepository.save(p));
    }

    @Transactional
    public Optional<ProductDTO> update(Long id, ProductDTO dto) {
        return productRepository.findById(id).map(p -> {
            p.setName(dto.getName());
            p.setDescription(dto.getDescription());
            p.setPrice(dto.getPrice());
            if (dto.getStock() != null) p.setStock(dto.getStock());
            if (dto.getCategory() != null) p.setCategory(dto.getCategory());
            return ProductDTO.from(productRepository.save(p));
        });
    }

    @Transactional
    public boolean reduceStock(Long productId, int quantity) {
        return productRepository.findById(productId).map(p -> {
            if (p.getStock() < quantity) return false;
            p.setStock(p.getStock() - quantity);
            productRepository.save(p);
            return true;
        }).orElse(false);
    }

    @Transactional
    public boolean delete(Long id) {
        if (!productRepository.existsById(id)) return false;
        productRepository.deleteById(id);
        return true;
    }
}
