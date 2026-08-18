package com.carshop.ecommerce.repository;

import com.carshop.ecommerce.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    List<Vehicle> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    Optional<Vehicle> findByIdAndCustomerId(Long id, Long customerId);
    List<Vehicle> findAllByOrderByCreatedAtDesc();
}
