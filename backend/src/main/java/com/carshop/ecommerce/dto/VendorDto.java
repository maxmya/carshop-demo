package com.carshop.ecommerce.dto;

import com.carshop.ecommerce.entity.Vendor;

import java.time.LocalDateTime;

public class VendorDto {
    private Long id;
    private String storeName;
    private String storeNameAr;
    private String slug;
    private String description;
    private String phone;
    private String logoUrl;
    private String status;
    private LocalDateTime createdAt;

    public VendorDto() {}

    public static VendorDto fromEntity(Vendor vendor) {
        VendorDto dto = new VendorDto();
        dto.setId(vendor.getId());
        dto.setStoreName(vendor.getStoreName());
        dto.setStoreNameAr(vendor.getStoreNameAr());
        dto.setSlug(vendor.getSlug());
        dto.setDescription(vendor.getDescription());
        dto.setPhone(vendor.getPhone());
        dto.setLogoUrl(vendor.getLogoUrl());
        dto.setStatus(vendor.getStatus() != null ? vendor.getStatus().name() : null);
        dto.setCreatedAt(vendor.getCreatedAt());
        return dto;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getStoreName() { return storeName; }
    public void setStoreName(String storeName) { this.storeName = storeName; }

    public String getStoreNameAr() { return storeNameAr; }
    public void setStoreNameAr(String storeNameAr) { this.storeNameAr = storeNameAr; }

    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
