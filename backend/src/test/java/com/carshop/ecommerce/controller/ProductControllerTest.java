package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.ProductDto;
import com.carshop.ecommerce.dto.ProductRequest;
import com.carshop.ecommerce.security.JwtAuthFilter;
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
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;
import java.util.HashMap;
import java.util.Map;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.doNothing;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@WebMvcTest(ProductController.class)
@AutoConfigureMockMvc(addFilters = false)
class ProductControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockBean
    private ProductService productService;

    @MockBean
    private JwtUtils jwtUtils;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @MockBean
    private JwtAuthFilter jwtAuthFilter;

    @Autowired
    private ObjectMapper objectMapper;

    private ProductDto sampleDto;

    @BeforeEach
    void setUp() {
        sampleDto = new ProductDto(1L, "Porsche 911 GT3 RS", "Porsche", 2024, 1L,
                "Vehicles", new BigDecimal("223800.00"), 2, "CAR-P911-GT3RS",
                "Naturally aspirated", "https://img.com/porsche.jpg", true, "518 HP");
    }

    @Test
    void testGetAllProducts() throws Exception {
        when(productService.getAllProducts()).thenReturn(Arrays.asList(sampleDto));

        mockMvc.perform(get("/api/products"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].sku").value("CAR-P911-GT3RS"));
    }

    @Test
    void testGetProductById() throws Exception {
        when(productService.getProductById(1L)).thenReturn(sampleDto);

        mockMvc.perform(get("/api/products/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.name").value("Porsche 911 GT3 RS"));
    }

    @Test
    void testGetFeaturedProducts() throws Exception {
        when(productService.getFeaturedProducts()).thenReturn(Collections.singletonList(sampleDto));

        mockMvc.perform(get("/api/products/featured"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].featured").value(true));
    }

    @Test
    void testGetProductsByCategory() throws Exception {
        when(productService.getProductsByCategory(1L)).thenReturn(Collections.singletonList(sampleDto));

        mockMvc.perform(get("/api/products/category/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].categoryId").value(1L));
    }

    @Test
    void testSearchProducts() throws Exception {
        when(productService.searchProducts("Porsche")).thenReturn(Collections.singletonList(sampleDto));

        mockMvc.perform(get("/api/products/search").param("q", "Porsche"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].brand").value("Porsche"));
    }

    @Test
    void testCreateProduct() throws Exception {
        ProductRequest req = new ProductRequest("BMW M4", "BMW", 2024, 1L,
                new BigDecimal("82200.00"), 4, "CAR-BMW-M4", "Desc", "https://img.com/m4.jpg", true, "503 HP");

        ProductDto createdDto = new ProductDto(2L, "BMW M4", "BMW", 2024, 1L,
                "Vehicles", new BigDecimal("82200.00"), 4, "CAR-BMW-M4",
                "Desc", "https://img.com/m4.jpg", true, "503 HP");

        when(productService.createProduct(any(ProductRequest.class))).thenReturn(createdDto);

        mockMvc.perform(post("/api/products")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(2L))
                .andExpect(jsonPath("$.data.sku").value("CAR-BMW-M4"));
    }

    @Test
    void testUpdateProduct() throws Exception {
        ProductRequest req = new ProductRequest("Porsche 911 GT3 RS Mk2", "Porsche", 2025, 1L,
                new BigDecimal("230000.00"), 5, "CAR-P911-GT3RS", "Desc", "https://img.com/porsche.jpg", true, "525 HP");

        when(productService.updateProduct(eq(1L), any(ProductRequest.class))).thenReturn(sampleDto);

        mockMvc.perform(put("/api/products/1")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void testUpdateStock() throws Exception {
        Map<String, Integer> payload = new HashMap<>();
        payload.put("quantity", 15);

        when(productService.updateStock(1L, 15)).thenReturn(sampleDto);

        mockMvc.perform(patch("/api/products/1/stock")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }

    @Test
    void testDeleteProduct() throws Exception {
        doNothing().when(productService).deleteProduct(1L);

        mockMvc.perform(delete("/api/products/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true));
    }
}
