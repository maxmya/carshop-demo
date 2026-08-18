package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.*;
import com.carshop.ecommerce.entity.*;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class MaintenanceServiceTest {

    @Mock
    private MaintenanceServiceTypeRepository serviceTypeRepository;

    @Mock
    private MaintenanceRecordRepository maintenanceRecordRepository;

    @Mock
    private OilChangeRecordRepository oilChangeRecordRepository;

    @Mock
    private VehicleRepository vehicleRepository;

    @Mock
    private ProductRepository productRepository;

    @InjectMocks
    private MaintenanceService maintenanceService;

    private User customer;
    private Vehicle vehicle;
    private MaintenanceServiceType serviceType;

    @BeforeEach
    void setUp() {
        customer = new User("ahmed", "ahmed@test.com", "pass", "Ahmed Ali", Role.ROLE_CUSTOMER);
        customer.setId(20L);

        vehicle = new Vehicle(customer, "Toyota", "Corolla", 2021, 60000, "123-ABC", "Daily Driver");
        vehicle.setId(101L);

        serviceType = new MaintenanceServiceType("Engine Oil Change", "تغيير زيت المحرك", 180, 10000);
        serviceType.setId(1L);
    }

    @Test
    void getActiveServiceTypes_ReturnsList() {
        when(serviceTypeRepository.findByIsActiveTrue()).thenReturn(List.of(serviceType));

        List<MaintenanceServiceTypeDto> list = maintenanceService.getActiveServiceTypes();

        assertEquals(1, list.size());
        assertEquals("Engine Oil Change", list.get(0).getName());
    }

    @Test
    void getAllServiceTypesAdmin_ReturnsList() {
        when(serviceTypeRepository.findAll()).thenReturn(List.of(serviceType));

        List<MaintenanceServiceTypeDto> list = maintenanceService.getAllServiceTypesAdmin();

        assertEquals(1, list.size());
    }

    @Test
    void createServiceType_Success() {
        MaintenanceServiceTypeDto req = new MaintenanceServiceTypeDto(null, "Brakes", "فرامل", 180, 15000, true);

        when(serviceTypeRepository.existsByName("Brakes")).thenReturn(false);
        when(serviceTypeRepository.save(any())).thenReturn(serviceType);

        MaintenanceServiceTypeDto dto = maintenanceService.createServiceType(req);

        assertNotNull(dto);
    }

    @Test
    void createServiceType_Duplicate_ThrowsBadRequest() {
        MaintenanceServiceTypeDto req = new MaintenanceServiceTypeDto(null, "Engine Oil Change", "تغيير زيت", 180, 10000, true);

        when(serviceTypeRepository.existsByName("Engine Oil Change")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> maintenanceService.createServiceType(req));
    }

    @Test
    void updateServiceType_Success() {
        MaintenanceServiceTypeDto req = new MaintenanceServiceTypeDto(null, "Engine Oil Change", "تغيير زيت", 200, 12000, true);

        when(serviceTypeRepository.findById(1L)).thenReturn(Optional.of(serviceType));
        when(serviceTypeRepository.save(any())).thenReturn(serviceType);

        MaintenanceServiceTypeDto dto = maintenanceService.updateServiceType(1L, req);

        assertNotNull(dto);
    }

    @Test
    void createOilChangeRecord_CalculatesNextTargetCorrectly() {
        OilChangeRecordRequest request = new OilChangeRecordRequest();
        request.setVehicleId(101L);
        request.setOilBrand("Mobil 1");
        request.setOilViscosity("5W-30");
        request.setChangeDate(LocalDate.of(2026, 8, 1));
        request.setMileageAtChange(65000);

        when(vehicleRepository.findByIdAndCustomerId(101L, 20L)).thenReturn(Optional.of(vehicle));
        when(oilChangeRecordRepository.save(any(OilChangeRecord.class))).thenAnswer(i -> {
            OilChangeRecord rec = i.getArgument(0);
            rec.setId(301L);
            return rec;
        });

        OilChangeRecordDto result = maintenanceService.createOilChangeRecord(20L, request);

        assertNotNull(result);
        assertEquals(75000, result.getNextMileage());
        assertEquals(LocalDate.of(2027, 2, 1), result.getNextDate());
        verify(vehicleRepository).save(vehicle);
    }

    @Test
    void createOilChangeRecordAdmin_Success() {
        OilChangeRecordRequest request = new OilChangeRecordRequest();
        request.setVehicleId(101L);
        request.setOilBrand("Mobil 1");
        request.setChangeDate(LocalDate.of(2026, 8, 1));
        request.setMileageAtChange(65000);

        when(vehicleRepository.findById(101L)).thenReturn(Optional.of(vehicle));
        when(oilChangeRecordRepository.save(any(OilChangeRecord.class))).thenAnswer(i -> {
            OilChangeRecord rec = i.getArgument(0);
            rec.setId(301L);
            return rec;
        });

        OilChangeRecordDto result = maintenanceService.createOilChangeRecordAdmin(request);

        assertNotNull(result);
    }

    @Test
    void getCustomerOilChanges_ReturnsList() {
        OilChangeRecord record = new OilChangeRecord();
        record.setId(10L);
        record.setVehicle(vehicle);
        record.setChangeDate(LocalDate.now());
        record.setMileageAtChange(60000);

        when(oilChangeRecordRepository.findByVehicleCustomerIdOrderByChangeDateDesc(20L)).thenReturn(List.of(record));

        List<OilChangeRecordDto> list = maintenanceService.getCustomerOilChanges(20L);

        assertEquals(1, list.size());
    }

    @Test
    void getVehicleOilChanges_ReturnsList() {
        OilChangeRecord record = new OilChangeRecord();
        record.setId(10L);
        record.setVehicle(vehicle);
        record.setChangeDate(LocalDate.now());
        record.setMileageAtChange(60000);

        when(oilChangeRecordRepository.findByVehicleIdOrderByChangeDateDesc(101L)).thenReturn(List.of(record));

        List<OilChangeRecordDto> list = maintenanceService.getVehicleOilChanges(101L);

        assertEquals(1, list.size());
    }

    @Test
    void createMaintenanceRecord_UsesServiceTypeDefaults() {
        MaintenanceRecordRequest request = new MaintenanceRecordRequest();
        request.setVehicleId(101L);
        request.setServiceTypeId(1L);
        request.setLastDate(LocalDate.of(2026, 8, 1));
        request.setLastMileage(60000);

        when(vehicleRepository.findByIdAndCustomerId(101L, 20L)).thenReturn(Optional.of(vehicle));
        when(serviceTypeRepository.findById(1L)).thenReturn(Optional.of(serviceType));
        when(maintenanceRecordRepository.save(any(MaintenanceRecord.class))).thenAnswer(i -> {
            MaintenanceRecord rec = i.getArgument(0);
            rec.setId(401L);
            return rec;
        });

        MaintenanceRecordDto result = maintenanceService.createMaintenanceRecord(20L, request);

        assertNotNull(result);
        assertEquals(70000, result.getNextMileage());
        assertEquals(LocalDate.of(2027, 1, 28), result.getNextDate());
    }

    @Test
    void createMaintenanceRecordAdmin_Success() {
        MaintenanceRecordRequest request = new MaintenanceRecordRequest();
        request.setVehicleId(101L);
        request.setServiceTypeId(1L);
        request.setLastDate(LocalDate.of(2026, 8, 1));
        request.setLastMileage(60000);

        when(vehicleRepository.findById(101L)).thenReturn(Optional.of(vehicle));
        when(serviceTypeRepository.findById(1L)).thenReturn(Optional.of(serviceType));
        when(maintenanceRecordRepository.save(any(MaintenanceRecord.class))).thenAnswer(i -> {
            MaintenanceRecord rec = i.getArgument(0);
            rec.setId(401L);
            return rec;
        });

        MaintenanceRecordDto result = maintenanceService.createMaintenanceRecordAdmin(request);

        assertNotNull(result);
    }

    @Test
    void getCustomerMaintenanceRecords_ReturnsList() {
        MaintenanceRecord record = new MaintenanceRecord();
        record.setId(15L);
        record.setVehicle(vehicle);
        record.setServiceType(serviceType);
        record.setLastDate(LocalDate.now());

        when(maintenanceRecordRepository.findByVehicleCustomerIdOrderByCreatedAtDesc(20L)).thenReturn(List.of(record));

        List<MaintenanceRecordDto> list = maintenanceService.getCustomerMaintenanceRecords(20L);

        assertEquals(1, list.size());
    }

    @Test
    void getVehicleMaintenanceRecords_ReturnsList() {
        MaintenanceRecord record = new MaintenanceRecord();
        record.setId(15L);
        record.setVehicle(vehicle);
        record.setServiceType(serviceType);
        record.setLastDate(LocalDate.now());

        when(maintenanceRecordRepository.findByVehicleIdOrderByCreatedAtDesc(101L)).thenReturn(List.of(record));

        List<MaintenanceRecordDto> list = maintenanceService.getVehicleMaintenanceRecords(101L);

        assertEquals(1, list.size());
    }
}
