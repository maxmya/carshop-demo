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
        category = new Category("Oils & Lubricants", "الزيوت والشحومات", "Oils description", "oil-icon");
        category.setId(1L);

        product = new Product();
        product.setId(10L);
        product.setName("Motul 300V 5W-40");
        product.setNameAr("زيت موتول 300V");
        product.setPrice(new BigDecimal("1200.00"));
        product.setStockQuantity(15);
        product.setIsActive(true);
        product.setIsOil(true);
        product.setOilViscosity("5W-40");
        product.setOilPackageSize("5L");
        product.setPartNumber("MOT-300V-5L");
        product.setCategory(category);
    }

    @Test
    void getActiveProducts_ReturnsOnlyActive() {
        when(productRepository.findByIsActiveTrue()).thenReturn(List.of(product));

        List<ProductDto> list = productService.getActiveProducts();

        assertEquals(1, list.size());
        assertEquals("Motul 300V 5W-40", list.get(0).getName());
        assertTrue(list.get(0).getIsOil());
        assertEquals("5W-40", list.get(0).getOilViscosity());
    }

    @Test
    void getAllProductsAdmin_ReturnsAll() {
        when(productRepository.findAll()).thenReturn(List.of(product));

        List<ProductDto> list = productService.getAllProductsAdmin();

        assertEquals(1, list.size());
    }

    @Test
    void getProductById_Found() {
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));

        ProductDto dto = productService.getProductById(10L);

        assertNotNull(dto);
        assertEquals(10L, dto.getId());
    }

    @Test
    void getProductById_NotFound_ThrowsException() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> productService.getProductById(99L));
    }

    @Test
    void getActiveProductsByCategory_ReturnsList() {
        when(productRepository.findByCategoryIdAndIsActiveTrue(1L)).thenReturn(List.of(product));

        List<ProductDto> list = productService.getActiveProductsByCategory(1L);

        assertEquals(1, list.size());
    }

    @Test
    void getFeaturedProducts_ReturnsList() {
        when(productRepository.findByFeaturedTrueAndIsActiveTrue()).thenReturn(List.of(product));

        List<ProductDto> list = productService.getFeaturedProducts();

        assertEquals(1, list.size());
    }

    @Test
    void getActiveOilProducts_ReturnsList() {
        when(productRepository.findByIsOilTrueAndIsActiveTrue()).thenReturn(List.of(product));

        List<ProductDto> list = productService.getActiveOilProducts();

        assertEquals(1, list.size());
    }

    @Test
    void searchActiveProducts_ReturnsMatches() {
        when(productRepository.searchActiveProducts("5W-40")).thenReturn(List.of(product));

        List<ProductDto> list = productService.searchActiveProducts("5W-40");

        assertEquals(1, list.size());
        assertEquals("MOT-300V-5L", list.get(0).getPartNumber());
    }

    @Test
    void searchActiveProducts_EmptyQuery_ReturnsAllActive() {
        when(productRepository.findByIsActiveTrue()).thenReturn(List.of(product));

        List<ProductDto> list = productService.searchActiveProducts("");

        assertEquals(1, list.size());
    }

    @Test
    void createProduct_Success() {
        ProductRequest req = new ProductRequest();
        req.setName("Motul 300V 5W-40");
        req.setCategoryId(1L);
        req.setPrice(new BigDecimal("1200.00"));
        req.setStockQuantity(15);
        req.setIsOil(true);
        req.setOilViscosity("5W-40");

        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenReturn(product);

        ProductDto created = productService.createProduct(req);

        assertNotNull(created);
        assertEquals(10L, created.getId());
        verify(productRepository).save(any(Product.class));
    }

    @Test
    void updateProduct_Success() {
        ProductRequest req = new ProductRequest();
        req.setName("Motul Updated");
        req.setCategoryId(1L);
        req.setPrice(new BigDecimal("1300.00"));
        req.setStockQuantity(20);

        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenReturn(product);

        ProductDto updated = productService.updateProduct(10L, req);

        assertNotNull(updated);
        verify(productRepository).save(product);
    }

    @Test
    void updateStock_Success() {
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenReturn(product);

        ProductDto dto = productService.updateStock(10L, 50);

        assertNotNull(dto);
        assertEquals(50, product.getStockQuantity());
    }

    @Test
    void updateStock_Negative_ThrowsException() {
        assertThrows(BadRequestException.class, () -> productService.updateStock(10L, -5));
    }

    @Test
    void toggleActive_Success() {
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));
        when(productRepository.save(any(Product.class))).thenReturn(product);

        ProductDto dto = productService.toggleActive(10L, false);

        assertNotNull(dto);
        assertFalse(product.getIsActive());
    }

    @Test
    void deleteProduct_Success() {
        when(productRepository.findById(10L)).thenReturn(Optional.of(product));

        productService.deleteProduct(10L);

        verify(productRepository).delete(product);
    }
}
