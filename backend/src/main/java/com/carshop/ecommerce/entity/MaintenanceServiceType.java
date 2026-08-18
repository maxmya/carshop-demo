package com.carshop.ecommerce.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "maintenance_service_types")
public class MaintenanceServiceType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(name = "name_ar")
    private String nameAr;

    @Column(name = "default_interval_days")
    private Integer defaultIntervalDays;

    @Column(name = "default_interval_km")
    private Integer defaultIntervalKm;

    @Column(name = "is_active", nullable = false)
    private Boolean isActive = true;

    public MaintenanceServiceType() {}

    public MaintenanceServiceType(String name, String nameAr, Integer defaultIntervalDays, Integer defaultIntervalKm) {
        this.name = name;
        this.nameAr = nameAr;
        this.defaultIntervalDays = defaultIntervalDays;
        this.defaultIntervalKm = defaultIntervalKm;
        this.isActive = true;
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
