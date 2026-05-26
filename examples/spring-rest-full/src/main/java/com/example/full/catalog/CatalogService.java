package com.example.full.catalog;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CatalogService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public CatalogService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    public List<ProductDTO> findAll() {
        return productRepository.findByActiveTrueAndStockGreaterThan(0)
                .stream().map(ProductDTO::from).collect(Collectors.toList());
    }

    public Optional<ProductDTO> findById(Long id) {
        return productRepository.findById(id).map(ProductDTO::from);
    }

    public Optional<ProductDTO> findBySku(String sku) {
        return productRepository.findBySku(sku).map(ProductDTO::from);
    }

    public List<ProductDTO> search(String query) {
        return productRepository.search(query).stream().map(ProductDTO::from).collect(Collectors.toList());
    }

    public List<ProductDTO> findByCategory(Long categoryId) {
        return productRepository.findByCategoryIdAndActiveTrue(categoryId)
                .stream().map(ProductDTO::from).collect(Collectors.toList());
    }

    public List<CategoryDTO> findAllCategories() {
        return categoryRepository.findAll().stream().map(CategoryDTO::from).collect(Collectors.toList());
    }

    @Transactional
    public ProductDTO create(ProductDTO dto) {
        Category cat = categoryRepository.findById(dto.getCategoryId())
                .orElseThrow(() -> new IllegalArgumentException("Category not found"));
        Product p = new Product();
        p.setSku(dto.getSku());
        p.setName(dto.getName());
        p.setDescription(dto.getDescription());
        p.setPrice(dto.getPrice());
        p.setStock(dto.getStock() != null ? dto.getStock() : 0);
        p.setCategory(cat);
        return ProductDTO.from(productRepository.save(p));
    }

    @Transactional
    public Optional<ProductDTO> update(Long id, ProductDTO dto) {
        return productRepository.findById(id).map(p -> {
            if (dto.getName() != null) p.setName(dto.getName());
            if (dto.getDescription() != null) p.setDescription(dto.getDescription());
            if (dto.getPrice() != null) p.setPrice(dto.getPrice());
            if (dto.getStock() != null) p.setStock(dto.getStock());
            return ProductDTO.from(productRepository.save(p));
        });
    }

    @Transactional
    public boolean deactivate(Long id) {
        return productRepository.findById(id).map(p -> {
            p.setActive(false);
            productRepository.save(p);
            return true;
        }).orElse(false);
    }

    public java.util.Map<String, Object> getSummary() {
        long total    = productRepository.count();
        long active   = productRepository.findByActiveTrueAndStockGreaterThan(0).size();
        long categories = categoryRepository.count();
        return java.util.Map.of("totalProducts", total, "activeProducts", active, "categories", categories);
    }
}
