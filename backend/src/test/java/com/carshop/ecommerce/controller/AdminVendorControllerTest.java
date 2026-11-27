package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.AdminVendorSummaryDto;
import com.carshop.ecommerce.entity.VendorStatus;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.security.JwtUtils;
import com.carshop.ecommerce.security.UserDetailsServiceImpl;
import com.carshop.ecommerce.service.AdminVendorService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AdminVendorController.class)
@AutoConfigureMockMvc(addFilters = false)
class AdminVendorControllerTest {

    /** The @WebMvcTest slice does not load SecurityConfig, so enable @PreAuthorize checks explicitly. */
    @TestConfiguration
    @EnableMethodSecurity
    static class MethodSecurityConfig {}

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private AdminVendorService adminVendorService;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @MockBean
    private JwtUtils jwtUtils;

    private AdminVendorSummaryDto vendor;

    @BeforeEach
    void setUp() {
        vendor = new AdminVendorSummaryDto();
        vendor.setId(5L);
        vendor.setStoreName("Delta Parts");
        vendor.setSlug("delta-parts");
        vendor.setStatus(VendorStatus.PENDING);
        vendor.setUsername("delta");
        vendor.setEmail("delta@example.com");
        vendor.setProductCount(3);
        vendor.setOrderItemCount(7);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void listVendors_NoFilter_ReturnsAll() throws Exception {
        when(adminVendorService.getVendors(null)).thenReturn(List.of(vendor));

        mockMvc.perform(get("/api/admin/vendors"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].storeName").value("Delta Parts"))
                .andExpect(jsonPath("$.data[0].username").value("delta"))
                .andExpect(jsonPath("$.data[0].productCount").value(3))
                .andExpect(jsonPath("$.data[0].orderItemCount").value(7));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void listVendors_WithStatusFilter_PassesStatus() throws Exception {
        when(adminVendorService.getVendors(VendorStatus.PENDING)).thenReturn(List.of(vendor));

        mockMvc.perform(get("/api/admin/vendors").param("status", "pending"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].status").value("PENDING"));

        verify(adminVendorService).getVendors(VendorStatus.PENDING);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void listVendors_InvalidStatus_Returns400() throws Exception {
        mockMvc.perform(get("/api/admin/vendors").param("status", "BOGUS"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.success").value(false));

        verifyNoInteractions(adminVendorService);
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void getVendor_ReturnsVendor() throws Exception {
        when(adminVendorService.getVendor(5L)).thenReturn(vendor);

        mockMvc.perform(get("/api/admin/vendors/5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(5))
                .andExpect(jsonPath("$.data.email").value("delta@example.com"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void getVendor_NotFound_Returns404() throws Exception {
        when(adminVendorService.getVendor(99L)).thenThrow(new ResourceNotFoundException("Vendor not found with ID: 99"));

        mockMvc.perform(get("/api/admin/vendors/99"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateStatus_Approve_ReturnsUpdatedVendor() throws Exception {
        vendor.setStatus(VendorStatus.APPROVED);
        when(adminVendorService.updateStatus(5L, VendorStatus.APPROVED)).thenReturn(vendor);

        mockMvc.perform(patch("/api/admin/vendors/5/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.status").value("APPROVED"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateStatus_Suspend_ReturnsUpdatedVendor() throws Exception {
        vendor.setStatus(VendorStatus.SUSPENDED);
        when(adminVendorService.updateStatus(5L, VendorStatus.SUSPENDED)).thenReturn(vendor);

        mockMvc.perform(patch("/api/admin/vendors/5/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"SUSPENDED\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.status").value("SUSPENDED"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateStatus_MissingStatus_Returns400() throws Exception {
        mockMvc.perform(patch("/api/admin/vendors/5/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isBadRequest());

        verifyNoInteractions(adminVendorService);
    }

    @Test
    @WithMockUser(roles = "CUSTOMER")
    void listVendors_AsCustomer_Returns403() throws Exception {
        mockMvc.perform(get("/api/admin/vendors"))
                .andExpect(status().isForbidden());

        verifyNoInteractions(adminVendorService);
    }

    @Test
    @WithMockUser(roles = "VENDOR")
    void updateStatus_AsVendor_Returns403() throws Exception {
        mockMvc.perform(patch("/api/admin/vendors/5/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"status\":\"APPROVED\"}"))
                .andExpect(status().isForbidden());

        verify(adminVendorService, never()).updateStatus(any(), any());
    }
}
