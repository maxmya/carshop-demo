package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.VehicleDto;
import com.carshop.ecommerce.dto.VehicleRequest;
import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.security.JwtUtils;
import com.carshop.ecommerce.security.UserDetailsServiceImpl;
import com.carshop.ecommerce.service.VehicleService;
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

import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(VehicleController.class)
@AutoConfigureMockMvc(addFilters = false)
class VehicleControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private VehicleService vehicleService;

    @MockBean
    private UserRepository userRepository;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @MockBean
    private JwtUtils jwtUtils;

    private User customer;
    private VehicleDto vehicleDto;

    @BeforeEach
    void setUp() {
        customer = new User("ahmed", "ahmed@test.com", "pass", "Ahmed Ali", Role.ROLE_CUSTOMER);
        customer.setId(20L);

        vehicleDto = new VehicleDto();
        vehicleDto.setId(50L);
        vehicleDto.setCustomerId(20L);
        vehicleDto.setMake("Toyota");
        vehicleDto.setModel("Corolla");
        vehicleDto.setModelYear(2022);
        vehicleDto.setCurrentMileage(45000);
    }

    @Test
    @WithMockUser(username = "ahmed", roles = {"CUSTOMER"})
    void getMyVehicles_ReturnsList() throws Exception {
        when(userRepository.findByUsername("ahmed")).thenReturn(Optional.of(customer));
        when(vehicleService.getCustomerVehicles(20L)).thenReturn(List.of(vehicleDto));

        mockMvc.perform(get("/api/vehicles")
                .principal(() -> "ahmed"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].make").value("Toyota"));
    }

    @Test
    @WithMockUser(username = "ahmed", roles = {"CUSTOMER"})
    void createVehicle_ReturnsCreated() throws Exception {
        VehicleRequest req = new VehicleRequest();
        req.setMake("Toyota");
        req.setModel("Corolla");
        req.setModelYear(2022);
        req.setCurrentMileage(45000);

        when(userRepository.findByUsername("ahmed")).thenReturn(Optional.of(customer));
        when(vehicleService.createVehicle(eq(20L), any(VehicleRequest.class))).thenReturn(vehicleDto);

        mockMvc.perform(post("/api/vehicles")
                .principal(() -> "ahmed")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value(50L));
    }
}
