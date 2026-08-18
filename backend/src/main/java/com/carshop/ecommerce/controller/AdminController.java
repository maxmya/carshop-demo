package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.*;
import com.carshop.ecommerce.service.AdminService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final AdminService adminService;

    public AdminController(AdminService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/customers")
    public ResponseEntity<ApiResponse<List<CustomerSummaryDto>>> getCustomers() {
        List<CustomerSummaryDto> customers = adminService.getAllCustomers();
        return ResponseEntity.ok(ApiResponse.ok("Customers fetched successfully", customers));
    }

    @GetMapping("/customers/{id}/overview")
    public ResponseEntity<ApiResponse<CustomerOverviewDto>> getCustomerOverview(@PathVariable Long id) {
        CustomerOverviewDto overview = adminService.getCustomerOverview(id);
        return ResponseEntity.ok(ApiResponse.ok("Customer 360 overview fetched", overview));
    }

    @GetMapping("/vehicles/summary")
    public ResponseEntity<ApiResponse<List<AdminVehicleSummaryDto>>> getVehiclesSummary() {
        List<AdminVehicleSummaryDto> vehicles = adminService.getAllVehiclesWithMaintenanceSummary();
        return ResponseEntity.ok(ApiResponse.ok("Shop vehicles summary fetched successfully", vehicles));
    }
}
