package com.carshop.ecommerce.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class CustomerSummaryDto {
    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String phone;
    private LocalDateTime createdAt;
    private int ordersCount;
    private BigDecimal totalSpent;
    private int vehiclesCount;
    private LocalDateTime lastOrderDate;

    public CustomerSummaryDto() {}

    public CustomerSummaryDto(Long id, String username, String email, String fullName,
                              String phone, LocalDateTime createdAt, int ordersCount,
                              BigDecimal totalSpent, int vehiclesCount, LocalDateTime lastOrderDate) {
        this.id = id;
        this.username = username;
        this.email = email;
        this.fullName = fullName;
        this.phone = phone;
        this.createdAt = createdAt;
        this.ordersCount = ordersCount;
        this.totalSpent = totalSpent != null ? totalSpent : BigDecimal.ZERO;
        this.vehiclesCount = vehiclesCount;
        this.lastOrderDate = lastOrderDate;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public int getOrdersCount() { return ordersCount; }
    public void setOrdersCount(int ordersCount) { this.ordersCount = ordersCount; }

    public BigDecimal getTotalSpent() { return totalSpent; }
    public void setTotalSpent(BigDecimal totalSpent) { this.totalSpent = totalSpent; }

    public int getVehiclesCount() { return vehiclesCount; }
    public void setVehiclesCount(int vehiclesCount) { this.vehiclesCount = vehiclesCount; }

    public LocalDateTime getLastOrderDate() { return lastOrderDate; }
    public void setLastOrderDate(LocalDateTime lastOrderDate) { this.lastOrderDate = lastOrderDate; }
}
