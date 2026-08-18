package com.carshop.ecommerce.repository;

import com.carshop.ecommerce.entity.MaintenanceServiceType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MaintenanceServiceTypeRepository extends JpaRepository<MaintenanceServiceType, Long> {
    List<MaintenanceServiceType> findByIsActiveTrue();
    Boolean existsByName(String name);
    Optional<MaintenanceServiceType> findByName(String name);
}
