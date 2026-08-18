package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.ProductDto;
import com.carshop.ecommerce.dto.ProductRequest;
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
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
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
}
