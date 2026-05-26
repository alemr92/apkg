package com.example.full.catalog;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity @Table(name = "categories")
public class Category {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(unique = true) private String name;
    private String slug;
    private String description;
    @OneToMany(mappedBy = "category") private List<Product> products = new ArrayList<>();

    public Category() {}
    public Category(String name, String slug, String description) {
        this.name = name; this.slug = slug; this.description = description;
    }
    public Long getId() { return id; }
    public String getName() { return name; }
    public String getSlug() { return slug; }
    public String getDescription() { return description; }
    public List<Product> getProducts() { return products; }
}

@Entity @Table(name = "products")
class Product {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    private String sku;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer stock;
    private boolean active = true;
    @ManyToOne private Category category;
    @OneToMany(mappedBy = "product") private List<ProductImage> images = new ArrayList<>();

    public Product() {}
    public Long getId() { return id; }
    public String getSku() { return sku; }
    public void setSku(String sku) { this.sku = sku; }
    public String getName() { return name; }
    public void setName(String n) { this.name = n; }
    public String getDescription() { return description; }
    public void setDescription(String d) { this.description = d; }
    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal p) { this.price = p; }
    public Integer getStock() { return stock; }
    public void setStock(Integer s) { this.stock = s; }
    public boolean isActive() { return active; }
    public void setActive(boolean a) { this.active = a; }
    public Category getCategory() { return category; }
    public void setCategory(Category c) { this.category = c; }
    public List<ProductImage> getImages() { return images; }
}

@Entity @Table(name = "product_images")
class ProductImage {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne private Product product;
    private String url;
    private boolean primary;

    public ProductImage() {}
    public Long getId() { return id; }
    public Product getProduct() { return product; }
    public String getUrl() { return url; }
    public boolean isPrimary() { return primary; }
}
