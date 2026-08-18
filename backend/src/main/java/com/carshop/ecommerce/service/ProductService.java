package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.ProductDto;
import com.carshop.ecommerce.dto.ProductRequest;
import com.carshop.ecommerce.entity.Category;
import com.carshop.ecommerce.entity.Product;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.CategoryRepository;
import com.carshop.ecommerce.repository.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class ProductService {

    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;

    public ProductService(ProductRepository productRepository, CategoryRepository categoryRepository) {
        this.productRepository = productRepository;
        this.categoryRepository = categoryRepository;
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getActiveProducts() {
        return productRepository.findByIsActiveTrue().stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getAllProductsAdmin() {
        return productRepository.findAll().stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public ProductDto getProductById(Long id) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
        return mapToDto(product);
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getActiveProductsByCategory(Long categoryId) {
        return productRepository.findByCategoryIdAndIsActiveTrue(categoryId).stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getFeaturedProducts() {
        return productRepository.findByFeaturedTrueAndIsActiveTrue().stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductDto> getActiveOilProducts() {
        return productRepository.findByIsOilTrueAndIsActiveTrue().stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ProductDto> searchActiveProducts(String query) {
        if (query == null || query.trim().isEmpty()) {
            return getActiveProducts();
        }
        return productRepository.searchActiveProducts(query.trim()).stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    @Transactional
    public ProductDto createProduct(ProductRequest request) {
        Category category = categoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        Product product = new Product();
        populateProductFromRequest(product, request, category);

        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto updateProduct(Long id, ProductRequest request) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));

        Category category = categoryRepository.findById(request.getCategoryId())
            .orElseThrow(() -> new ResourceNotFoundException("Category not found with ID: " + request.getCategoryId()));

        populateProductFromRequest(product, request, category);

        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto updateStock(Long id, Integer quantity) {
        if (quantity < 0) {
            throw new BadRequestException("Stock quantity cannot be negative");
        }
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));

        product.setStockQuantity(quantity);
        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public ProductDto toggleActive(Long id, Boolean isActive) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));

        product.setIsActive(isActive);
        return mapToDto(productRepository.save(product));
    }

    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + id));
        productRepository.delete(product);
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
        product.setFeatured(request.getFeatured() != null ? request.getFeatured() : false);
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
        return dto;
    }
}
