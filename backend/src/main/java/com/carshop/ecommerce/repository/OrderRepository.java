package com.carshop.ecommerce.repository;

import com.carshop.ecommerce.entity.Order;
import com.carshop.ecommerce.entity.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    List<Order> findByCustomerIdOrderByCreatedAtDesc(Long customerId);
    List<Order> findAllByOrderByCreatedAtDesc();
    Optional<Order> findByIdAndCustomerId(Long id, Long customerId);
    Optional<Order> findByOrderNumber(String orderNumber);
    long countByStatus(OrderStatus status);

    /** Distinct orders containing at least one item fulfilled by the given vendor, newest first. */
    @Query("SELECT DISTINCT o FROM Order o JOIN o.items i WHERE i.vendor.id = :vendorId ORDER BY o.createdAt DESC")
    List<Order> findOrdersContainingVendorItems(@Param("vendorId") Long vendorId);

    /** A single order, only if it contains at least one item of the given vendor. */
    @Query("SELECT DISTINCT o FROM Order o JOIN o.items i WHERE o.id = :orderId AND i.vendor.id = :vendorId")
    Optional<Order> findByIdContainingVendorItems(@Param("orderId") Long orderId, @Param("vendorId") Long vendorId);
}
