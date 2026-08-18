package com.carshop.ecommerce.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class OilChangeRecordDto {
    private Long id;
    private Long vehicleId;
    private String vehicleLabel;
    private Long oilProductId;
    private String oilProductName;
    private String oilBrand;
    private String oilViscosity;
    private LocalDate changeDate;
    private Integer mileageAtChange;
    private LocalDate nextDate;
    private Integer nextMileage;
    private String notes;
    private LocalDateTime createdAt;

    public OilChangeRecordDto() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }

    public String getVehicleLabel() { return vehicleLabel; }
    public void setVehicleLabel(String vehicleLabel) { this.vehicleLabel = vehicleLabel; }

    public Long getOilProductId() { return oilProductId; }
    public void setOilProductId(Long oilProductId) { this.oilProductId = oilProductId; }

    public String getOilProductName() { return oilProductName; }
    public void setOilProductName(String oilProductName) { this.oilProductName = oilProductName; }

    public String getOilBrand() { return oilBrand; }
    public void setOilBrand(String oilBrand) { this.oilBrand = oilBrand; }

    public String getOilViscosity() { return oilViscosity; }
    public void setOilViscosity(String oilViscosity) { this.oilViscosity = oilViscosity; }

    public LocalDate getChangeDate() { return changeDate; }
    public void setChangeDate(LocalDate changeDate) { this.changeDate = changeDate; }

    public Integer getMileageAtChange() { return mileageAtChange; }
    public void setMileageAtChange(Integer mileageAtChange) { this.mileageAtChange = mileageAtChange; }

    public LocalDate getNextDate() { return nextDate; }
    public void setNextDate(LocalDate nextDate) { this.nextDate = nextDate; }

    public Integer getNextMileage() { return nextMileage; }
    public void setNextMileage(Integer nextMileage) { this.nextMileage = nextMileage; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
