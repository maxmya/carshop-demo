package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.*;
import com.carshop.ecommerce.entity.*;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final VehicleRepository vehicleRepository;
    private final MaintenanceRecordRepository maintenanceRecordRepository;
    private final OilChangeRecordRepository oilChangeRecordRepository;
    private final VehicleService vehicleService;
    private final MaintenanceService maintenanceService;
    private final OrderService orderService;

    public AdminService(UserRepository userRepository,
                        OrderRepository orderRepository,
                        VehicleRepository vehicleRepository,
                        MaintenanceRecordRepository maintenanceRecordRepository,
                        OilChangeRecordRepository oilChangeRecordRepository,
                        VehicleService vehicleService,
                        MaintenanceService maintenanceService,
                        OrderService orderService) {
        this.userRepository = userRepository;
        this.orderRepository = orderRepository;
        this.vehicleRepository = vehicleRepository;
        this.maintenanceRecordRepository = maintenanceRecordRepository;
        this.oilChangeRecordRepository = oilChangeRecordRepository;
        this.vehicleService = vehicleService;
        this.maintenanceService = maintenanceService;
        this.orderService = orderService;
    }

    @Transactional(readOnly = true)
    public List<CustomerSummaryDto> getAllCustomers() {
        List<User> customers = userRepository.findByRole(Role.ROLE_CUSTOMER);
        return customers.stream().map(c -> {
            List<Order> orders = orderRepository.findByCustomerIdOrderByCreatedAtDesc(c.getId());
            List<Vehicle> vehicles = vehicleRepository.findByCustomerIdOrderByCreatedAtDesc(c.getId());

            BigDecimal totalSpent = orders.stream()
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

            LocalDateTime lastOrderDate = orders.isEmpty() ? null : orders.get(0).getCreatedAt();

            return new CustomerSummaryDto(
                c.getId(),
                c.getUsername(),
                c.getEmail(),
                c.getFullName(),
                c.getPhone(),
                c.getCreatedAt(),
                orders.size(),
                totalSpent,
                vehicles.size(),
                lastOrderDate
            );
        }).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public CustomerOverviewDto getCustomerOverview(Long customerId) {
        User customer = userRepository.findById(customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        List<OrderDto> orders = orderService.getCustomerOrders(customerId);
        List<VehicleDto> vehicles = vehicleService.getCustomerVehicles(customerId);
        List<MaintenanceRecordDto> maintenanceRecords = maintenanceService.getCustomerMaintenanceRecords(customerId);
        List<OilChangeRecordDto> oilChanges = maintenanceService.getCustomerOilChanges(customerId);

        BigDecimal totalSpent = orders.stream()
            .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
            .map(OrderDto::getTotalAmount)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        LocalDateTime lastOrderDate = orders.isEmpty() ? null : orders.get(0).getCreatedAt();

        CustomerSummaryDto summary = new CustomerSummaryDto(
            customer.getId(),
            customer.getUsername(),
            customer.getEmail(),
            customer.getFullName(),
            customer.getPhone(),
            customer.getCreatedAt(),
            orders.size(),
            totalSpent,
            vehicles.size(),
            lastOrderDate
        );

        return new CustomerOverviewDto(summary, vehicles, maintenanceRecords, oilChanges, orders);
    }

    @Transactional(readOnly = true)
    public List<AdminVehicleSummaryDto> getAllVehiclesWithMaintenanceSummary() {
        List<Vehicle> vehicles = vehicleRepository.findAllByOrderByCreatedAtDesc();
        List<AdminVehicleSummaryDto> results = new ArrayList<>();

        for (Vehicle v : vehicles) {
            VehicleDto vDto = new VehicleDto();
            vDto.setId(v.getId());
            vDto.setCustomerId(v.getCustomer() != null ? v.getCustomer().getId() : null);
            vDto.setCustomerName(v.getCustomer() != null ? (v.getCustomer().getFullName() != null ? v.getCustomer().getFullName() : v.getCustomer().getUsername()) : "عميل غير معروف");
            vDto.setMake(v.getMake());
            vDto.setModel(v.getModel());
            vDto.setModelYear(v.getModelYear());
            vDto.setCurrentMileage(v.getCurrentMileage());
            vDto.setPlateNumber(v.getPlateNumber());
            vDto.setNickname(v.getNickname());
            vDto.setCreatedAt(v.getCreatedAt());

            String customerName = vDto.getCustomerName();
            String customerPhone = v.getCustomer() != null ? v.getCustomer().getPhone() : "-";
            Long customerId = v.getCustomer() != null ? v.getCustomer().getId() : null;

            List<OilChangeRecord> oilChanges = oilChangeRecordRepository.findByVehicleIdOrderByChangeDateDesc(v.getId());
            LocalDate lastOilDate = oilChanges.isEmpty() ? null : oilChanges.get(0).getChangeDate();
            LocalDate nextOilDate = oilChanges.isEmpty() ? null : oilChanges.get(0).getNextDate();
            Integer nextOilMileage = oilChanges.isEmpty() ? null : oilChanges.get(0).getNextMileage();

            List<MaintenanceRecord> maintRecords = maintenanceRecordRepository.findByVehicleIdOrderByCreatedAtDesc(v.getId());
            LocalDate lastMaintDate = maintRecords.isEmpty() ? null : maintRecords.get(0).getLastDate();
            LocalDate nextMaintDate = maintRecords.isEmpty() ? null : maintRecords.get(0).getNextDate();

            results.add(new AdminVehicleSummaryDto(
                vDto,
                customerId,
                customerName,
                customerPhone,
                lastOilDate,
                nextOilDate,
                nextOilMileage,
                lastMaintDate,
                nextMaintDate
            ));
        }

        return results;
    }
}
