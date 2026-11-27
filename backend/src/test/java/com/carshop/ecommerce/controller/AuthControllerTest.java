package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.AuthRequest;
import com.carshop.ecommerce.dto.AuthResponse;
import com.carshop.ecommerce.dto.RegisterRequest;
import com.carshop.ecommerce.dto.UserDto;
import com.carshop.ecommerce.dto.VendorRegisterRequest;
import com.carshop.ecommerce.security.JwtUtils;
import com.carshop.ecommerce.security.UserDetailsServiceImpl;
import com.carshop.ecommerce.service.AuthService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDateTime;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AuthController.class)
@AutoConfigureMockMvc(addFilters = false)
class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private AuthService authService;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @MockBean
    private JwtUtils jwtUtils;

    private AuthResponse authResponse;

    @BeforeEach
    void setUp() {
        authResponse = new AuthResponse(
                "mock-token-xyz",
                "Bearer",
                1L,
                "admin",
                "admin@carshop.io",
                "Administrator",
                "ROLE_ADMIN"
        );
    }

    @Test
    void login_ValidCredentials_ReturnsToken() throws Exception {
        AuthRequest loginRequest = new AuthRequest("admin", "admin123");

        when(authService.login(any(AuthRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(loginRequest)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").value("mock-token-xyz"))
                .andExpect(jsonPath("$.data.username").value("admin"));
    }

    @Test
    void register_ValidRequest_ReturnsCreated() throws Exception {
        RegisterRequest registerRequest = new RegisterRequest();
        registerRequest.setUsername("customer1");
        registerRequest.setEmail("customer@test.com");
        registerRequest.setPassword("password123");
        registerRequest.setFullName("John Doe");
        registerRequest.setPhone("01011223344");

        when(authService.registerCustomer(any(RegisterRequest.class))).thenReturn(authResponse);

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(registerRequest)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void registerVendor_ValidRequest_ReturnsCreatedWithVendorRole() throws Exception {
        VendorRegisterRequest request = new VendorRegisterRequest();
        request.setUsername("partsco");
        request.setEmail("parts@shop.com");
        request.setPassword("password123");
        request.setStoreName("Cairo Parts");

        AuthResponse vendorResponse = new AuthResponse(
                "vendor-token", "Bearer", 2L, "partsco", "parts@shop.com", "partsco", "ROLE_VENDOR");
        vendorResponse.setVendorStatus("PENDING");
        when(authService.registerVendor(any(VendorRegisterRequest.class))).thenReturn(vendorResponse);

        mockMvc.perform(post("/api/auth/register-vendor")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.token").value("vendor-token"))
                .andExpect(jsonPath("$.data.role").value("ROLE_VENDOR"))
                .andExpect(jsonPath("$.data.vendorStatus").value("PENDING"));
    }

    @Test
    void registerVendor_MissingStoreName_ReturnsBadRequest() throws Exception {
        VendorRegisterRequest request = new VendorRegisterRequest();
        request.setUsername("partsco");
        request.setEmail("parts@shop.com");
        request.setPassword("password123");

        mockMvc.perform(post("/api/auth/register-vendor")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data.storeName").exists());

        verify(authService, never()).registerVendor(any(VendorRegisterRequest.class));
    }

    @Test
    @WithMockUser(username = "admin", roles = {"ADMIN"})
    void getCurrentUser_Authenticated_ReturnsProfile() throws Exception {
        UserDto userDto = new UserDto(1L, "admin", "admin@carshop.io", "Administrator", "ROLE_ADMIN", LocalDateTime.now());

        when(authService.getCurrentUser("admin")).thenReturn(userDto);

        mockMvc.perform(get("/api/auth/me")
                .principal(() -> "admin"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.username").value("admin"));
    }
}
