package com.carshop.ecommerce.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "oil_change_records")
public class OilChangeRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id", nullable = false)
    private Vehicle vehicle;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "oil_product_id")
    private Product oilProduct;

    @Column(name = "oil_brand")
    private String oilBrand;

    @Column(name = "oil_viscosity")
    private String oilViscosity;

    @Column(name = "change_date", nullable = false)
    private LocalDate changeDate;

    @Column(name = "mileage_at_change", nullable = false)
    private Integer mileageAtChange;

    @Column(name = "next_date")
    private LocalDate nextDate;

    @Column(name = "next_mileage")
    private Integer nextMileage;

    @Column(length = 1000)
    private String notes;

    @Column(name = "created_at")
    private LocalDateTime createdAt = LocalDateTime.now();

    public OilChangeRecord() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Vehicle getVehicle() { return vehicle; }
    public void setVehicle(Vehicle vehicle) { this.vehicle = vehicle; }

    public Product getOilProduct() { return oilProduct; }
    public void setOilProduct(Product oilProduct) { this.oilProduct = oilProduct; }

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
