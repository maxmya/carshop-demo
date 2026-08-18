package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.ProductDto;
import com.carshop.ecommerce.dto.ProductRequest;
import com.carshop.ecommerce.entity.Category;
import com.carshop.ecommerce.entity.Product;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.CategoryRepository;
import com.carshop.ecommerce.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @InjectMocks
    private ProductService productService;

    private Category category;
    private Product product;

    @BeforeEach
    void setUp() {
        category = new Category(1L, "Vehicles", "Sports cars", "car");
        product = new Product(1L, "Porsche 911 GT3 RS", "Porsche", 2024, category,
                new BigDecimal("223800.00"), 2, "CAR-P911-GT3RS",
                "Naturally aspirated 4.0L", "https://img.com/porsche.jpg", true, "518 HP");
    }

    @Test
    void testGetAllProducts() {
        when(productRepository.findAll()).thenReturn(Arrays.asList(product));

        List<ProductDto> list = productService.getAllProducts();

        assertEquals(1, list.size());
        assertEquals("Porsche 911 GT3 RS", list.get(0).getName());
    }

    @Test
    void testGetProductById_Success() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        ProductDto found = productService.getProductById(1L);

        assertNotNull(found);
        assertEquals("CAR-P911-GT3RS", found.getSku());
    }

    @Test
    void testGetProductById_NotFound() {
        when(productRepository.findById(999L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> productService.getProductById(999L));
    }

    @Test
    void testGetFeaturedProducts() {
        when(productRepository.findByFeaturedTrue()).thenReturn(Collections.singletonList(product));

        List<ProductDto> list = productService.getFeaturedProducts();

        assertEquals(1, list.size());
        assertTrue(list.get(0).getFeatured());
    }

    @Test
    void testGetProductsByCategory_Success() {
        when(categoryRepository.existsById(1L)).thenReturn(true);
        when(productRepository.findByCategoryId(1L)).thenReturn(Collections.singletonList(product));

        List<ProductDto> list = productService.getProductsByCategory(1L);

        assertEquals(1, list.size());
    }

    @Test
    void testGetProductsByCategory_NotFound() {
        when(categoryRepository.existsById(99L)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> productService.getProductsByCategory(99L));
    }

    @Test
    void testSearchProducts() {
        when(productRepository.searchProducts("Porsche")).thenReturn(Collections.singletonList(product));

        List<ProductDto> result = productService.searchProducts("Porsche");

        assertEquals(1, result.size());
        assertEquals("Porsche", result.get(0).getBrand());
    }

    @Test
    void testSearchProducts_EmptyQuery() {
        when(productRepository.findAll()).thenReturn(Collections.singletonList(product));

        List<ProductDto> result = productService.searchProducts("");

        assertEquals(1, result.size());
    }

    @Test
    void testCreateProduct_Success() {
        ProductRequest req = new ProductRequest("BMW M4", "BMW", 2024, 1L,
                new BigDecimal("80000.00"), 3, "CAR-BMW-M4", "Twin-Turbo", "https://img.com/m4.jpg", false, "503 HP");

        Product savedProduct = new Product(2L, "BMW M4", "BMW", 2024, category,
                new BigDecimal("80000.00"), 3, "CAR-BMW-M4", "Twin-Turbo", "https://img.com/m4.jpg", false, "503 HP");

        when(productRepository.existsBySku("CAR-BMW-M4")).thenReturn(false);
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenReturn(savedProduct);

        ProductDto created = productService.createProduct(req);

        assertNotNull(created);
        assertEquals("CAR-BMW-M4", created.getSku());
    }

    @Test
    void testCreateProduct_DuplicateSku() {
        ProductRequest req = new ProductRequest("BMW M4", "BMW", 2024, 1L,
                new BigDecimal("80000.00"), 3, "CAR-P911-GT3RS", "Twin-Turbo", "https://img.com/m4.jpg", false, "503 HP");

        when(productRepository.existsBySku("CAR-P911-GT3RS")).thenReturn(true);

        assertThrows(BadRequestException.class, () -> productService.createProduct(req));
    }

    @Test
    void testUpdateProduct_Success() {
        ProductRequest req = new ProductRequest("Porsche 911 GT3 RS Mk2", "Porsche", 2025, 1L,
                new BigDecimal("230000.00"), 5, "CAR-P911-GT3RS", "Updated desc", "https://img.com/porsche2.jpg", true, "525 HP");

        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenReturn(product);

        ProductDto updated = productService.updateProduct(1L, req);

        assertNotNull(updated);
        assertEquals("Porsche 911 GT3 RS Mk2", updated.getName());
    }

    @Test
    void testUpdateStock_Success() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenReturn(product);

        ProductDto updated = productService.updateStock(1L, 10);

        assertEquals(10, updated.getStockQuantity());
    }

    @Test
    void testUpdateStock_NegativeQuantity() {
        assertThrows(BadRequestException.class, () -> productService.updateStock(1L, -5));
    }

    @Test
    void testDeleteProduct_Success() {
        when(productRepository.existsById(1L)).thenReturn(true);
        doNothing().when(productRepository).deleteById(1L);

        assertDoesNotThrow(() -> productService.deleteProduct(1L));
        verify(productRepository, times(1)).deleteById(1L);
    }

    @Test
    void testDeleteProduct_NotFound() {
        when(productRepository.existsById(99L)).thenReturn(false);

        assertThrows(ResourceNotFoundException.class, () -> productService.deleteProduct(99L));
    }
}
