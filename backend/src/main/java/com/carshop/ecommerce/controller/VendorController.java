package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.ApiResponse;
import com.carshop.ecommerce.dto.VendorDto;
import com.carshop.ecommerce.dto.VendorProfileRequest;
import com.carshop.ecommerce.service.VendorService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

/**
 * Vendor endpoints.
 * <ul>
 *   <li>{@code /api/vendor/**} — the logged-in vendor's own account (ROLE_VENDOR only).</li>
 *   <li>{@code /api/vendors/**} — public storefront directory (APPROVED vendors only, no auth).</li>
 * </ul>
 */
@RestController
@RequestMapping("/api")
public class VendorController {

    private final VendorService vendorService;

    public VendorController(VendorService vendorService) {
        this.vendorService = vendorService;
    }

    @GetMapping("/vendor/profile")
    @PreAuthorize("hasRole('VENDOR')")
    public ResponseEntity<ApiResponse<VendorDto>> getProfile(Principal principal) {
        VendorDto vendor = vendorService.getProfile(principal.getName());
        return ResponseEntity.ok(ApiResponse.ok("Vendor profile", vendor));
    }

    @PutMapping("/vendor/profile")
    @PreAuthorize("hasRole('VENDOR')")
    public ResponseEntity<ApiResponse<VendorDto>> updateProfile(Principal principal,
                                                                @Valid @RequestBody VendorProfileRequest request) {
        VendorDto vendor = vendorService.updateProfile(principal.getName(), request);
        return ResponseEntity.ok(ApiResponse.ok("Vendor profile updated", vendor));
    }

    @GetMapping("/vendors")
    public ResponseEntity<ApiResponse<List<VendorDto>>> getApprovedVendors() {
        return ResponseEntity.ok(ApiResponse.ok("Approved vendors", vendorService.getApprovedVendors()));
    }

    @GetMapping("/vendors/{slug}")
    public ResponseEntity<ApiResponse<VendorDto>> getVendorBySlug(@PathVariable String slug) {
        return ResponseEntity.ok(ApiResponse.ok("Vendor storefront", vendorService.getApprovedVendorBySlug(slug)));
    }
}
