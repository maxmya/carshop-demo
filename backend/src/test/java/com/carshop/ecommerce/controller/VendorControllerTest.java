package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.VendorDto;
import com.carshop.ecommerce.dto.VendorProfileRequest;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.security.AuthEntryPointJwt;
import com.carshop.ecommerce.security.CorsConfig;
import com.carshop.ecommerce.security.JwtUtils;
import com.carshop.ecommerce.security.SecurityConfig;
import com.carshop.ecommerce.security.UserDetailsServiceImpl;
import com.carshop.ecommerce.service.VendorService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Runs with the real security filter chain (unlike the other controller tests) so the
 * URL rules in SecurityConfig for /api/vendor/** and /api/vendors/** are exercised.
 */
@WebMvcTest(VendorController.class)
@Import({SecurityConfig.class, AuthEntryPointJwt.class, CorsConfig.class})
class VendorControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private VendorService vendorService;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @MockBean
    private JwtUtils jwtUtils;

    private VendorDto vendorDto;

    @BeforeEach
    void setUp() {
        vendorDto = new VendorDto();
        vendorDto.setId(1L);
        vendorDto.setStoreName("Cairo Parts");
        vendorDto.setSlug("cairo-parts");
        vendorDto.setStatus("APPROVED");
    }

    @Test
    @WithMockUser(username = "partsco", roles = {"VENDOR"})
    void getProfile_AsVendor_ReturnsProfile() throws Exception {
        when(vendorService.getProfile("partsco")).thenReturn(vendorDto);

        mockMvc.perform(get("/api/vendor/profile"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.slug").value("cairo-parts"));
    }

    @Test
    @WithMockUser(username = "partsco", roles = {"VENDOR"})
    void updateProfile_AsVendor_ReturnsUpdated() throws Exception {
        VendorProfileRequest request = new VendorProfileRequest();
        request.setStoreName("Cairo Parts Plus");
        vendorDto.setStoreName("Cairo Parts Plus");
        when(vendorService.updateProfile(eq("partsco"), any(VendorProfileRequest.class))).thenReturn(vendorDto);

        mockMvc.perform(put("/api/vendor/profile")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.storeName").value("Cairo Parts Plus"));
    }

    @Test
    @WithMockUser(username = "partsco", roles = {"VENDOR"})
    void updateProfile_BlankStoreName_ReturnsBadRequest() throws Exception {
        VendorProfileRequest request = new VendorProfileRequest();
        request.setStoreName(" ");

        mockMvc.perform(put("/api/vendor/profile")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isBadRequest());

        verify(vendorService, never()).updateProfile(anyString(), any(VendorProfileRequest.class));
    }

    @Test
    @WithMockUser(username = "ahmed", roles = {"CUSTOMER"})
    void getProfile_AsCustomer_IsForbidden() throws Exception {
        mockMvc.perform(get("/api/vendor/profile"))
                .andExpect(status().isForbidden());

        verify(vendorService, never()).getProfile(anyString());
    }

    @Test
    @WithMockUser(username = "ahmed", roles = {"CUSTOMER"})
    void updateProfile_AsCustomer_IsForbidden() throws Exception {
        VendorProfileRequest request = new VendorProfileRequest();
        request.setStoreName("Hijack");

        mockMvc.perform(put("/api/vendor/profile")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(request)))
                .andExpect(status().isForbidden());

        verify(vendorService, never()).updateProfile(anyString(), any(VendorProfileRequest.class));
    }

    @Test
    void getProfile_Anonymous_IsUnauthorized() throws Exception {
        mockMvc.perform(get("/api/vendor/profile"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void listVendors_Anonymous_ReturnsApprovedVendors() throws Exception {
        when(vendorService.getApprovedVendors()).thenReturn(List.of(vendorDto));

        mockMvc.perform(get("/api/vendors"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].slug").value("cairo-parts"))
                .andExpect(jsonPath("$.data[0].status").value("APPROVED"));
    }

    @Test
    void getVendorBySlug_Anonymous_ReturnsVendor() throws Exception {
        when(vendorService.getApprovedVendorBySlug("cairo-parts")).thenReturn(vendorDto);

        mockMvc.perform(get("/api/vendors/cairo-parts"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.storeName").value("Cairo Parts"));
    }

    @Test
    void getVendorBySlug_NotApproved_ReturnsNotFound() throws Exception {
        when(vendorService.getApprovedVendorBySlug("pending-store"))
                .thenThrow(new ResourceNotFoundException("Vendor not found: pending-store"));

        mockMvc.perform(get("/api/vendors/pending-store"))
                .andExpect(status().isNotFound());
    }
}
