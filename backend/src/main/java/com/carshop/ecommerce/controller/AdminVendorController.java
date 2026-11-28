package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.AdminVendorSummaryDto;
import com.carshop.ecommerce.dto.ApiResponse;
import com.carshop.ecommerce.dto.VendorStatusUpdateRequest;
import com.carshop.ecommerce.entity.VendorStatus;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.service.AdminVendorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/admin/vendors")
@PreAuthorize("hasRole('ADMIN')")
public class AdminVendorController {

    private final AdminVendorService adminVendorService;

    public AdminVendorController(AdminVendorService adminVendorService) {
        this.adminVendorService = adminVendorService;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AdminVendorSummaryDto>>> getVendors(
            @RequestParam(required = false) String status) {
        List<AdminVendorSummaryDto> vendors = adminVendorService.getVendors(parseStatus(status));
        return ResponseEntity.ok(ApiResponse.ok("Vendors fetched successfully", vendors));
    }

/**
 * Returns one vendor by its id.
 */
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<AdminVendorSummaryDto>> getVendor(@PathVariable Long id) {
        AdminVendorSummaryDto vendor = adminVendorService.getVendor(id);
        return ResponseEntity.ok(ApiResponse.ok("Vendor fetched successfully", vendor));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<ApiResponse<AdminVendorSummaryDto>> updateStatus(
            @PathVariable Long id, @Valid @RequestBody VendorStatusUpdateRequest request) {
        AdminVendorSummaryDto vendor = adminVendorService.updateStatus(id, request.getStatus());
        return ResponseEntity.ok(ApiResponse.ok("Vendor status updated to " + vendor.getStatus(), vendor));
    }

/**
 * Converts a status string from the request into a VendorStatus.
 * A blank or missing value returns null, which means no filter.
 * An unknown value throws a BadRequestException.
 */
    private VendorStatus parseStatus(String status) {
        if (status == null || status.isBlank()) {
            return null;
        }
        try {
            return VendorStatus.valueOf(status.trim().toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new BadRequestException("Invalid vendor status: " + status);
        }
    }
}
