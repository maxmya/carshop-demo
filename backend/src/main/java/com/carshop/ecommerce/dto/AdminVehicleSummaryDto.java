package com.carshop.ecommerce.dto;

import java.time.LocalDate;

public class AdminVehicleSummaryDto {
    private VehicleDto vehicle;
    private Long customerId;
    private String customerName;
    private String customerPhone;
    private LocalDate lastOilChangeDate;
    private LocalDate nextOilChangeDate;
    private Integer nextOilChangeMileage;
    private LocalDate lastMaintenanceDate;
    private LocalDate nextMaintenanceDate;

    public AdminVehicleSummaryDto() {}

    public AdminVehicleSummaryDto(VehicleDto vehicle, Long customerId, String customerName,
                                  String customerPhone, LocalDate lastOilChangeDate,
                                  LocalDate nextOilChangeDate, Integer nextOilChangeMileage,
                                  LocalDate lastMaintenanceDate, LocalDate nextMaintenanceDate) {
        this.vehicle = vehicle;
        this.customerId = customerId;
        this.customerName = customerName;
        this.customerPhone = customerPhone;
        this.lastOilChangeDate = lastOilChangeDate;
        this.nextOilChangeDate = nextOilChangeDate;
        this.nextOilChangeMileage = nextOilChangeMileage;
        this.lastMaintenanceDate = lastMaintenanceDate;
        this.nextMaintenanceDate = nextMaintenanceDate;
    }

    public VehicleDto getVehicle() { return vehicle; }
    public void setVehicle(VehicleDto vehicle) { this.vehicle = vehicle; }

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }

    public String getCustomerName() { return customerName; }
    public void setCustomerName(String customerName) { this.customerName = customerName; }

    public String getCustomerPhone() { return customerPhone; }
    public void setCustomerPhone(String customerPhone) { this.customerPhone = customerPhone; }

    public LocalDate getLastOilChangeDate() { return lastOilChangeDate; }
    public void setLastOilChangeDate(LocalDate lastOilChangeDate) { this.lastOilChangeDate = lastOilChangeDate; }

    public LocalDate getNextOilChangeDate() { return nextOilChangeDate; }
    public void setNextOilChangeDate(LocalDate nextOilChangeDate) { this.nextOilChangeDate = nextOilChangeDate; }

    public Integer getNextOilChangeMileage() { return nextOilChangeMileage; }
    public void setNextOilChangeMileage(Integer nextOilChangeMileage) { this.nextOilChangeMileage = nextOilChangeMileage; }

    public LocalDate getLastMaintenanceDate() { return lastMaintenanceDate; }
    public void setLastMaintenanceDate(LocalDate lastMaintenanceDate) { this.lastMaintenanceDate = lastMaintenanceDate; }

    public LocalDate getNextMaintenanceDate() { return nextMaintenanceDate; }
    public void setNextMaintenanceDate(LocalDate nextMaintenanceDate) { this.nextMaintenanceDate = nextMaintenanceDate; }
}
