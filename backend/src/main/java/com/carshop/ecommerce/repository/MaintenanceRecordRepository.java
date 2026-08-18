package com.carshop.ecommerce.repository;

import com.carshop.ecommerce.entity.MaintenanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface MaintenanceRecordRepository extends JpaRepository<MaintenanceRecord, Long> {
    List<MaintenanceRecord> findByVehicleIdOrderByCreatedAtDesc(Long vehicleId);
    List<MaintenanceRecord> findByVehicleCustomerIdOrderByCreatedAtDesc(Long customerId);

    @Query("SELECT m FROM MaintenanceRecord m WHERE m.nextDate IS NOT NULL AND m.nextDate <= :targetDate")
    List<MaintenanceRecord> findUpcomingMaintenanceRecords(@Param("targetDate") LocalDate targetDate);
}
