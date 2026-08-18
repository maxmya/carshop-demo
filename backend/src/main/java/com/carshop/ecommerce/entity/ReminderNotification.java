package com.carshop.ecommerce.entity;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "reminder_notifications", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"target_type", "target_id", "due_date"})
})
public class ReminderNotification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "target_type", nullable = false)
    private String targetType; // OIL_CHANGE or MAINTENANCE

    @Column(name = "target_id", nullable = false)
    private Long targetId;

    @Column(name = "vehicle_id", nullable = false)
    private Long vehicleId;

    @Column(name = "customer_id", nullable = false)
    private Long customerId;

    @Column(name = "due_date")
    private LocalDate dueDate;

    @Column(name = "due_mileage")
    private Integer dueMileage;

    @Column(name = "sent_at", nullable = false)
    private LocalDateTime sentAt = LocalDateTime.now();

    @Column(nullable = false)
    private String channel = "IN_APP";

    @Column(nullable = false)
    private String status = "SENT";

    public ReminderNotification() {}

    public ReminderNotification(String targetType, Long targetId, Long vehicleId, Long customerId, LocalDate dueDate, Integer dueMileage) {
        this.targetType = targetType;
        this.targetId = targetId;
        this.vehicleId = vehicleId;
        this.customerId = customerId;
        this.dueDate = dueDate;
        this.dueMileage = dueMileage;
        this.sentAt = LocalDateTime.now();
        this.channel = "IN_APP";
        this.status = "SENT";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTargetType() { return targetType; }
    public void setTargetType(String targetType) { this.targetType = targetType; }

    public Long getTargetId() { return targetId; }
    public void setTargetId(Long targetId) { this.targetId = targetId; }

    public Long getVehicleId() { return vehicleId; }
    public void setVehicleId(Long vehicleId) { this.vehicleId = vehicleId; }

    public Long getCustomerId() { return customerId; }
    public void setCustomerId(Long customerId) { this.customerId = customerId; }

    public LocalDate getDueDate() { return dueDate; }
    public void setDueDate(LocalDate dueDate) { this.dueDate = dueDate; }

    public Integer getDueMileage() { return dueMileage; }
    public void setDueMileage(Integer dueMileage) { this.dueMileage = dueMileage; }

    public LocalDateTime getSentAt() { return sentAt; }
    public void setSentAt(LocalDateTime sentAt) { this.sentAt = sentAt; }

    public String getChannel() { return channel; }
    public void setChannel(String channel) { this.channel = channel; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
}
