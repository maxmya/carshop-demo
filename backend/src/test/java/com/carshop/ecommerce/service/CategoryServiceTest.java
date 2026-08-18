package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.CategoryDto;
import com.carshop.ecommerce.entity.Category;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.CategoryRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Arrays;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class CategoryServiceTest {

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private CategoryService categoryService;

    private Category category;

    @BeforeEach
    void setUp() {
        category = new Category(1L, "Vehicles", "All cars", "car");
    }

    @Test
    void testGetAllCategories() {
        when(categoryRepository.findAll()).thenReturn(Arrays.asList(category));

        List<CategoryDto> results = categoryService.getAllCategories();

        assertEquals(1, results.size());
        assertEquals("Vehicles", results.get(0).getName());
    }

    @Test
    void testGetCategoryById_Success() {
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));

        CategoryDto result = categoryService.getCategoryById(1L);

        assertNotNull(result);
        assertEquals("Vehicles", result.getName());
    }

    @Test
    void testGetCategoryById_NotFound() {
        when(categoryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> categoryService.getCategoryById(99L));
    }

    @Test
    void testCreateCategory_Success() {
        CategoryDto dto = new CategoryDto(null, "Tuning", "Tuning parts", "zap");
        when(categoryRepository.existsByNameIgnoreCase("Tuning")).thenReturn(false);
        when(categoryRepository.save(any(Category.class))).thenReturn(new Category(2L, "Tuning", "Tuning parts", "zap"));

        CategoryDto created = categoryService.createCategory(dto);

        assertNotNull(created);
        assertEquals(2L, created.getId());
        assertEquals("Tuning", created.getName());
    }

    @Test
    void testCreateCategory_DuplicateName() {
        CategoryDto dto = new CategoryDto(null, "Vehicles", "All cars", "car");
        when(categoryRepository.existsByNameIgnoreCase("Vehicles")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> categoryService.createCategory(dto));
    }

    @Test
    void testUpdateCategory_Success() {
        CategoryDto updateDto = new CategoryDto(null, "Supercars", "Exotic cars", "car");
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(categoryRepository.save(any(Category.class))).thenReturn(new Category(1L, "Supercars", "Exotic cars", "car"));

        CategoryDto updated = categoryService.updateCategory(1L, updateDto);

        assertEquals("Supercars", updated.getName());
    }

    @Test
    void testDeleteCategory_Success() {
        when(categoryRepository.existsById(1L)).thenReturn(true);
        doNothing().when(categoryRepository).deleteById(1L);

        assertDoesNotThrow(() -> categoryService.deleteCategory(1L));
        verify(categoryRepository, times(1)).deleteById(1L);
    }

    @Test
    void testDeleteCategory_NotFound() {
        when(categoryRepository.existsById(99L)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> categoryService.deleteCategory(99L));
    }
}
