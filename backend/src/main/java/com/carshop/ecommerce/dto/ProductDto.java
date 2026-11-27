package com.carshop.ecommerce.dto;

import java.math.BigDecimal;

public class ProductDto {
    private Long id;
    private String name;
    private String nameAr;
    private String description;
    private BigDecimal price;
    private String imageUrl;
    private Long categoryId;
    private String categoryName;
    private String categoryNameAr;
    private String brand;
    private String partNumber;
    private String oemNumber;
    private Integer stockQuantity;
    private Boolean isActive;
    private Boolean isOil;
    private String oilViscosity;
    private String oilPackageSize;
    private Boolean featured;
    private String specifications;
    // Owning vendor; all null for house-store products.
    private Long vendorId;
    private String vendorName;
    private String vendorSlug;

    public ProductDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getNameAr() { return nameAr; }
    public void setNameAr(String nameAr) { this.nameAr = nameAr; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public BigDecimal getPrice() { return price; }
    public void setPrice(BigDecimal price) { this.price = price; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public Long getCategoryId() { return categoryId; }
    public void setCategoryId(Long categoryId) { this.categoryId = categoryId; }

    public String getCategoryName() { return categoryName; }
    public void setCategoryName(String categoryName) { this.categoryName = categoryName; }

    public String getCategoryNameAr() { return categoryNameAr; }
    public void setCategoryNameAr(String categoryNameAr) { this.categoryNameAr = categoryNameAr; }

    public String getBrand() { return brand; }
    public void setBrand(String brand) { this.brand = brand; }

    public String getPartNumber() { return partNumber; }
    public void setPartNumber(String partNumber) { this.partNumber = partNumber; }

    public String getOemNumber() { return oemNumber; }
    public void setOemNumber(String oemNumber) { this.oemNumber = oemNumber; }

    public Integer getStockQuantity() { return stockQuantity; }
    public void setStockQuantity(Integer stockQuantity) { this.stockQuantity = stockQuantity; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }

    public Boolean getIsOil() { return isOil; }
    public void setIsOil(Boolean isOil) { this.isOil = isOil; }

    public String getOilViscosity() { return oilViscosity; }
    public void setOilViscosity(String oilViscosity) { this.oilViscosity = oilViscosity; }

    public String getOilPackageSize() { return oilPackageSize; }
    public void setOilPackageSize(String oilPackageSize) { this.oilPackageSize = oilPackageSize; }

    public Boolean getFeatured() { return featured; }
    public void setFeatured(Boolean featured) { this.featured = featured; }

    public String getSpecifications() { return specifications; }
    public void setSpecifications(String specifications) { this.specifications = specifications; }

    public Long getVendorId() { return vendorId; }
    public void setVendorId(Long vendorId) { this.vendorId = vendorId; }

    public String getVendorName() { return vendorName; }
    public void setVendorName(String vendorName) { this.vendorName = vendorName; }

    public String getVendorSlug() { return vendorSlug; }
    public void setVendorSlug(String vendorSlug) { this.vendorSlug = vendorSlug; }
}
