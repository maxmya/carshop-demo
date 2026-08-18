package com.carshop.ecommerce.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "maintenance_records")
public class MaintenanceRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "service_type_id", nullable = false)
    private MaintenanceServiceType serviceType;

    @Column(name = "last_date")
    private LocalDate lastDate;

    @Column(name = "last_mileage")
    private Integer lastMileage;

    @Column(name = "next_date")
    private LocalDate nextDate;

    @Column(name = "next_mileage")
    private Integer nextMileage;

    @Column(length = 1000)
    private String notes;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public MaintenanceRecord() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Vehicle getVehicle() { return vehicle; }
    public void setVehicle(Vehicle vehicle) { this.vehicle = vehicle; }

    public MaintenanceServiceType getServiceType() { return serviceType; }
    public void setServiceType(MaintenanceServiceType serviceType) { this.serviceType = serviceType; }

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
