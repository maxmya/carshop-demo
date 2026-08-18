package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.VehicleDto;
import com.carshop.ecommerce.dto.VehicleRequest;
import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.entity.Vehicle;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.repository.VehicleRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class VehicleServiceTest {

    @Mock
    private VehicleRepository vehicleRepository;

    @Mock
    private UserRepository userRepository;

    @InjectMocks
    private VehicleService vehicleService;

    private User customer;
    private Vehicle vehicle;

    @BeforeEach
    void setUp() {
        customer = new User("ahmed", "ahmed@test.com", "pass", "Ahmed Ali", Role.ROLE_CUSTOMER);
        customer.setId(20L);

        vehicle = new Vehicle(customer, "Toyota", "Corolla", 2021, 60000, "123-ABC", "Daily Driver");
        vehicle.setId(101L);
    }

    @Test
    void createVehicle_Success() {
        VehicleRequest request = new VehicleRequest();
        request.setMake("Toyota");
        request.setModel("Corolla");
        request.setModelYear(2021);
        request.setCurrentMileage(60000);
        request.setPlateNumber("123-ABC");
        request.setNickname("Daily Driver");

        when(userRepository.findById(20L)).thenReturn(Optional.of(customer));
        when(vehicleRepository.save(any(Vehicle.class))).thenReturn(vehicle);

        VehicleDto result = vehicleService.createVehicle(20L, request);

        assertNotNull(result);
        assertEquals("Toyota", result.getMake());
        assertEquals("Corolla", result.getModel());
        verify(vehicleRepository).save(any(Vehicle.class));
    }

    @Test
    void getCustomerVehicles_IsIsolatedToCustomer() {
        when(vehicleRepository.findByCustomerIdOrderByCreatedAtDesc(20L)).thenReturn(List.of(vehicle));

        List<VehicleDto> list = vehicleService.getCustomerVehicles(20L);

        assertEquals(1, list.size());
        assertEquals(20L, list.get(0).getCustomerId());
    }

    @Test
    void getCustomerVehicleById_Unauthorized_ThrowsNotFound() {
        when(vehicleRepository.findByIdAndCustomerId(999L, 20L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> vehicleService.getCustomerVehicleById(20L, 999L));
    }

    @Test
    void updateVehicle_Success() {
        VehicleRequest request = new VehicleRequest();
        request.setMake("Toyota");
        request.setModel("Corolla Hybrid");
        request.setCurrentMileage(65000);

        when(vehicleRepository.findByIdAndCustomerId(101L, 20L)).thenReturn(Optional.of(vehicle));
        when(vehicleRepository.save(any(Vehicle.class))).thenReturn(vehicle);

        VehicleDto updated = vehicleService.updateVehicle(20L, 101L, request);

        assertNotNull(updated);
        assertEquals("Corolla Hybrid", vehicle.getModel());
        verify(vehicleRepository).save(vehicle);
    }

    @Test
    void deleteVehicle_Success() {
        when(vehicleRepository.findByIdAndCustomerId(101L, 20L)).thenReturn(Optional.of(vehicle));

        vehicleService.deleteVehicle(20L, 101L);

        verify(vehicleRepository).delete(vehicle);
    }

    @Test
    void getAllVehiclesAdmin_ReturnsAll() {
        when(vehicleRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(vehicle));

        List<VehicleDto> list = vehicleService.getAllVehiclesAdmin();

        assertEquals(1, list.size());
    }
}
