package com.carshop.ecommerce.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class VendorProfileRequest {

    @NotBlank(message = "Store name is required")
    @Size(max = 255, message = "Store name must be at most 255 characters")
    private String storeName;

    @Size(max = 255, message = "Arabic store name must be at most 255 characters")
    private String storeNameAr;

    @Size(max = 2000, message = "Description must be at most 2000 characters")
    private String description;

    @Size(max = 30, message = "Phone must be at most 30 characters")
    private String phone;

    @Size(max = 1000, message = "Logo URL must be at most 1000 characters")
    private String logoUrl;

    public VendorProfileRequest() {}

    public String getStoreName() { return storeName; }
    public void setStoreName(String storeName) { this.storeName = storeName; }

    public String getStoreNameAr() { return storeNameAr; }
    public void setStoreNameAr(String storeNameAr) { this.storeNameAr = storeNameAr; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getLogoUrl() { return logoUrl; }
    public void setLogoUrl(String logoUrl) { this.logoUrl = logoUrl; }
}
