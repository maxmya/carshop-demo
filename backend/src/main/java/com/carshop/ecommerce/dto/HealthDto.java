package com.carshop.ecommerce.dto;

public class HealthDto {
    private String status;
    private String version;

    public HealthDto() {}

    public HealthDto(String status, String version) {
        this.status = status;
        this.version = version;
    }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
}
