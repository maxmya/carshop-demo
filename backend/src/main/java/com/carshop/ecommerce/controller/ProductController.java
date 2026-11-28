package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.ApiResponse;
import com.carshop.ecommerce.dto.ProductDto;
import com.carshop.ecommerce.dto.ProductRequest;
import com.carshop.ecommerce.service.ProductService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class ProductController {

    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    // --- Public Customer Endpoints ---
    @GetMapping("/products")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getActiveProducts() {
        return ResponseEntity.ok(ApiResponse.ok("Products fetched successfully", productService.getActiveProducts()));
    }

    @GetMapping("/products/{id}")
    public ResponseEntity<ApiResponse<ProductDto>> getProductById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Product fetched successfully", productService.getProductById(id)));
    }

    @GetMapping("/products/search")
    public ResponseEntity<ApiResponse<List<ProductDto>>> searchProducts(@RequestParam(value = "q", defaultValue = "") String query) {
        return ResponseEntity.ok(ApiResponse.ok("Search results", productService.searchActiveProducts(query)));
    }

    @GetMapping("/products/category/{categoryId}")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getProductsByCategory(@PathVariable Long categoryId) {
        return ResponseEntity.ok(ApiResponse.ok("Category products fetched", productService.getActiveProductsByCategory(categoryId)));
    }

    @GetMapping("/products/featured")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getFeaturedProducts() {
        return ResponseEntity.ok(ApiResponse.ok("Featured products fetched", productService.getFeaturedProducts()));
    }

    @GetMapping("/products/oils")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getActiveOilProducts() {
        return ResponseEntity.ok(ApiResponse.ok("Oil products fetched", productService.getActiveOilProducts()));
    }

    @GetMapping("/products/vendor/{vendorId}")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getProductsByVendor(@PathVariable Long vendorId) {
        return ResponseEntity.ok(ApiResponse.ok("Vendor products fetched", productService.getActiveProductsByVendor(vendorId)));
    }

    // --- Vendor Self-Service Endpoints (own products only) ---
    @GetMapping("/vendor/products")
    @PreAuthorize("hasRole('VENDOR')")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getVendorProducts(Principal principal) {
        return ResponseEntity.ok(ApiResponse.ok("Vendor product catalog", productService.getVendorProducts(principal.getName())));
    }

    @PostMapping("/vendor/products")
    @PreAuthorize("hasRole('VENDOR')")
    public ResponseEntity<ApiResponse<ProductDto>> createVendorProduct(@Valid @RequestBody ProductRequest request, Principal principal) {
        ProductDto created = productService.createVendorProduct(principal.getName(), request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Product created successfully", created));
    }

    @PutMapping("/vendor/products/{id}")
    @PreAuthorize("hasRole('VENDOR')")
    public ResponseEntity<ApiResponse<ProductDto>> updateVendorProduct(@PathVariable Long id, @Valid @RequestBody ProductRequest request, Principal principal) {
        ProductDto updated = productService.updateVendorProduct(principal.getName(), id, request);
        return ResponseEntity.ok(ApiResponse.ok("Product updated successfully", updated));
    }

    @PatchMapping("/vendor/products/{id}/stock")
    @PreAuthorize("hasRole('VENDOR')")
    public ResponseEntity<ApiResponse<ProductDto>> updateVendorStock(@PathVariable Long id, @RequestBody Map<String, Integer> payload, Principal principal) {
        Integer quantity = payload.get("quantity");
        ProductDto updated = productService.updateVendorStock(principal.getName(), id, quantity != null ? quantity : 0);
        return ResponseEntity.ok(ApiResponse.ok("Stock updated successfully", updated));
    }

    @PatchMapping("/vendor/products/{id}/status")
    @PreAuthorize("hasRole('VENDOR')")
    public ResponseEntity<ApiResponse<ProductDto>> toggleVendorActive(@PathVariable Long id, @RequestBody Map<String, Boolean> payload, Principal principal) {
        Boolean isActive = payload.get("isActive");
        ProductDto updated = productService.toggleVendorActive(principal.getName(), id, isActive != null ? isActive : true);
        return ResponseEntity.ok(ApiResponse.ok("Product status updated successfully", updated));
    }

    @DeleteMapping("/vendor/products/{id}")
    @PreAuthorize("hasRole('VENDOR')")
    public ResponseEntity<ApiResponse<Void>> deleteVendorProduct(@PathVariable Long id, Principal principal) {
        productService.deleteVendorProduct(principal.getName(), id);
        return ResponseEntity.ok(ApiResponse.ok("Product deleted successfully", null));
    }

    // --- Admin Protected Endpoints ---
    @GetMapping("/admin/products")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getAllProductsAdmin() {
        return ResponseEntity.ok(ApiResponse.ok("Admin product catalog", productService.getAllProductsAdmin()));
    }

    @GetMapping("/admin/products/low-stock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ProductDto>>> getLowStockProducts(
            @RequestParam(value = "threshold", required = false) Integer threshold) {
        return ResponseEntity.ok(ApiResponse.ok("Low-stock products", productService.getLowStockProducts(threshold)));
    }

    @PostMapping("/products")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDto>> createProduct(@Valid @RequestBody ProductRequest request) {
        ProductDto created = productService.createProduct(request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Product created successfully", created));
    }

    @PutMapping("/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDto>> updateProduct(@PathVariable Long id, @Valid @RequestBody ProductRequest request) {
        ProductDto updated = productService.updateProduct(id, request);
        return ResponseEntity.ok(ApiResponse.ok("Product updated successfully", updated));
    }

    @PatchMapping("/products/{id}/stock")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDto>> updateStock(@PathVariable Long id, @RequestBody Map<String, Integer> payload) {
        Integer quantity = payload.get("quantity");
        ProductDto updated = productService.updateStock(id, quantity != null ? quantity : 0);
        return ResponseEntity.ok(ApiResponse.ok("Stock updated successfully", updated));
    }

    @PatchMapping("/products/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDto>> toggleActive(@PathVariable Long id, @RequestBody Map<String, Boolean> payload) {
        Boolean isActive = payload.get("isActive");
        ProductDto updated = productService.toggleActive(id, isActive != null ? isActive : true);
        return ResponseEntity.ok(ApiResponse.ok("Product status updated successfully", updated));
    }

    @DeleteMapping("/products/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Void>> deleteProduct(@PathVariable Long id) {
        productService.deleteProduct(id);
        return ResponseEntity.ok(ApiResponse.ok("Product deleted successfully", null));
    }
}
