package com.carshop.ecommerce.repository;

import com.carshop.ecommerce.entity.ReminderNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ReminderNotificationRepository extends JpaRepository<ReminderNotification, Long> {
    Boolean existsByTargetTypeAndTargetIdAndDueDate(String targetType, Long targetId, LocalDate dueDate);
    List<ReminderNotification> findByCustomerIdOrderBySentAtDesc(Long customerId);
}
