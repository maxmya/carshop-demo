package com.carshop.ecommerce.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class MaintenanceRecordRequest {

    @NotNull(message = "Vehicle ID is required")
    private Long vehicleId;

    @NotNull(message = "Service Type ID is required")
    private Long serviceTypeId;

    private LocalDate lastDate;
    private Integer lastMileage;
    private LocalDate nextDate;
    private Integer nextMileage;
    private String notes;

    public MaintenanceRecordRequest() {}

    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }

    public Long getServiceTypeId() { return serviceTypeId; }
    public void setServiceTypeId(Long serviceTypeId) { this.serviceTypeId = serviceTypeId; }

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
}
