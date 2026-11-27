package com.carshop.ecommerce.dto;

import com.carshop.ecommerce.entity.VendorStatus;

import java.time.LocalDateTime;

/** Admin-side view of a vendor: store fields, owning account and activity counts. */
public class AdminVendorSummaryDto {
    private Long id;
    private Long userId;
    private String storeName;
    private String storeNameAr;
    private String slug;
    private String description;
    private String phone;
    private String logoUrl;
    private VendorStatus status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String username;
    private String email;
    private long productCount;
    private long orderItemCount;

    public AdminVendorSummaryDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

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

    public VendorStatus getStatus() { return status; }
    public void setStatus(VendorStatus status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public long getProductCount() { return productCount; }
    public void setProductCount(long productCount) { this.productCount = productCount; }

    public long getOrderItemCount() { return orderItemCount; }
    public void setOrderItemCount(long orderItemCount) { this.orderItemCount = orderItemCount; }
}
