package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.*;
import com.carshop.ecommerce.service.AdminService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminControllerTest {

    @Mock
    private AdminService adminService;

    @InjectMocks
    private AdminController adminController;

    private CustomerSummaryDto customerSummary;
    private CustomerOverviewDto customerOverview;
    private AdminVehicleSummaryDto vehicleSummary;

    @BeforeEach
    void setUp() {
        customerSummary = new CustomerSummaryDto(
            1L, "ahmed", "ahmed@example.com", "Ahmed Ali", "01012345678",
            LocalDateTime.now(), 2, new BigDecimal("1500.00"), 1, LocalDateTime.now()
        );

        customerOverview = new CustomerOverviewDto(
            customerSummary, List.of(), List.of(), List.of(), List.of()
        );

        VehicleDto vDto = new VehicleDto();
        vDto.setId(10L);
        vDto.setCustomerId(1L);
        vDto.setMake("Toyota");
        vDto.setModel("Corolla");
        vDto.setModelYear(2021);
        vDto.setPlateNumber("أ ب ج 123");
        vDto.setCurrentMileage(45000);

        vehicleSummary = new AdminVehicleSummaryDto(
            vDto, 1L, "Ahmed Ali", "01012345678",
            LocalDate.now().minusMonths(2), LocalDate.now().plusMonths(4), 55000,
            LocalDate.now().minusMonths(3), LocalDate.now().plusMonths(3)
        );
    }

    @Test
    void testGetCustomers() {
        when(adminService.getAllCustomers()).thenReturn(List.of(customerSummary));

        ResponseEntity<ApiResponse<List<CustomerSummaryDto>>> response = adminController.getCustomers();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals(1, response.getBody().getData().size());
        assertEquals("ahmed", response.getBody().getData().get(0).getUsername());
    }

    @Test
    void testGetCustomerOverview() {
        when(adminService.getCustomerOverview(1L)).thenReturn(customerOverview);

        ResponseEntity<ApiResponse<CustomerOverviewDto>> response = adminController.getCustomerOverview(1L);

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals("Ahmed Ali", response.getBody().getData().getCustomer().getFullName());
    }

    @Test
    void testGetVehiclesSummary() {
        when(adminService.getAllVehiclesWithMaintenanceSummary()).thenReturn(List.of(vehicleSummary));

        ResponseEntity<ApiResponse<List<AdminVehicleSummaryDto>>> response = adminController.getVehiclesSummary();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertNotNull(response.getBody());
        assertTrue(response.getBody().isSuccess());
        assertEquals("Toyota", response.getBody().getData().get(0).getVehicle().getMake());
    }
}
