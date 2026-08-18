package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.VehicleDto;
import com.carshop.ecommerce.dto.VehicleRequest;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.entity.Vehicle;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.repository.VehicleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class VehicleService {

    private final VehicleRepository vehicleRepository;
    private final UserRepository userRepository;

    public VehicleService(VehicleRepository vehicleRepository, UserRepository userRepository) {
        this.vehicleRepository = vehicleRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<VehicleDto> getCustomerVehicles(Long customerId) {
        return vehicleRepository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public VehicleDto getCustomerVehicleById(Long customerId, Long vehicleId) {
        Vehicle vehicle = vehicleRepository.findByIdAndCustomerId(vehicleId, customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found or unauthorized for ID: " + vehicleId));
        return mapToDto(vehicle);
    }

    @Transactional
    public VehicleDto createVehicle(Long customerId, VehicleRequest request) {
        User customer = userRepository.findById(customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        Vehicle vehicle = new Vehicle(
            customer,
            request.getMake().trim(),
            request.getModel().trim(),
            request.getModelYear(),
            request.getCurrentMileage() != null ? request.getCurrentMileage() : 0,
            request.getPlateNumber(),
            request.getNickname()
        );

        return mapToDto(vehicleRepository.save(vehicle));
    }

    @Transactional
    public VehicleDto updateVehicle(Long customerId, Long vehicleId, VehicleRequest request) {
        Vehicle vehicle = vehicleRepository.findByIdAndCustomerId(vehicleId, customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found or unauthorized for ID: " + vehicleId));

        vehicle.setMake(request.getMake().trim());
        vehicle.setModel(request.getModel().trim());
        vehicle.setModelYear(request.getModelYear());
        vehicle.setCurrentMileage(request.getCurrentMileage());
        vehicle.setPlateNumber(request.getPlateNumber());
        vehicle.setNickname(request.getNickname());

        return mapToDto(vehicleRepository.save(vehicle));
    }

    @Transactional
    public void deleteVehicle(Long customerId, Long vehicleId) {
        Vehicle vehicle = vehicleRepository.findByIdAndCustomerId(vehicleId, customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Vehicle not found or unauthorized for ID: " + vehicleId));
        vehicleRepository.delete(vehicle);
    }

    @Transactional(readOnly = true)
    public List<VehicleDto> getAllVehiclesAdmin() {
        return vehicleRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    public VehicleDto mapToDto(Vehicle vehicle) {
        VehicleDto dto = new VehicleDto();
        dto.setId(vehicle.getId());
        dto.setCustomerId(vehicle.getCustomer().getId());
        dto.setCustomerName(vehicle.getCustomer().getFullName() != null ? vehicle.getCustomer().getFullName() : vehicle.getCustomer().getUsername());
        dto.setMake(vehicle.getMake());
        dto.setModel(vehicle.getModel());
        dto.setModelYear(vehicle.getModelYear());
        dto.setCurrentMileage(vehicle.getCurrentMileage());
        dto.setPlateNumber(vehicle.getPlateNumber());
        dto.setNickname(vehicle.getNickname());
        dto.setCreatedAt(vehicle.getCreatedAt());
        return dto;
    }
}
