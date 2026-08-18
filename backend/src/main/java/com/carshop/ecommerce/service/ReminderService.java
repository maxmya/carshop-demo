package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.ReminderDto;
import com.carshop.ecommerce.entity.MaintenanceRecord;
import com.carshop.ecommerce.entity.OilChangeRecord;
import com.carshop.ecommerce.entity.ReminderNotification;
import com.carshop.ecommerce.repository.MaintenanceRecordRepository;
import com.carshop.ecommerce.repository.OilChangeRecordRepository;
import com.carshop.ecommerce.repository.ReminderNotificationRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class ReminderService {

    private static final Logger logger = LoggerFactory.getLogger(ReminderService.class);

    private final MaintenanceRecordRepository maintenanceRecordRepository;
    private final OilChangeRecordRepository oilChangeRecordRepository;
    private final ReminderNotificationRepository reminderRepository;

    @Value("${app.reminder.days-before:30}")
    private int daysBefore;

    public ReminderService(MaintenanceRecordRepository maintenanceRecordRepository,
                           OilChangeRecordRepository oilChangeRecordRepository,
                           ReminderNotificationRepository reminderRepository) {
        this.maintenanceRecordRepository = maintenanceRecordRepository;
        this.oilChangeRecordRepository = oilChangeRecordRepository;
        this.reminderRepository = reminderRepository;
    }

    // Runs once a day at 08:00 AM
    @Scheduled(cron = "0 0 8 * * *")
    @Transactional
    public int checkAndGenerateReminders() {
        LocalDate targetDate = LocalDate.now().plusDays(daysBefore);
        int remindersCreated = 0;

        // 1. Check Oil Changes
        List<OilChangeRecord> upcomingOils = oilChangeRecordRepository.findUpcomingOilChanges(targetDate);
        for (OilChangeRecord record : upcomingOils) {
            if (record.getNextDate() != null) {
                boolean alreadySent = reminderRepository.existsByTargetTypeAndTargetIdAndDueDate(
                    "OIL_CHANGE", record.getId(), record.getNextDate()
                );
                if (!alreadySent) {
                    ReminderNotification notification = new ReminderNotification(
                        "OIL_CHANGE",
                        record.getId(),
                        record.getVehicle().getId(),
                        record.getVehicle().getCustomer().getId(),
                        record.getNextDate(),
                        record.getNextMileage()
                    );
                    reminderRepository.save(notification);
                    remindersCreated++;
                    logger.info("Generated oil change reminder for vehicle ID {}", record.getVehicle().getId());
                }
            }
        }

        // 2. Check Maintenance Records
        List<MaintenanceRecord> upcomingMaint = maintenanceRecordRepository.findUpcomingMaintenanceRecords(targetDate);
        for (MaintenanceRecord record : upcomingMaint) {
            if (record.getNextDate() != null) {
                boolean alreadySent = reminderRepository.existsByTargetTypeAndTargetIdAndDueDate(
                    "MAINTENANCE", record.getId(), record.getNextDate()
                );
                if (!alreadySent) {
                    ReminderNotification notification = new ReminderNotification(
                        "MAINTENANCE",
                        record.getId(),
                        record.getVehicle().getId(),
                        record.getVehicle().getCustomer().getId(),
                        record.getNextDate(),
                        record.getNextMileage()
                    );
                    reminderRepository.save(notification);
                    remindersCreated++;
                    logger.info("Generated maintenance reminder for vehicle ID {}", record.getVehicle().getId());
                }
            }
        }

        logger.info("Daily reminder sweep completed. Total notifications created: {}", remindersCreated);
        return remindersCreated;
    }

    @Transactional(readOnly = true)
    public List<ReminderDto> getCustomerReminders(Long customerId) {
        return reminderRepository.findByCustomerIdOrderBySentAtDesc(customerId).stream()
            .map(n -> {
                ReminderDto dto = new ReminderDto();
                dto.setId(n.getId());
                dto.setTargetType(n.getTargetType());
                dto.setTargetId(n.getTargetId());
                dto.setVehicleId(n.getVehicleId());
                dto.setServiceTitle("OIL_CHANGE".equals(n.getTargetType()) ? "تغيير زيت المحرك" : "صيانة دورية للمركبة");
                dto.setDueDate(n.getDueDate());
                dto.setDueMileage(n.getDueMileage());
                dto.setSentAt(n.getSentAt());
                dto.setStatus(n.getStatus());
                return dto;
            })
            .collect(Collectors.toList());
    }
}
