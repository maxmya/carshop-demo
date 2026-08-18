package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.ApiResponse;
import com.carshop.ecommerce.dto.VehicleDto;
import com.carshop.ecommerce.dto.VehicleRequest;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.exception.UnauthorizedException;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.service.VehicleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/api")
public class VehicleController {

    private final VehicleService vehicleService;
    private final UserRepository userRepository;

    public VehicleController(VehicleService vehicleService, UserRepository userRepository) {
        this.vehicleService = vehicleService;
        this.userRepository = userRepository;
    }

    // Customer lists own registered vehicles
    @GetMapping("/vehicles")
    public ResponseEntity<ApiResponse<List<VehicleDto>>> getMyVehicles(Principal principal) {
        Long customerId = resolveCustomerId(principal);
        return ResponseEntity.ok(ApiResponse.ok("Vehicles fetched", vehicleService.getCustomerVehicles(customerId)));
    }

    // Customer gets own single vehicle
    @GetMapping("/vehicles/{id}")
    public ResponseEntity<ApiResponse<VehicleDto>> getMyVehicleById(@PathVariable Long id, Principal principal) {
        Long customerId = resolveCustomerId(principal);
        return ResponseEntity.ok(ApiResponse.ok("Vehicle fetched", vehicleService.getCustomerVehicleById(customerId, id)));
    }

    // Customer adds vehicle
    @PostMapping("/vehicles")
    public ResponseEntity<ApiResponse<VehicleDto>> createVehicle(@Valid @RequestBody VehicleRequest request, Principal principal) {
        Long customerId = resolveCustomerId(principal);
        VehicleDto created = vehicleService.createVehicle(customerId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Vehicle registered successfully", created));
    }

    // Customer updates vehicle
    @PutMapping("/vehicles/{id}")
    public ResponseEntity<ApiResponse<VehicleDto>> updateVehicle(@PathVariable Long id, @Valid @RequestBody VehicleRequest request, Principal principal) {
        Long customerId = resolveCustomerId(principal);
        VehicleDto updated = vehicleService.updateVehicle(customerId, id, request);
        return ResponseEntity.ok(ApiResponse.ok("Vehicle updated successfully", updated));
    }

    // Customer deletes vehicle
    @DeleteMapping("/vehicles/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteVehicle(@PathVariable Long id, Principal principal) {
        Long customerId = resolveCustomerId(principal);
        vehicleService.deleteVehicle(customerId, id);
        return ResponseEntity.ok(ApiResponse.ok("Vehicle removed successfully", null));
    }

    // Admin lists all vehicles
    @GetMapping("/admin/vehicles")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<VehicleDto>>> getAllVehiclesAdmin() {
        return ResponseEntity.ok(ApiResponse.ok("All customer vehicles fetched", vehicleService.getAllVehiclesAdmin()));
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
