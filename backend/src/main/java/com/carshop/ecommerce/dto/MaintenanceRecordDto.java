package com.carshop.ecommerce.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class MaintenanceRecordDto {
    private Long id;
    private Long vehicleId;
    private String vehicleLabel;
    private Long serviceTypeId;
    private String serviceTypeName;
    private String serviceTypeNameAr;
    private LocalDate lastDate;
    private Integer lastMileage;
    private LocalDate nextDate;
    private Integer nextMileage;
    private String notes;
    private LocalDateTime createdAt;

    public MaintenanceRecordDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }

    public String getVehicleLabel() { return vehicleLabel; }
    public void setVehicleLabel(String vehicleLabel) { this.vehicleLabel = vehicleLabel; }

    public Long getServiceTypeId() { return serviceTypeId; }
    public void setServiceTypeId(Long serviceTypeId) { this.serviceTypeId = serviceTypeId; }

    public String getServiceTypeName() { return serviceTypeName; }
    public void setServiceTypeName(String serviceTypeName) { this.serviceTypeName = serviceTypeName; }

    public String getServiceTypeNameAr() { return serviceTypeNameAr; }
    public void setServiceTypeNameAr(String serviceTypeNameAr) { this.serviceTypeNameAr = serviceTypeNameAr; }

    public LocalDate getLastDate() { return lastDate; }
    public void setLastDate(LocalDate lastDate) { this.lastDate = lastDate; }

    public Integer getLastMileage() { return lastMileage; }
    public void setLastMileage(Integer lastMileage) { this.lastMileage = lastMileage; }

    public LocalDate getNextDate() { return nextDate; }
    public void setNextDate(LocalDate nextDate) { this.nextDate = nextDate; }

    public Integer getNextMileage() { return nextMileage; }
    public void setNextMileage(Integer nextMileage) { this.nextMileage = nextMileage; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
