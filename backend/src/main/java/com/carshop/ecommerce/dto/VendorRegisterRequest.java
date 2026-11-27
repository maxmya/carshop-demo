package com.carshop.ecommerce.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class VendorRegisterRequest {

    @NotBlank(message = "Username is required")
    private String username;

    @NotBlank(message = "Email is required")
    @Email(message = "Email must be valid")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    private String fullName;

    @Size(max = 30, message = "Phone must be at most 30 characters")
    private String phone;

    @NotBlank(message = "Store name is required")
    @Size(max = 255, message = "Store name must be at most 255 characters")
    private String storeName;

    @Size(max = 255, message = "Arabic store name must be at most 255 characters")
    private String storeNameAr;

    @Size(max = 2000, message = "Description must be at most 2000 characters")
    private String description;

    public VendorRegisterRequest() {}

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getStoreName() { return storeName; }
    public void setStoreName(String storeName) { this.storeName = storeName; }

    public String getStoreNameAr() { return storeNameAr; }
    public void setStoreNameAr(String storeNameAr) { this.storeNameAr = storeNameAr; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
