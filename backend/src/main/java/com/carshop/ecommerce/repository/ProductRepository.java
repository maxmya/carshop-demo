package com.carshop.ecommerce.repository;

import com.carshop.ecommerce.entity.Product;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    List<Product> findByIsActiveTrue();
    List<Product> findByCategoryIdAndIsActiveTrue(Long categoryId);
    List<Product> findByFeaturedTrueAndIsActiveTrue();
    List<Product> findByIsOilTrueAndIsActiveTrue();
    Optional<Product> findByPartNumber(String partNumber);

    // Vendor-scoped queries (vendor_id NULL = house store)
    List<Product> findByVendorIdOrderByCreatedAtDesc(Long vendorId);
    Optional<Product> findByIdAndVendorId(Long id, Long vendorId);
    List<Product> findByVendorIdAndIsActiveTrue(Long vendorId);
    long countByVendorId(Long vendorId);

    // Inventory: active products at or below a stock threshold, lowest first
    List<Product> findByIsActiveTrueAndStockQuantityLessThanEqualOrderByStockQuantityAsc(Integer threshold);

    @Query("SELECT p FROM Product p WHERE p.isActive = true AND " +
           "(LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.nameAr) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.brand) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.partNumber) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.oemNumber) LIKE LOWER(CONCAT('%', :query, '%')))")
    List<Product> searchActiveProducts(@Param("query") String query);

    @Query("SELECT p FROM Product p WHERE " +
           "LOWER(p.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.nameAr) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.brand) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.partNumber) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Product> searchAllProductsAdmin(@Param("query") String query);
}
