package com.example.full.catalog;

// ─── APKG AI Review ───────────────────────────────────────────
// 📌 Componentes aislados detectados
// ⚠️  Category: observation | Priority: high
// 💡 Recommendation: Review and refactor this class based on
//    the architectural analysis above.
// ────────────────────────────────────────────────────────────────


import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

public class ProductDTO {
    private Long id, categoryId;
    private String sku, name, description;
    private BigDecimal price;
    private Integer stock;
    private boolean active;
    private List<String> imageUrls;

    public static ProductDTO from(Product p) {
        ProductDTO d = new ProductDTO();
        d.id = p.getId(); d.sku = p.getSku(); d.name = p.getName();
        d.description = p.getDescription(); d.price = p.getPrice();
        d.stock = p.getStock(); d.active = p.isActive();
        if (p.getCategory() != null) d.categoryId = p.getCategory().getId();
        d.imageUrls = p.getImages().stream().map(i -> i.getUrl()).collect(Collectors.toList());
        return d;
    }
    public Long getId() { return id; }
    public String getSku() { return sku; }
    public void setSku(String s) { this.sku = s; }
    public String getName() { return name; }
    public void setName(String n) { this.name = n; }
    public String getDescription() { return description; }
    public void setDescription(String d) { this.description = d; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal p) { this.price = p; }
    public Integer getStock() { return stock; }
    public void setStock(Integer s) { this.stock = s; }
    public boolean isActive() { return active; }
    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long c) { this.categoryId = c; }
    public List<String> getImageUrls() { return imageUrls; }
}

class CategoryDTO {
    private Long id;
    private String name, slug, description;
    private int productCount;

    static CategoryDTO from(Category c) {
        CategoryDTO d = new CategoryDTO();
        d.id = c.getId(); d.name = c.getName(); d.slug = c.getSlug();
        d.description = c.getDescription();
        d.productCount = c.getProducts() != null ? c.getProducts().size() : 0;
        return d;
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getSlug() { return slug; }
    public String getDescription() { return description; }
    public int getProductCount() { return productCount; }
}
