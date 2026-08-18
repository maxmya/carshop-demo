package com.carshop.ecommerce.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ReminderDto {
    private Long id;
    private String targetType;
    private Long targetId;
    private Long vehicleId;
    private String vehicleLabel;
    private String serviceTitle;
    private LocalDate dueDate;
    private Integer dueMileage;
    private LocalDateTime sentAt;
    private String status;

    public ReminderDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTargetType() { return targetType; }
    public void setTargetType(String targetType) { this.targetType = targetType; }

    public Long getTargetId() { return targetId; }
    public void setTargetId(Long targetId) { this.targetId = targetId; }

    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }

    public String getVehicleLabel() { return vehicleLabel; }
    public void setVehicleLabel(String vehicleLabel) { this.vehicleLabel = vehicleLabel; }

    public String getServiceTitle() { return serviceTitle; }
    public void setServiceTitle(String serviceTitle) { this.serviceTitle = serviceTitle; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public Integer getDueMileage() { return dueMileage; }
    public void setDueMileage(Integer dueMileage) { this.dueMileage = dueMileage; }

    public LocalDateTime getSentAt() { return sentAt; }
    public void setSentAt(LocalDateTime sentAt) { this.sentAt = sentAt; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
