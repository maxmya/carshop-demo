package com.carshop.ecommerce.dto;

public class MaintenanceServiceTypeDto {
    private Long id;
    private String name;
    private String nameAr;
    private Integer defaultIntervalDays;
    private Integer defaultIntervalKm;
    private Boolean isActive;

    public MaintenanceServiceTypeDto() {}

    public MaintenanceServiceTypeDto(Long id, String name, String nameAr, Integer defaultIntervalDays, Integer defaultIntervalKm, Boolean isActive) {
        this.id = id;
        this.name = name;
        this.nameAr = nameAr;
        this.defaultIntervalDays = defaultIntervalDays;
        this.defaultIntervalKm = defaultIntervalKm;
        this.isActive = isActive;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getNameAr() { return nameAr; }
    public void setNameAr(String nameAr) { this.nameAr = nameAr; }

    public Integer getDefaultIntervalDays() { return defaultIntervalDays; }
    public void setDefaultIntervalDays(Integer defaultIntervalDays) { this.defaultIntervalDays = defaultIntervalDays; }

    public Integer getDefaultIntervalKm() { return defaultIntervalKm; }
    public void setDefaultIntervalKm(Integer defaultIntervalKm) { this.defaultIntervalKm = defaultIntervalKm; }

    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
}
