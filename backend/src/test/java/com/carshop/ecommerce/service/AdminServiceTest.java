package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.*;
import com.carshop.ecommerce.entity.*;
import com.carshop.ecommerce.repository.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private OrderRepository orderRepository;
    @Mock
    private VehicleRepository vehicleRepository;
    @Mock
    private MaintenanceRecordRepository maintenanceRecordRepository;
    @Mock
    private OilChangeRecordRepository oilChangeRecordRepository;
    @Mock
    private VehicleService vehicleService;
    @Mock
    private MaintenanceService maintenanceService;
    @Mock
    private OrderService orderService;

    @InjectMocks
    private AdminService adminService;

    private User customer;
    private Vehicle vehicle;
    private Order order;

    @BeforeEach
    void setUp() {
        customer = new User("customer1", "cust@example.com", "hash", "Customer One", Role.ROLE_CUSTOMER);
        customer.setId(1L);
        customer.setPhone("01012345678");

        vehicle = new Vehicle(customer, "Toyota", "Corolla", 2020, 50000, "123-ABC", "My Car");
        vehicle.setId(10L);

        order = new Order();
        order.setId(100L);
        order.setOrderNumber("ORD-101");
        order.setCustomer(customer);
        order.setTotalAmount(new BigDecimal("1200.00"));
        order.setStatus(OrderStatus.CONFIRMED);
        order.setCustomerName("Customer One");
        order.setCustomerPhone("01012345678");
        order.setDeliveryAddress("Cairo");
    }

    @Test
    void testGetAllCustomers() {
        when(userRepository.findByRole(Role.ROLE_CUSTOMER)).thenReturn(List.of(customer));
        when(orderRepository.findByCustomerIdOrderByCreatedAtDesc(1L)).thenReturn(List.of(order));
        when(vehicleRepository.findByCustomerIdOrderByCreatedAtDesc(1L)).thenReturn(List.of(vehicle));

        List<CustomerSummaryDto> result = adminService.getAllCustomers();

        assertEquals(1, result.size());
        assertEquals("Customer One", result.get(0).getFullName());
        assertEquals(1, result.get(0).getOrdersCount());
        assertEquals(1, result.get(0).getVehiclesCount());
        assertEquals(new BigDecimal("1200.00"), result.get(0).getTotalSpent());
    }

    @Test
    void testGetCustomerOverview() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(customer));
        when(orderService.getCustomerOrders(1L)).thenReturn(List.of());
        when(vehicleService.getCustomerVehicles(1L)).thenReturn(List.of());
        when(maintenanceService.getCustomerMaintenanceRecords(1L)).thenReturn(List.of());
        when(maintenanceService.getCustomerOilChanges(1L)).thenReturn(List.of());

        CustomerOverviewDto result = adminService.getCustomerOverview(1L);

        assertNotNull(result);
        assertEquals("Customer One", result.getCustomer().getFullName());
    }

    @Test
    void testGetAllVehiclesWithMaintenanceSummary() {
        when(vehicleRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(vehicle));
        when(oilChangeRecordRepository.findByVehicleIdOrderByChangeDateDesc(10L)).thenReturn(List.of());
        when(maintenanceRecordRepository.findByVehicleIdOrderByCreatedAtDesc(10L)).thenReturn(List.of());

        List<AdminVehicleSummaryDto> result = adminService.getAllVehiclesWithMaintenanceSummary();

        assertEquals(1, result.size());
        assertEquals("Toyota", result.get(0).getVehicle().getMake());
        assertEquals("Customer One", result.get(0).getCustomerName());
    }
}
