package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.MaintenanceRecordDto;
import com.carshop.ecommerce.dto.MaintenanceRecordRequest;
import com.carshop.ecommerce.dto.MaintenanceServiceTypeDto;
import com.carshop.ecommerce.dto.OilChangeRecordDto;
import com.carshop.ecommerce.dto.OilChangeRecordRequest;
import com.carshop.ecommerce.entity.*;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class MaintenanceService {

    private final MaintenanceServiceTypeRepository serviceTypeRepository;
    private final MaintenanceRecordRepository maintenanceRecordRepository;
    private final OilChangeRecordRepository oilChangeRecordRepository;
    private final VehicleRepository vehicleRepository;
    private final ProductRepository productRepository;

    public MaintenanceService(MaintenanceServiceTypeRepository serviceTypeRepository,
                              MaintenanceRecordRepository maintenanceRecordRepository,
                              OilChangeRecordRepository oilChangeRecordRepository,
                              VehicleRepository vehicleRepository,
                              ProductRepository productRepository) {
        this.serviceTypeRepository = serviceTypeRepository;
        this.maintenanceRecordRepository = maintenanceRecordRepository;
        this.oilChangeRecordRepository = oilChangeRecordRepository;
        this.vehicleRepository = vehicleRepository;
        this.productRepository = productRepository;
    }

    // --- Service Types ---
    @Transactional(readOnly = true)
    public List<MaintenanceServiceTypeDto> getActiveServiceTypes() {
        return serviceTypeRepository.findByIsActiveTrue().stream()
            .map(this::mapServiceTypeToDto)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MaintenanceServiceTypeDto> getAllServiceTypesAdmin() {
        return serviceTypeRepository.findAll().stream()
            .map(this::mapServiceTypeToDto)
            .collect(Collectors.toList());
    }

    @Transactional
    public MaintenanceServiceTypeDto createServiceType(MaintenanceServiceTypeDto dto) {
        if (dto.getName() == null || dto.getName().trim().isEmpty()) {
            throw new BadRequestException("Service name is required");
        }
        if (serviceTypeRepository.existsByName(dto.getName().trim())) {
            throw new BadRequestException("Service type already exists with name: " + dto.getName());
        }

        MaintenanceServiceType entity = new MaintenanceServiceType(
            dto.getName().trim(),
            dto.getNameAr() != null ? dto.getNameAr().trim() : dto.getName().trim(),
            dto.getDefaultIntervalDays() != null ? dto.getDefaultIntervalDays() : 180,
            dto.getDefaultIntervalKm() != null ? dto.getDefaultIntervalKm() : 10000
        );
        entity.setIsActive(dto.getIsActive() != null ? dto.getIsActive() : true);
        return mapServiceTypeToDto(serviceTypeRepository.save(entity));
    }

    @Transactional
    public MaintenanceServiceTypeDto updateServiceType(Long id, MaintenanceServiceTypeDto dto) {
        MaintenanceServiceType entity = serviceTypeRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Service type not found with ID: " + id));

        if (dto.getName() != null) entity.setName(dto.getName().trim());
        if (dto.getNameAr() != null) entity.setNameAr(dto.getNameAr().trim());
        if (dto.getDefaultIntervalDays() != null) entity.setDefaultIntervalDays(dto.getDefaultIntervalDays());
        if (dto.getDefaultIntervalKm() != null) entity.setDefaultIntervalKm(dto.getDefaultIntervalKm());
        if (dto.getIsActive() != null) entity.setIsActive(dto.getIsActive());

        return mapServiceTypeToDto(serviceTypeRepository.save(entity));
    }

    // --- Oil Change Records ---
    @Transactional
    public OilChangeRecordDto createOilChangeRecord(Long customerId, OilChangeRecordRequest request) {
        Vehicle vehicle = vehicleRepository.findByIdAndCustomerId(request.getVehicleId(), customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found or unauthorized for ID: " + request.getVehicleId()));

        return saveOilChange(vehicle, request);
    }

    @Transactional
    public OilChangeRecordDto createOilChangeRecordAdmin(OilChangeRecordRequest request) {
        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
            .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with ID: " + request.getVehicleId()));

        return saveOilChange(vehicle, request);
    }

    private OilChangeRecordDto saveOilChange(Vehicle vehicle, OilChangeRecordRequest request) {
        Product oilProduct = null;
        if (request.getOilProductId() != null) {
            oilProduct = productRepository.findById(request.getOilProductId()).orElse(null);
        }

        // Update vehicle current mileage if higher
        if (request.getMileageAtChange() != null && (vehicle.getCurrentMileage() == null || request.getMileageAtChange() > vehicle.getCurrentMileage())) {
            vehicle.setCurrentMileage(request.getMileageAtChange());
            vehicleRepository.save(vehicle);
        }

        OilChangeRecord record = new OilChangeRecord();
        record.setVehicle(vehicle);
        record.setOilProduct(oilProduct);
        record.setOilBrand(request.getOilBrand() != null ? request.getOilBrand() : (oilProduct != null ? oilProduct.getBrand() : null));
        record.setOilViscosity(request.getOilViscosity() != null ? request.getOilViscosity() : (oilProduct != null ? oilProduct.getOilViscosity() : null));
        record.setChangeDate(request.getChangeDate() != null ? request.getChangeDate() : LocalDate.now());
        record.setMileageAtChange(request.getMileageAtChange() != null ? request.getMileageAtChange() : 0);

        // Calculate next target if not supplied
        LocalDate nextDate = request.getNextDate();
        if (nextDate == null && record.getChangeDate() != null) {
            nextDate = record.getChangeDate().plusMonths(6);
        }
        record.setNextDate(nextDate);

        Integer nextMileage = request.getNextMileage();
        if (nextMileage == null && record.getMileageAtChange() != null) {
            nextMileage = record.getMileageAtChange() + 10000;
        }
        record.setNextMileage(nextMileage);
        record.setNotes(request.getNotes());

        return mapOilChangeToDto(oilChangeRecordRepository.save(record));
    }

    @Transactional(readOnly = true)
    public List<OilChangeRecordDto> getCustomerOilChanges(Long customerId) {
        return oilChangeRecordRepository.findByVehicleCustomerIdOrderByChangeDateDesc(customerId).stream()
            .map(this::mapOilChangeToDto)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<OilChangeRecordDto> getVehicleOilChanges(Long vehicleId) {
        return oilChangeRecordRepository.findByVehicleIdOrderByChangeDateDesc(vehicleId).stream()
            .map(this::mapOilChangeToDto)
            .collect(Collectors.toList());
    }

    // --- Maintenance Records ---
    @Transactional
    public MaintenanceRecordDto createMaintenanceRecord(Long customerId, MaintenanceRecordRequest request) {
        Vehicle vehicle = vehicleRepository.findByIdAndCustomerId(request.getVehicleId(), customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found or unauthorized for ID: " + request.getVehicleId()));

        return saveMaintenanceRecord(vehicle, request);
    }

    @Transactional
    public MaintenanceRecordDto createMaintenanceRecordAdmin(MaintenanceRecordRequest request) {
        Vehicle vehicle = vehicleRepository.findById(request.getVehicleId())
            .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found with ID: " + request.getVehicleId()));

        return saveMaintenanceRecord(vehicle, request);
    }

    private MaintenanceRecordDto saveMaintenanceRecord(Vehicle vehicle, MaintenanceRecordRequest request) {
        MaintenanceServiceType serviceType = serviceTypeRepository.findById(request.getServiceTypeId())
            .orElseThrow(() -> new ResourceNotFoundException("Service type not found with ID: " + request.getServiceTypeId()));

        if (request.getLastMileage() != null && (vehicle.getCurrentMileage() == null || request.getLastMileage() > vehicle.getCurrentMileage())) {
            vehicle.setCurrentMileage(request.getLastMileage());
            vehicleRepository.save(vehicle);
        }

        MaintenanceRecord record = new MaintenanceRecord();
        record.setVehicle(vehicle);
        record.setServiceType(serviceType);
        record.setLastDate(request.getLastDate() != null ? request.getLastDate() : LocalDate.now());
        record.setLastMileage(request.getLastMileage() != null ? request.getLastMileage() : 0);

        LocalDate nextDate = request.getNextDate();
        if (nextDate == null && record.getLastDate() != null && serviceType.getDefaultIntervalDays() != null) {
            nextDate = record.getLastDate().plusDays(serviceType.getDefaultIntervalDays());
        }
        record.setNextDate(nextDate);

        Integer nextMileage = request.getNextMileage();
        if (nextMileage == null && record.getLastMileage() != null && serviceType.getDefaultIntervalKm() != null) {
            nextMileage = record.getLastMileage() + serviceType.getDefaultIntervalKm();
        }
        record.setNextMileage(nextMileage);
        record.setNotes(request.getNotes());

        return mapMaintenanceRecordToDto(maintenanceRecordRepository.save(record));
    }

    @Transactional(readOnly = true)
    public List<MaintenanceRecordDto> getCustomerMaintenanceRecords(Long customerId) {
        return maintenanceRecordRepository.findByVehicleCustomerIdOrderByCreatedAtDesc(customerId).stream()
            .map(this::mapMaintenanceRecordToDto)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MaintenanceRecordDto> getVehicleMaintenanceRecords(Long vehicleId) {
        return maintenanceRecordRepository.findByVehicleIdOrderByCreatedAtDesc(vehicleId).stream()
            .map(this::mapMaintenanceRecordToDto)
            .collect(Collectors.toList());
    }

    // --- Mappers ---
    public MaintenanceServiceTypeDto mapServiceTypeToDto(MaintenanceServiceType st) {
        return new MaintenanceServiceTypeDto(
            st.getId(),
            st.getName(),
            st.getNameAr(),
            st.getDefaultIntervalDays(),
            st.getDefaultIntervalKm(),
            st.getIsActive()
        );
    }

    public OilChangeRecordDto mapOilChangeToDto(OilChangeRecord o) {
        OilChangeRecordDto dto = new OilChangeRecordDto();
        dto.setId(o.getId());
        dto.setVehicleId(o.getVehicle().getId());
        dto.setVehicleLabel(o.getVehicle().getMake() + " " + o.getVehicle().getModel() + (o.getVehicle().getPlateNumber() != null ? " (" + o.getVehicle().getPlateNumber() + ")" : ""));
        dto.setOilProductId(o.getOilProduct() != null ? o.getOilProduct().getId() : null);
        dto.setOilProductName(o.getOilProduct() != null ? o.getOilProduct().getName() : null);
        dto.setOilBrand(o.getOilBrand());
        dto.setOilViscosity(o.getOilViscosity());
        dto.setChangeDate(o.getChangeDate());
        dto.setMileageAtChange(o.getMileageAtChange());
        dto.setNextDate(o.getNextDate());
        dto.setNextMileage(o.getNextMileage());
        dto.setNotes(o.getNotes());
        dto.setCreatedAt(o.getCreatedAt());
        return dto;
    }

    public MaintenanceRecordDto mapMaintenanceRecordToDto(MaintenanceRecord m) {
        MaintenanceRecordDto dto = new MaintenanceRecordDto();
        dto.setId(m.getId());
        dto.setVehicleId(m.getVehicle().getId());
        dto.setVehicleLabel(m.getVehicle().getMake() + " " + m.getVehicle().getModel() + (m.getVehicle().getPlateNumber() != null ? " (" + m.getVehicle().getPlateNumber() + ")" : ""));
        dto.setServiceTypeId(m.getServiceType().getId());
        dto.setServiceTypeName(m.getServiceType().getName());
        dto.setServiceTypeNameAr(m.getServiceType().getNameAr());
        dto.setLastDate(m.getLastDate());
        dto.setLastMileage(m.getLastMileage());
        dto.setNextDate(m.getNextDate());
        dto.setNextMileage(m.getNextMileage());
        dto.setNotes(m.getNotes());
        dto.setCreatedAt(m.getCreatedAt());
        return dto;
    }
}
