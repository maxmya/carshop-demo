package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.ApiResponse;
import com.carshop.ecommerce.dto.AuthRequest;
import com.carshop.ecommerce.dto.AuthResponse;
import com.carshop.ecommerce.dto.RegisterRequest;
import com.carshop.ecommerce.dto.UserDto;
import com.carshop.ecommerce.dto.VendorRegisterRequest;
import com.carshop.ecommerce.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/login")
    public ResponseEntity<ApiResponse<AuthResponse>> login(@Valid @RequestBody AuthRequest request) {
        AuthResponse response = authService.login(request);
        return ResponseEntity.ok(ApiResponse.ok("Login successful", response));
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.registerCustomer(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Account registered successfully", response));
    }

    @PostMapping("/register-vendor")
    public ResponseEntity<ApiResponse<AuthResponse>> registerVendor(@Valid @RequestBody VendorRegisterRequest request) {
        AuthResponse response = authService.registerVendor(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Vendor account registered and pending approval", response));
    }

    @PostMapping("/bootstrap-admin")
    public ResponseEntity<ApiResponse<AuthResponse>> bootstrapAdmin(@Valid @RequestBody RegisterRequest request) {
        AuthResponse response = authService.bootstrapInitialAdmin(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Initial administrator created", response));
    }

    @GetMapping("/has-admin")
    public ResponseEntity<ApiResponse<Map<String, Boolean>>> hasAdmin() {
        boolean hasAdmin = authService.hasAnyAdmin();
        return ResponseEntity.ok(ApiResponse.ok("Admin status checked", Map.of("hasAdmin", hasAdmin)));
    }

    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserDto>> getCurrentUser(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        UserDto user = authService.getCurrentUser(principal.getName());
        return ResponseEntity.ok(ApiResponse.ok("Current user profile", user));
    }
}
