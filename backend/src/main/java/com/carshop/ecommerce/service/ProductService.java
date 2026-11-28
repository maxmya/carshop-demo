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
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final VendorRepository vendorRepository;

    public ProductService(ProductRepository productRepository,
                          CategoryRepository categoryRepository,
                          VendorRepository vendorRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
        this.vendorRepository = vendorRepository;
    }

    // --- Public catalog (house products + products of APPROVED vendors only) ---

    @Transactional(readOnly = true)
    public List<ProductDto> getActiveProducts() {
        return toPublicDtos(productRepository.findByIsActiveTrue());
    }

    @Transactional(readOnly = true)
    public ProductDto getProductById(Long id) {
        Product product = productRepository.findById(id)
            .filter(this::isPubliclyVisible)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
        return mapToDto(product);
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getActiveProductsByCategory(Long categoryId) {
        return toPublicDtos(productRepository.findByCategoryIdAndIsActiveTrue(categoryId));
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getFeaturedProducts() {
        return toPublicDtos(productRepository.findByFeaturedTrueAndIsActiveTrue());
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getActiveOilProducts() {
        return toPublicDtos(productRepository.findByIsOilTrueAndIsActiveTrue());
    }

    @Transactional(readOnly = true)
    public List<ProductDto> searchActiveProducts(String query) {
        if (query == null || query.trim().isEmpty()) {
            return getActiveProducts();
        }
        return toPublicDtos(productRepository.searchActiveProducts(query.trim()));
    }

    /** Public storefront of a single vendor; 404 unless the vendor exists and is APPROVED. */
    @Transactional(readOnly = true)
    public List<ProductDto> getActiveProductsByVendor(Long vendorId) {
        vendorRepository.findById(vendorId)
            .filter(v -> v.getStatus() == VendorStatus.APPROVED)
            .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with ID: " + vendorId));
        return productRepository.findByVendorIdAndIsActiveTrue(vendorId).stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    // --- Admin ---

    @Transactional(readOnly = true)
    public List<ProductDto> getAllProductsAdmin() {
        return productRepository.findAll().stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    /** Default stock level at which a product shows up in the low-stock report. */
    public static final int DEFAULT_LOW_STOCK_THRESHOLD = 5;

    /** Active products whose stock is at or below {@code threshold}, lowest stock first. */
    @Transactional(readOnly = true)
    public List<ProductDto> getLowStockProducts(Integer threshold) {
        int limit = threshold == null ? DEFAULT_LOW_STOCK_THRESHOLD : threshold;
        if (limit < 0) {
            throw new BadRequestException("Threshold must be zero or more");
        }
        return productRepository.findByIsActiveTrueAndStockQuantityLessThanEqualOrderByStockQuantityAsc(limit).stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    @Transactional
    public ProductDto createProduct(ProductRequest request) {
        Category category = findCategory(request.getCategoryId());

        Product product = new Product();
        populateProductFromRequest(product, request, category);
        product.setFeatured(request.getFeatured() != null ? request.getFeatured() : false);
        if (request.getVendorId() != null) {
            product.setVendor(findVendor(request.getVendorId()));
        }

        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto updateProduct(Long id, ProductRequest request) {
        Product product = findProduct(id);
        Category category = findCategory(request.getCategoryId());

        populateProductFromRequest(product, request, category);
        product.setFeatured(request.getFeatured() != null ? request.getFeatured() : false);
        // A null vendorId keeps the current owner, so existing admin clients do not detach vendors.
        if (request.getVendorId() != null) {
            product.setVendor(findVendor(request.getVendorId()));
        }

        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto updateStock(Long id, Integer quantity) {
        validateStock(quantity);
        Product product = findProduct(id);

        product.setStockQuantity(quantity);
        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto toggleActive(Long id, Boolean isActive) {
        Product product = findProduct(id);

        product.setIsActive(isActive);
        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(Long id) {
        productRepository.delete(findProduct(id));
    }

    // --- Vendor self-service (own products only, APPROVED vendors only) ---

    @Transactional(readOnly = true)
    public List<ProductDto> getVendorProducts(String username) {
        Vendor vendor = requireApprovedVendor(username);
        return productRepository.findByVendorIdOrderByCreatedAtDesc(vendor.getId()).stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    @Transactional
    public ProductDto createVendorProduct(String username, ProductRequest request) {
        Vendor vendor = requireApprovedVendor(username);
        Category category = findCategory(request.getCategoryId());

        Product product = new Product();
        populateProductFromRequest(product, request, category);
        product.setFeatured(false); // featuring is an admin decision
        product.setVendor(vendor);

        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto updateVendorProduct(String username, Long id, ProductRequest request) {
        Vendor vendor = requireApprovedVendor(username);
        Product product = findVendorProduct(vendor, id);
        Category category = findCategory(request.getCategoryId());

        // featured and vendor are intentionally left untouched
        populateProductFromRequest(product, request, category);

        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto updateVendorStock(String username, Long id, Integer quantity) {
        validateStock(quantity);
        Vendor vendor = requireApprovedVendor(username);
        Product product = findVendorProduct(vendor, id);

        product.setStockQuantity(quantity);
        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto toggleVendorActive(String username, Long id, Boolean isActive) {
        Vendor vendor = requireApprovedVendor(username);
        Product product = findVendorProduct(vendor, id);

        product.setIsActive(isActive);
        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public void deleteVendorProduct(String username, Long id) {
        Vendor vendor = requireApprovedVendor(username);
        productRepository.delete(findVendorProduct(vendor, id));
    }

    // --- Helpers ---

    private Vendor requireApprovedVendor(String username) {
        Vendor vendor = vendorRepository.findByUserUsername(username)
            .orElseThrow(() -> new AccessDeniedException("No vendor account is linked to this user"));
        if (vendor.getStatus() != VendorStatus.APPROVED) {
            throw new AccessDeniedException("Vendor account is not approved (status: " + vendor.getStatus() + ")");
        }
        return vendor;
    }

    /** Looks up a product owned by the vendor; other vendors' and house products are reported as not found. */
    private Product findVendorProduct(Vendor vendor, Long id) {
        return productRepository.findByIdAndVendorId(id, vendor.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
    }

    private Product findProduct(Long id) {
        return productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
    }

    private Category findCategory(Long categoryId) {
        return categoryRepository.findById(categoryId)
            .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + categoryId));
    }

    private Vendor findVendor(Long vendorId) {
        return vendorRepository.findById(vendorId)
            .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with ID: " + vendorId));
    }

    private void validateStock(Integer quantity) {
        if (quantity == null || quantity < 0) {
            throw new BadRequestException("Stock quantity cannot be negative");
        }
    }

    private boolean isPubliclyVisible(Product product) {
        Vendor vendor = product.getVendor();
        return vendor == null || vendor.getStatus() == VendorStatus.APPROVED;
    }

    private List<ProductDto> toPublicDtos(List<Product> products) {
        return products.stream()
            .filter(this::isPubliclyVisible)
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    private void populateProductFromRequest(Product product, ProductRequest request, Category category) {
        product.setName(request.getName().trim());
        product.setNameAr(request.getNameAr() != null ? request.getNameAr().trim() : request.getName().trim());
        product.setDescription(request.getDescription());
        product.setPrice(request.getPrice());
        product.setImageUrl(request.getImageUrl());
        product.setCategory(category);
        product.setBrand(request.getBrand());
        product.setPartNumber(request.getPartNumber());
        product.setOemNumber(request.getOemNumber());
        product.setStockQuantity(request.getStockQuantity() != null ? request.getStockQuantity() : 0);
        product.setIsActive(request.getIsActive() != null ? request.getIsActive() : true);
        product.setIsOil(request.getIsOil() != null ? request.getIsOil() : false);
        product.setOilViscosity(request.getOilViscosity());
        product.setOilPackageSize(request.getOilPackageSize());
        product.setSpecifications(request.getSpecifications());
    }

    public ProductDto mapToDto(Product product) {
        ProductDto dto = new ProductDto();
        dto.setId(product.getId());
        dto.setName(product.getName());
        dto.setNameAr(product.getNameAr());
        dto.setDescription(product.getDescription());
        dto.setPrice(product.getPrice());
        dto.setImageUrl(product.getImageUrl());
        dto.setCategoryId(product.getCategory().getId());
        dto.setCategoryName(product.getCategory().getName());
        dto.setCategoryNameAr(product.getCategory().getNameAr());
        dto.setBrand(product.getBrand());
        dto.setPartNumber(product.getPartNumber());
        dto.setOemNumber(product.getOemNumber());
        dto.setStockQuantity(product.getStockQuantity());
        dto.setIsActive(product.getIsActive());
        dto.setIsOil(product.getIsOil());
        dto.setOilViscosity(product.getOilViscosity());
        dto.setOilPackageSize(product.getOilPackageSize());
        dto.setFeatured(product.getFeatured());
        dto.setSpecifications(product.getSpecifications());
        Vendor vendor = product.getVendor();
        if (vendor != null) {
            dto.setVendorId(vendor.getId());
            dto.setVendorName(vendor.getStoreName());
            dto.setVendorSlug(vendor.getSlug());
        }
        return dto;
    }
}
