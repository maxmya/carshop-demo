package com.carshop.ecommerce.dto;

import java.math.BigDecimal;

public class ProductDto {

    private Long id;
    private String name;
    private String brand;
    private Integer modelYear;
    private Long categoryId;
    private String categoryName;
    private BigDecimal price;
    private Integer stockQuantity;
    private String sku;
    private String description;
    private String imageUrl;
    private Boolean featured;
    private String specifications;

    public ProductDto() {
    }

    public ProductDto(Long id, String name, String brand, Integer modelYear, Long categoryId,
                      String categoryName, BigDecimal price, Integer stockQuantity, String sku,
                      String description, String imageUrl, Boolean featured, String specifications) {
        this.id = id;
        this.name = name;
        this.brand = brand;
        this.modelYear = modelYear;
        this.categoryId = categoryId;
        this.categoryName = categoryName;
        this.price = price;
        this.stockQuantity = stockQuantity;
        this.sku = sku;
        this.description = description;
        this.imageUrl = imageUrl;
        this.featured = featured;
        this.specifications = specifications;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getBrand() {
        return brand;
    }

    public void setBrand(String brand) {
        this.brand = brand;
    }

    public Integer getModelYear() {
        return modelYear;
    }

    public void setModelYear(Integer modelYear) {
        this.modelYear = modelYear;
    }

    public Long getCategoryId() {
        return categoryId;
    }

    public void setCategoryId(Long categoryId) {
        this.categoryId = categoryId;
    }

    public String getCategoryName() {
        return categoryName;
    }

    public void setCategoryName(String categoryName) {
        this.categoryName = categoryName;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public void setPrice(BigDecimal price) {
        this.price = price;
    }

    public Integer getStockQuantity() {
        return stockQuantity;
    }

    public void setStockQuantity(Integer stockQuantity) {
        this.stockQuantity = stockQuantity;
    }

    public String getSku() {
        return sku;
    }

    public void setSku(String sku) {
        this.sku = sku;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }

    public Boolean getFeatured() {
        return featured;
    }

    public void setFeatured(Boolean featured) {
        this.featured = featured;
    }

    public String getSpecifications() {
        return specifications;
    }

    public void setSpecifications(String specifications) {
        this.specifications = specifications;
    }
}
