package com.carshop.ecommerce.service;

import com.carshop.ecommerce.entity.*;
import com.carshop.ecommerce.repository.MaintenanceRecordRepository;
import com.carshop.ecommerce.repository.OilChangeRecordRepository;
import com.carshop.ecommerce.repository.ReminderNotificationRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDate;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ReminderServiceTest {

    @Mock
    private MaintenanceRecordRepository maintenanceRecordRepository;

    @Mock
    private OilChangeRecordRepository oilChangeRecordRepository;

    @Mock
    private ReminderNotificationRepository reminderRepository;

    @InjectMocks
    private ReminderService reminderService;

    private User customer;
    private Vehicle vehicle;
    private OilChangeRecord oilRecord;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(reminderService, "daysBefore", 30);

        customer = new User("ahmed", "ahmed@test.com", "pass", "Ahmed Ali", Role.ROLE_CUSTOMER);
        customer.setId(20L);

        vehicle = new Vehicle(customer, "Toyota", "Corolla", 2021, 60000, "123-ABC", "Daily");
        vehicle.setId(101L);

        oilRecord = new OilChangeRecord();
        oilRecord.setId(301L);
        oilRecord.setVehicle(vehicle);
        oilRecord.setChangeDate(LocalDate.now().minusMonths(5));
        oilRecord.setNextDate(LocalDate.now().plusDays(10)); // Due in 10 days
    }

    @Test
    void checkAndGenerateReminders_CreatesNotification_WhenNotAlreadySent() {
        when(oilChangeRecordRepository.findUpcomingOilChanges(any(LocalDate.class)))
            .thenReturn(List.of(oilRecord));
        when(maintenanceRecordRepository.findUpcomingMaintenanceRecords(any(LocalDate.class)))
            .thenReturn(List.of());
        when(reminderRepository.existsByTargetTypeAndTargetIdAndDueDate(eq("OIL_CHANGE"), eq(301L), eq(oilRecord.getNextDate())))
            .thenReturn(false);

        int count = reminderService.checkAndGenerateReminders();

        assertEquals(1, count);
        verify(reminderRepository).save(any(ReminderNotification.class));
    }

    @Test
    void checkAndGenerateReminders_PreventsDuplicateNotification() {
        when(oilChangeRecordRepository.findUpcomingOilChanges(any(LocalDate.class)))
            .thenReturn(List.of(oilRecord));
        when(maintenanceRecordRepository.findUpcomingMaintenanceRecords(any(LocalDate.class)))
            .thenReturn(List.of());
        when(reminderRepository.existsByTargetTypeAndTargetIdAndDueDate(eq("OIL_CHANGE"), eq(301L), eq(oilRecord.getNextDate())))
            .thenReturn(true); // Already notified!

        int count = reminderService.checkAndGenerateReminders();

        assertEquals(0, count);
        verify(reminderRepository, never()).save(any(ReminderNotification.class));
    }
}
