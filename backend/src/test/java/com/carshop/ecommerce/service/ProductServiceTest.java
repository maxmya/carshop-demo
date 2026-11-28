package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.ProductDto;
import com.carshop.ecommerce.dto.ProductRequest;
import com.carshop.ecommerce.entity.Category;
import com.carshop.ecommerce.entity.Product;
import com.carshop.ecommerce.entity.Vendor;
import com.carshop.ecommerce.entity.VendorStatus;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.CategoryRepository;
import com.carshop.ecommerce.repository.ProductRepository;
import com.carshop.ecommerce.repository.VendorRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import org.springframework.security.access.AccessDeniedException;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoryRepository categoryRepository;

    @Mock
    private VendorRepository vendorRepository;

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
    void getLowStockProducts_UsesDefaultThreshold() {
        product.setStockQuantity(2);
        when(productRepository.findByIsActiveTrueAndStockQuantityLessThanEqualOrderByStockQuantityAsc(5))
            .thenReturn(List.of(product));

        List<ProductDto> list = productService.getLowStockProducts(null);

        assertEquals(1, list.size());
        assertEquals(Integer.valueOf(2), list.get(0).getStockQuantity());
    }

    @Test
    void getLowStockProducts_RejectsNegativeThreshold() {
        assertThrows(BadRequestException.class, () -> productService.getLowStockProducts(-1));
        verifyNoInteractions(productRepository);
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

    // --- Vendor support ---

    private Vendor vendor(Long id, String slug, VendorStatus status) {
        Vendor v = new Vendor();
        v.setId(id);
        v.setStoreName("Store " + slug);
        v.setSlug(slug);
        v.setStatus(status);
        return v;
    }

    private Product vendorProduct(Long id, Vendor owner) {
        Product p = new Product();
        p.setId(id);
        p.setName("Vendor part " + id);
        p.setPrice(new BigDecimal("100.00"));
        p.setStockQuantity(5);
        p.setIsActive(true);
        p.setFeatured(false);
        p.setCategory(category);
        p.setVendor(owner);
        return p;
    }

    private ProductRequest request() {
        ProductRequest req = new ProductRequest();
        req.setName("Vendor Brake Disc");
        req.setCategoryId(1L);
        req.setPrice(new BigDecimal("450.00"));
        req.setStockQuantity(7);
        return req;
    }

    @Test
    void mapToDto_HouseProduct_HasNullVendorFields() {
        ProductDto dto = productService.mapToDto(product);

        assertNull(dto.getVendorId());
        assertNull(dto.getVendorName());
        assertNull(dto.getVendorSlug());
    }

    @Test
    void mapToDto_VendorProduct_ExposesVendorFields() {
        Vendor v = vendor(5L, "acme", VendorStatus.APPROVED);

        ProductDto dto = productService.mapToDto(vendorProduct(20L, v));

        assertEquals(5L, dto.getVendorId());
        assertEquals("Store acme", dto.getVendorName());
        assertEquals("acme", dto.getVendorSlug());
    }

    @Test
    void publicCatalog_ExcludesNonApprovedVendorProducts() {
        Product approved = vendorProduct(20L, vendor(5L, "ok", VendorStatus.APPROVED));
        Product pending = vendorProduct(21L, vendor(6L, "pending", VendorStatus.PENDING));
        Product suspended = vendorProduct(22L, vendor(7L, "suspended", VendorStatus.SUSPENDED));
        List<Product> all = List.of(product, approved, pending, suspended);
        when(productRepository.findByIsActiveTrue()).thenReturn(all);
        when(productRepository.findByCategoryIdAndIsActiveTrue(1L)).thenReturn(all);
        when(productRepository.findByFeaturedTrueAndIsActiveTrue()).thenReturn(all);
        when(productRepository.findByIsOilTrueAndIsActiveTrue()).thenReturn(all);
        when(productRepository.searchActiveProducts("x")).thenReturn(all);

        List<List<ProductDto>> results = List.of(
            productService.getActiveProducts(),
            productService.getActiveProductsByCategory(1L),
            productService.getFeaturedProducts(),
            productService.getActiveOilProducts(),
            productService.searchActiveProducts("x"));

        for (List<ProductDto> list : results) {
            assertEquals(List.of(10L, 20L), list.stream().map(ProductDto::getId).toList());
        }
    }

    @Test
    void getProductById_SuspendedVendorProduct_NotFound() {
        Product p = vendorProduct(22L, vendor(7L, "suspended", VendorStatus.SUSPENDED));
        when(productRepository.findById(22L)).thenReturn(Optional.of(p));

        assertThrows(ResourceNotFoundException.class, () -> productService.getProductById(22L));
    }

    @Test
    void getActiveProductsByVendor_Approved_ReturnsProducts() {
        Vendor v = vendor(5L, "acme", VendorStatus.APPROVED);
        when(vendorRepository.findById(5L)).thenReturn(Optional.of(v));
        when(productRepository.findByVendorIdAndIsActiveTrue(5L)).thenReturn(List.of(vendorProduct(20L, v)));

        List<ProductDto> list = productService.getActiveProductsByVendor(5L);

        assertEquals(1, list.size());
        assertEquals(5L, list.get(0).getVendorId());
    }

    @Test
    void getActiveProductsByVendor_NotApproved_NotFound() {
        when(vendorRepository.findById(6L)).thenReturn(Optional.of(vendor(6L, "p", VendorStatus.PENDING)));

        assertThrows(ResourceNotFoundException.class, () -> productService.getActiveProductsByVendor(6L));
        verify(productRepository, never()).findByVendorIdAndIsActiveTrue(any());
    }

    @Test
    void getVendorProducts_ReturnsOwnProducts() {
        Vendor v = vendor(5L, "acme", VendorStatus.APPROVED);
        when(vendorRepository.findByUserUsername("acme")).thenReturn(Optional.of(v));
        when(productRepository.findByVendorIdOrderByCreatedAtDesc(5L)).thenReturn(List.of(vendorProduct(20L, v)));

        List<ProductDto> list = productService.getVendorProducts("acme");

        assertEquals(1, list.size());
    }

    @Test
    void vendorMethods_NoVendorAccount_AccessDenied() {
        when(vendorRepository.findByUserUsername("bob")).thenReturn(Optional.empty());

        assertThrows(AccessDeniedException.class, () -> productService.getVendorProducts("bob"));
    }

    @Test
    void vendorMethods_PendingOrSuspendedVendor_AccessDenied() {
        when(vendorRepository.findByUserUsername("pending"))
            .thenReturn(Optional.of(vendor(6L, "pending", VendorStatus.PENDING)));
        when(vendorRepository.findByUserUsername("suspended"))
            .thenReturn(Optional.of(vendor(7L, "suspended", VendorStatus.SUSPENDED)));

        assertThrows(AccessDeniedException.class, () -> productService.createVendorProduct("pending", request()));
        assertThrows(AccessDeniedException.class, () -> productService.updateVendorStock("suspended", 20L, 3));
        verify(productRepository, never()).save(any());
    }

    @Test
    void createVendorProduct_AssignsVendorAndIgnoresFeatured() {
        Vendor v = vendor(5L, "acme", VendorStatus.APPROVED);
        ProductRequest req = request();
        req.setFeatured(true);
        req.setVendorId(99L);
        when(vendorRepository.findByUserUsername("acme")).thenReturn(Optional.of(v));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        ProductDto dto = productService.createVendorProduct("acme", req);

        ArgumentCaptor<Product> saved = ArgumentCaptor.forClass(Product.class);
        verify(productRepository).save(saved.capture());
        assertSame(v, saved.getValue().getVendor());
        assertFalse(saved.getValue().getFeatured());
        assertEquals(5L, dto.getVendorId());
        verify(vendorRepository, never()).findById(any());
    }

    @Test
    void updateVendorProduct_Own_UpdatesAndKeepsFeatured() {
        Vendor v = vendor(5L, "acme", VendorStatus.APPROVED);
        Product own = vendorProduct(20L, v);
        own.setFeatured(true);
        ProductRequest req = request();
        req.setFeatured(false);
        when(vendorRepository.findByUserUsername("acme")).thenReturn(Optional.of(v));
        when(productRepository.findByIdAndVendorId(20L, 5L)).thenReturn(Optional.of(own));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(productRepository.save(own)).thenReturn(own);

        productService.updateVendorProduct("acme", 20L, req);

        assertEquals("Vendor Brake Disc", own.getName());
        assertTrue(own.getFeatured());
        assertSame(v, own.getVendor());
    }

    @Test
    void vendorMethods_OtherVendorOrHouseProduct_NotFound() {
        Vendor v = vendor(5L, "acme", VendorStatus.APPROVED);
        when(vendorRepository.findByUserUsername("acme")).thenReturn(Optional.of(v));
        // product 10 is a house product, 30 belongs to another vendor: neither is owned by vendor 5
        when(productRepository.findByIdAndVendorId(any(), eq(5L))).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> productService.updateVendorProduct("acme", 10L, request()));
        assertThrows(ResourceNotFoundException.class, () -> productService.updateVendorStock("acme", 30L, 4));
        assertThrows(ResourceNotFoundException.class, () -> productService.toggleVendorActive("acme", 30L, false));
        assertThrows(ResourceNotFoundException.class, () -> productService.deleteVendorProduct("acme", 10L));
        verify(productRepository, never()).save(any());
        verify(productRepository, never()).delete(any());
    }

    @Test
    void updateVendorStock_Own_Success() {
        Vendor v = vendor(5L, "acme", VendorStatus.APPROVED);
        Product own = vendorProduct(20L, v);
        when(vendorRepository.findByUserUsername("acme")).thenReturn(Optional.of(v));
        when(productRepository.findByIdAndVendorId(20L, 5L)).thenReturn(Optional.of(own));
        when(productRepository.save(own)).thenReturn(own);

        productService.updateVendorStock("acme", 20L, 42);

        assertEquals(42, own.getStockQuantity());
    }

    @Test
    void updateVendorStock_Negative_ThrowsBadRequest() {
        assertThrows(BadRequestException.class, () -> productService.updateVendorStock("acme", 20L, -1));
    }

    @Test
    void toggleVendorActive_Own_Success() {
        Vendor v = vendor(5L, "acme", VendorStatus.APPROVED);
        Product own = vendorProduct(20L, v);
        when(vendorRepository.findByUserUsername("acme")).thenReturn(Optional.of(v));
        when(productRepository.findByIdAndVendorId(20L, 5L)).thenReturn(Optional.of(own));
        when(productRepository.save(own)).thenReturn(own);

        productService.toggleVendorActive("acme", 20L, false);

        assertFalse(own.getIsActive());
    }

    @Test
    void deleteVendorProduct_Own_Success() {
        Vendor v = vendor(5L, "acme", VendorStatus.APPROVED);
        Product own = vendorProduct(20L, v);
        when(vendorRepository.findByUserUsername("acme")).thenReturn(Optional.of(v));
        when(productRepository.findByIdAndVendorId(20L, 5L)).thenReturn(Optional.of(own));

        productService.deleteVendorProduct("acme", 20L);

        verify(productRepository).delete(own);
    }

    @Test
    void createProduct_Admin_CanAssignVendorAndFeature() {
        Vendor v = vendor(5L, "acme", VendorStatus.APPROVED);
        ProductRequest req = request();
        req.setVendorId(5L);
        req.setFeatured(true);
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(vendorRepository.findById(5L)).thenReturn(Optional.of(v));
        when(productRepository.save(any(Product.class))).thenAnswer(inv -> inv.getArgument(0));

        ProductDto dto = productService.createProduct(req);

        assertEquals(5L, dto.getVendorId());
        assertTrue(dto.getFeatured());
    }

    @Test
    void updateProduct_Admin_NullVendorIdKeepsOwner() {
        Vendor v = vendor(5L, "acme", VendorStatus.APPROVED);
        Product owned = vendorProduct(20L, v);
        when(productRepository.findById(20L)).thenReturn(Optional.of(owned));
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(category));
        when(productRepository.save(owned)).thenReturn(owned);

        productService.updateProduct(20L, request());

        assertSame(v, owned.getVendor());
    }
}
