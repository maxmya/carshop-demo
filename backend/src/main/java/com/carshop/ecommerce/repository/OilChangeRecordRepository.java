package com.carshop.ecommerce.repository;

import com.carshop.ecommerce.entity.OilChangeRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface OilChangeRecordRepository extends JpaRepository<OilChangeRecord, Long> {
    List<OilChangeRecord> findByVehicleIdOrderByChangeDateDesc(Long vehicleId);
    List<OilChangeRecord> findByVehicleCustomerIdOrderByChangeDateDesc(Long customerId);

    @Query("SELECT o FROM OilChangeRecord o WHERE o.nextDate IS NOT NULL AND o.nextDate <= :targetDate")
    List<OilChangeRecord> findUpcomingOilChanges(@Param("targetDate") LocalDate targetDate);
}
