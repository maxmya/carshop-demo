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

    private Category sampleCategory;

    @BeforeEach
    void setUp() {
        sampleCategory = new Category("Oils & Lubricants", "زيوت وشحومات", "Oils description", "oil-icon");
        sampleCategory.setId(1L);
        sampleCategory.setIsActive(true);
    }

    @Test
    void getActiveCategories_Success() {
        when(categoryRepository.findByIsActiveTrue()).thenReturn(List.of(sampleCategory));

        List<CategoryDto> list = categoryService.getActiveCategories();

        assertEquals(1, list.size());
        assertEquals("Oils & Lubricants", list.get(0).getName());
        assertEquals("زيوت وشحومات", list.get(0).getNameAr());
    }

    @Test
    void getCategoryById_Found() {
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(sampleCategory));

        CategoryDto dto = categoryService.getCategoryById(1L);

        assertNotNull(dto);
        assertEquals(1L, dto.getId());
        assertEquals("Oils & Lubricants", dto.getName());
    }

    @Test
    void getCategoryById_NotFound_ThrowsException() {
        when(categoryRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> categoryService.getCategoryById(99L));
    }

    @Test
    void createCategory_Success() {
        CategoryDto req = new CategoryDto(null, "Brakes", "فرامل", "Brake parts", "brake-icon", true);

        when(categoryRepository.existsByName("Brakes")).thenReturn(false);
        when(categoryRepository.save(any(Category.class))).thenAnswer(i -> {
            Category c = i.getArgument(0);
            c.setId(2L);
            return c;
        });

        CategoryDto created = categoryService.createCategory(req);

        assertNotNull(created);
        assertEquals("Brakes", created.getName());
        assertEquals(2L, created.getId());
    }

    @Test
    void createCategory_DuplicateName_ThrowsException() {
        CategoryDto req = new CategoryDto(null, "Oils & Lubricants", "زيوت", "Desc", "icon", true);

        when(categoryRepository.existsByName("Oils & Lubricants")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> categoryService.createCategory(req));
    }
}
