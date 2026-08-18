package com.carshop.ecommerce.dto;

import jakarta.validation.constraints.NotNull;
import java.time.LocalDate;

public class OilChangeRecordRequest {

    @NotNull(message = "Vehicle ID is required")
    private Long vehicleId;

    private Long oilProductId;
    private String oilBrand;
    private String oilViscosity;

    @NotNull(message = "Change date is required")
    private LocalDate changeDate;

    @NotNull(message = "Mileage at change is required")
    private Integer mileageAtChange;

    private LocalDate nextDate;
    private Integer nextMileage;
    private String notes;

    public OilChangeRecordRequest() {}

    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }

    public Long getOilProductId() { return oilProductId; }
    public void setOilProductId(Long oilProductId) { this.oilProductId = oilProductId; }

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
}
