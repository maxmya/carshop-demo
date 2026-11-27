package com.carshop.ecommerce.repository;

import com.carshop.ecommerce.entity.Vendor;
import com.carshop.ecommerce.entity.VendorStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface VendorRepository extends JpaRepository<Vendor, Long> {
    Optional<Vendor> findByUserId(Long userId);
    Optional<Vendor> findByUserUsername(String username);
    Optional<Vendor> findBySlug(String slug);
    boolean existsBySlug(String slug);
    List<Vendor> findByStatus(VendorStatus status);
    List<Vendor> findAllByOrderByCreatedAtDesc();
}
