package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.*;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.exception.UnauthorizedException;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.service.MaintenanceService;
import com.carshop.ecommerce.service.ReminderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class MaintenanceController {

    private final MaintenanceService maintenanceService;
    private final ReminderService reminderService;
    private final UserRepository userRepository;

    public MaintenanceController(MaintenanceService maintenanceService,
                                 ReminderService reminderService,
                                 UserRepository userRepository) {
        this.maintenanceService = maintenanceService;
        this.reminderService = reminderService;
        this.userRepository = userRepository;
    }

    // --- Service Types ---
    @GetMapping("/maintenance/service-types")
    public ResponseEntity<ApiResponse<List<MaintenanceServiceTypeDto>>> getActiveServiceTypes() {
        return ResponseEntity.ok(ApiResponse.ok("Active service types", maintenanceService.getActiveServiceTypes()));
    }

    @GetMapping("/admin/maintenance/service-types")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<MaintenanceServiceTypeDto>>> getAllServiceTypesAdmin() {
        return ResponseEntity.ok(ApiResponse.ok("All service types", maintenanceService.getAllServiceTypesAdmin()));
    }

    @PostMapping("/admin/maintenance/service-types")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MaintenanceServiceTypeDto>> createServiceType(@Valid @RequestBody MaintenanceServiceTypeDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Service type created", maintenanceService.createServiceType(dto)));
    }

    @PutMapping("/admin/maintenance/service-types/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MaintenanceServiceTypeDto>> updateServiceType(@PathVariable Long id, @Valid @RequestBody MaintenanceServiceTypeDto dto) {
        return ResponseEntity.ok(ApiResponse.ok("Service type updated", maintenanceService.updateServiceType(id, dto)));
    }

    // --- Oil Changes ---
    @GetMapping("/oil-changes/my-records")
    public ResponseEntity<ApiResponse<List<OilChangeRecordDto>>> getMyOilChanges(Principal principal) {
        Long customerId = resolveCustomerId(principal);
        return ResponseEntity.ok(ApiResponse.ok("Oil change records", maintenanceService.getCustomerOilChanges(customerId)));
    }

    @GetMapping("/oil-changes/vehicle/{vehicleId}")
    public ResponseEntity<ApiResponse<List<OilChangeRecordDto>>> getVehicleOilChanges(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(ApiResponse.ok("Vehicle oil changes", maintenanceService.getVehicleOilChanges(vehicleId)));
    }

    @PostMapping("/oil-changes/records")
    public ResponseEntity<ApiResponse<OilChangeRecordDto>> createOilChange(@Valid @RequestBody OilChangeRecordRequest request, Principal principal) {
        Long customerId = resolveCustomerId(principal);
        OilChangeRecordDto created = maintenanceService.createOilChangeRecord(customerId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Oil change record saved", created));
    }

    @PostMapping("/admin/oil-changes/records")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<OilChangeRecordDto>> createOilChangeAdmin(@Valid @RequestBody OilChangeRecordRequest request) {
        OilChangeRecordDto created = maintenanceService.createOilChangeRecordAdmin(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Oil change record saved by admin", created));
    }

    // --- Maintenance Records ---
    @GetMapping("/maintenance/my-records")
    public ResponseEntity<ApiResponse<List<MaintenanceRecordDto>>> getMyMaintenanceRecords(Principal principal) {
        Long customerId = resolveCustomerId(principal);
        return ResponseEntity.ok(ApiResponse.ok("Maintenance records", maintenanceService.getCustomerMaintenanceRecords(customerId)));
    }

    @GetMapping("/maintenance/vehicle/{vehicleId}")
    public ResponseEntity<ApiResponse<List<MaintenanceRecordDto>>> getVehicleMaintenanceRecords(@PathVariable Long vehicleId) {
        return ResponseEntity.ok(ApiResponse.ok("Vehicle maintenance records", maintenanceService.getVehicleMaintenanceRecords(vehicleId)));
    }

    @PostMapping("/maintenance/records")
    public ResponseEntity<ApiResponse<MaintenanceRecordDto>> createMaintenanceRecord(@Valid @RequestBody MaintenanceRecordRequest request, Principal principal) {
        Long customerId = resolveCustomerId(principal);
        MaintenanceRecordDto created = maintenanceService.createMaintenanceRecord(customerId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Maintenance record saved", created));
    }

    @PostMapping("/admin/maintenance/records")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<MaintenanceRecordDto>> createMaintenanceRecordAdmin(@Valid @RequestBody MaintenanceRecordRequest request) {
        MaintenanceRecordDto created = maintenanceService.createMaintenanceRecordAdmin(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Maintenance record saved by admin", created));
    }

    // --- Reminders ---
    @GetMapping("/reminders/my-reminders")
    public ResponseEntity<ApiResponse<List<ReminderDto>>> getMyReminders(Principal principal) {
        Long customerId = resolveCustomerId(principal);
        return ResponseEntity.ok(ApiResponse.ok("Active reminders", reminderService.getCustomerReminders(customerId)));
    }

    @PostMapping("/admin/reminders/trigger")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Map<String, Object>>> triggerReminderSweep() {
        int count = reminderService.checkAndGenerateReminders();
        return ResponseEntity.ok(ApiResponse.ok("Reminder sweep triggered", Map.of("notificationsCreated", count)));
    }

    private Long resolveCustomerId(Principal principal) {
        if (principal == null) {
            throw new UnauthorizedException("User must be authenticated");
        }
        User user = userRepository.findByUsername(principal.getName())
            .orElseThrow(() -> new UnauthorizedException("User session not found"));
        return user.getId();
    }
}
