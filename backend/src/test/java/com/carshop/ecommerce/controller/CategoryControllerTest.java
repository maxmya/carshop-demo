package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.CategoryDto;
import com.carshop.ecommerce.security.JwtUtils;
import com.carshop.ecommerce.security.UserDetailsServiceImpl;
import com.carshop.ecommerce.service.CategoryService;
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

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(CategoryController.class)
@AutoConfigureMockMvc(addFilters = false)
class CategoryControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private CategoryService categoryService;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @MockBean
    private JwtUtils jwtUtils;

    private CategoryDto sampleCategoryDto;

    @BeforeEach
    void setUp() {
        sampleCategoryDto = new CategoryDto(1L, "Oils & Lubricants", "زيوت وشحومات", "Oils description", "oil-icon", true);
    }

    @Test
    void getActiveCategories_ReturnsList() throws Exception {
        when(categoryService.getActiveCategories()).thenReturn(List.of(sampleCategoryDto));

        mockMvc.perform(get("/api/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data[0].name").value("Oils & Lubricants"))
                .andExpect(jsonPath("$.data[0].nameAr").value("زيوت وشحومات"));
    }

    @Test
    void getCategoryById_ReturnsCategory() throws Exception {
        when(categoryService.getCategoryById(1L)).thenReturn(sampleCategoryDto);

        mockMvc.perform(get("/api/categories/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.success").value(true))
                .andExpect(jsonPath("$.data.id").value(1L));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void createCategory_Admin_ReturnsCreated() throws Exception {
        CategoryDto req = new CategoryDto(null, "Brakes", "فرامل", "Brake components", "brake-icon", true);
        CategoryDto created = new CategoryDto(2L, "Brakes", "فرامل", "Brake components", "brake-icon", true);

        when(categoryService.createCategory(any(CategoryDto.class))).thenReturn(created);

        mockMvc.perform(post("/api/categories")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.id").value(2L))
                .andExpect(jsonPath("$.data.name").value("Brakes"));
    }

    @Test
    @WithMockUser(roles = "ADMIN")
    void updateCategory_Admin_ReturnsUpdated() throws Exception {
        CategoryDto req = new CategoryDto(null, "Brakes Updated", "فرامل محدثة", "Desc", "icon", true);
        CategoryDto updated = new CategoryDto(1L, "Brakes Updated", "فرامل محدثة", "Desc", "icon", true);

        when(categoryService.updateCategory(eq(1L), any(CategoryDto.class))).thenReturn(updated);

        mockMvc.perform(put("/api/categories/1")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.name").value("Brakes Updated"));
    }
}
