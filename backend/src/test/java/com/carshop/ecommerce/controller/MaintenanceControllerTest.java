package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.MaintenanceServiceTypeDto;
import com.carshop.ecommerce.dto.OilChangeRecordDto;
import com.carshop.ecommerce.dto.OilChangeRecordRequest;
import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.security.JwtUtils;
import com.carshop.ecommerce.security.UserDetailsServiceImpl;
import com.carshop.ecommerce.service.MaintenanceService;
import com.carshop.ecommerce.service.ReminderService;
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

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MaintenanceController.class)
@AutoConfigureMockMvc(addFilters = false)
class MaintenanceControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private MaintenanceService maintenanceService;

    @MockBean
    private ReminderService reminderService;

    @MockBean
    private UserRepository userRepository;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @MockBean
    private JwtUtils jwtUtils;

    private User customer;

    @BeforeEach
    void setUp() {
        customer = new User("ahmed", "ahmed@test.com", "pass", "Ahmed Ali", Role.ROLE_CUSTOMER);
        customer.setId(20L);
    }

    @Test
    void getActiveServiceTypes_ReturnsList() throws Exception {
        MaintenanceServiceTypeDto st = new MaintenanceServiceTypeDto(1L, "Engine Oil Change", "تغيير زيت المحرك", 180, 10000, true);
        when(maintenanceService.getActiveServiceTypes()).thenReturn(List.of(st));

        mockMvc.perform(get("/api/maintenance/service-types"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].name").value("Engine Oil Change"));
    }

    @Test
    @WithMockUser(username = "ahmed", roles = {"CUSTOMER"})
    void createOilChange_ReturnsCreated() throws Exception {
        OilChangeRecordRequest req = new OilChangeRecordRequest();
        req.setVehicleId(50L);
        req.setOilBrand("Mobil");
        req.setChangeDate(LocalDate.now());
        req.setMileageAtChange(50000);

        OilChangeRecordDto dto = new OilChangeRecordDto();
        dto.setId(10L);
        dto.setVehicleId(50L);
        dto.setOilBrand("Mobil");
        dto.setMileageAtChange(50000);

        when(userRepository.findByUsername("ahmed")).thenReturn(Optional.of(customer));
        when(maintenanceService.createOilChangeRecord(eq(20L), any(OilChangeRecordRequest.class))).thenReturn(dto);

        mockMvc.perform(post("/api/oil-changes/records")
                .principal(() -> "ahmed")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value(10L));
    }
}
