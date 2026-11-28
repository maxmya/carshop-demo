package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.ProductDto;
import com.carshop.ecommerce.dto.ProductRequest;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.security.JwtUtils;
import com.carshop.ecommerce.security.UserDetailsServiceImpl;
import com.carshop.ecommerce.service.ProductService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(ProductController.class)
@AutoConfigureMockMvc(addFilters = false)
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private ProductService productService;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @MockBean
    private JwtUtils jwtUtils;

    private ProductDto sampleProductDto;

    @BeforeEach
    void setUp() {
        sampleProductDto = new ProductDto();
        sampleProductDto.setId(1L);
        sampleProductDto.setName("Brembo Brake Pads");
        sampleProductDto.setNameAr("تيل فرامل بريمبو");
        sampleProductDto.setCategoryId(1L);
        sampleProductDto.setCategoryName("Brakes");
        sampleProductDto.setPrice(new BigDecimal("950.00"));
        sampleProductDto.setStockQuantity(8);
        sampleProductDto.setPartNumber("P85020");
        sampleProductDto.setIsActive(true);
    }

    @Test
    void getActiveProducts_ReturnsList() throws Exception {
        when(productService.getActiveProducts()).thenReturn(List.of(sampleProductDto));

        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].name").value("Brembo Brake Pads"));
    }

    @Test
    void getProductById_ReturnsProduct() throws Exception {
        when(productService.getProductById(1L)).thenReturn(sampleProductDto);

        mockMvc.perform(get("/api/products/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(1L));
    }

    @Test
    void searchProducts_ReturnsMatches() throws Exception {
        when(productService.searchActiveProducts("Brembo")).thenReturn(List.of(sampleProductDto));

        mockMvc.perform(get("/api/products/search").param("q", "Brembo"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].name").value("Brembo Brake Pads"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void createProduct_Admin_ReturnsCreated() throws Exception {
        ProductRequest req = new ProductRequest();
        req.setName("Brembo Brake Pads");
        req.setCategoryId(1L);
        req.setPrice(new BigDecimal("950.00"));
        req.setStockQuantity(8);

        when(productService.createProduct(any(ProductRequest.class))).thenReturn(sampleProductDto);

        mockMvc.perform(post("/api/products")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value(1L));
    }

    // --- Vendor support ---

    private ProductRequest validRequest() {
        ProductRequest req = new ProductRequest();
        req.setName("Brembo Brake Pads");
        req.setCategoryId(1L);
        req.setPrice(new BigDecimal("950.00"));
        req.setStockQuantity(8);
        return req;
    }

    @Test
    void getProductsByVendor_Public_ReturnsVendorFields() throws Exception {
        sampleProductDto.setVendorId(5L);
        sampleProductDto.setVendorName("Acme Parts");
        sampleProductDto.setVendorSlug("acme-parts");
        when(productService.getActiveProductsByVendor(5L)).thenReturn(List.of(sampleProductDto));

        mockMvc.perform(get("/api/products/vendor/5"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].vendorId").value(5L))
                .andExpect(jsonPath("$.data[0].vendorName").value("Acme Parts"))
                .andExpect(jsonPath("$.data[0].vendorSlug").value("acme-parts"));
    }

    @Test
    void getProductsByVendor_NotApproved_Returns404() throws Exception {
        when(productService.getActiveProductsByVendor(6L))
                .thenThrow(new ResourceNotFoundException("Vendor not found with ID: 6"));

        mockMvc.perform(get("/api/products/vendor/6"))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(username = "acme", roles = "VENDOR")
    void getVendorProducts_Vendor_ReturnsOwnList() throws Exception {
        when(productService.getVendorProducts("acme")).thenReturn(List.of(sampleProductDto));

        mockMvc.perform(get("/api/vendor/products").principal(() -> "acme"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(1L));
    }

    @Test
    @WithMockUser(username = "acme", roles = "VENDOR")
    void createVendorProduct_Vendor_ReturnsCreated() throws Exception {
        when(productService.createVendorProduct(eq("acme"), any(ProductRequest.class))).thenReturn(sampleProductDto);

        mockMvc.perform(post("/api/vendor/products")
                .principal(() -> "acme")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validRequest())))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value(1L));
    }

    @Test
    @WithMockUser(username = "acme", roles = "VENDOR")
    void updateVendorProduct_Vendor_ReturnsOk() throws Exception {
        when(productService.updateVendorProduct(eq("acme"), eq(1L), any(ProductRequest.class))).thenReturn(sampleProductDto);

        mockMvc.perform(put("/api/vendor/products/1")
                .principal(() -> "acme")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validRequest())))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    @WithMockUser(username = "acme", roles = "VENDOR")
    void updateVendorProduct_NotOwned_Returns404() throws Exception {
        when(productService.updateVendorProduct(eq("acme"), eq(99L), any(ProductRequest.class)))
                .thenThrow(new ResourceNotFoundException("Product not found with ID: 99"));

        mockMvc.perform(put("/api/vendor/products/99")
                .principal(() -> "acme")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(validRequest())))
                .andExpect(status().isNotFound());
    }

    @Test
    @WithMockUser(username = "acme", roles = "VENDOR")
    void updateVendorStock_Vendor_ReturnsOk() throws Exception {
        when(productService.updateVendorStock("acme", 1L, 12)).thenReturn(sampleProductDto);

        mockMvc.perform(patch("/api/vendor/products/1/stock")
                .principal(() -> "acme")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"quantity\":12}"))
                .andExpect(status().isOk());

        verify(productService).updateVendorStock("acme", 1L, 12);
    }

    @Test
    @WithMockUser(username = "acme", roles = "VENDOR")
    void toggleVendorActive_Vendor_ReturnsOk() throws Exception {
        when(productService.toggleVendorActive("acme", 1L, false)).thenReturn(sampleProductDto);

        mockMvc.perform(patch("/api/vendor/products/1/status")
                .principal(() -> "acme")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"isActive\":false}"))
                .andExpect(status().isOk());

        verify(productService).toggleVendorActive("acme", 1L, false);
    }

    @Test
    @WithMockUser(username = "acme", roles = "VENDOR")
    void deleteVendorProduct_Vendor_ReturnsOk() throws Exception {
        mockMvc.perform(delete("/api/vendor/products/1").principal(() -> "acme"))
                .andExpect(status().isOk());

        verify(productService).deleteVendorProduct("acme", 1L);
    }

    @Test
    @WithMockUser(username = "acme", roles = "VENDOR")
    void deleteVendorProduct_PendingVendor_Returns403() throws Exception {
        doThrow(new AccessDeniedException("Vendor account is not approved"))
                .when(productService).deleteVendorProduct("acme", 1L);

        mockMvc.perform(delete("/api/vendor/products/1").principal(() -> "acme"))
                .andExpect(status().isForbidden());
    }
}
