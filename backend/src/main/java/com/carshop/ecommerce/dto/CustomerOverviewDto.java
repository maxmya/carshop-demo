package com.carshop.ecommerce.dto;

import java.util.List;

public class CustomerOverviewDto {
    private CustomerSummaryDto customer;
    private List<VehicleDto> vehicles;
    private List<MaintenanceRecordDto> maintenanceRecords;
    private List<OilChangeRecordDto> oilChanges;
    private List<OrderDto> orders;

    public CustomerOverviewDto() {}

    public CustomerOverviewDto(CustomerSummaryDto customer, List<VehicleDto> vehicles,
                               List<MaintenanceRecordDto> maintenanceRecords,
                               List<OilChangeRecordDto> oilChanges,
                               List<OrderDto> orders) {
        this.customer = customer;
        this.vehicles = vehicles;
        this.maintenanceRecords = maintenanceRecords;
        this.oilChanges = oilChanges;
        this.orders = orders;
    }

    public CustomerSummaryDto getCustomer() { return customer; }
    public void setCustomer(CustomerSummaryDto customer) { this.customer = customer; }

    public List<VehicleDto> getVehicles() { return vehicles; }
    public void setVehicles(List<VehicleDto> vehicles) { this.vehicles = vehicles; }

    public List<MaintenanceRecordDto> getMaintenanceRecords() { return maintenanceRecords; }
    public void setMaintenanceRecords(List<MaintenanceRecordDto> maintenanceRecords) { this.maintenanceRecords = maintenanceRecords; }

    public List<OilChangeRecordDto> getOilChanges() { return oilChanges; }
    public void setOilChanges(List<OilChangeRecordDto> oilChanges) { this.oilChanges = oilChanges; }

    public List<OrderDto> getOrders() { return orders; }
    public void setOrders(List<OrderDto> orders) { this.orders = orders; }
}
