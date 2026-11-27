package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.AdminVendorSummaryDto;
import com.carshop.ecommerce.entity.Order;
import com.carshop.ecommerce.entity.Product;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.entity.Vendor;
import com.carshop.ecommerce.entity.VendorStatus;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.OrderRepository;
import com.carshop.ecommerce.repository.ProductRepository;
import com.carshop.ecommerce.repository.VendorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.stream.Collectors;

@Service
public class AdminVendorService {

    private final VendorRepository vendorRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;

    public AdminVendorService(VendorRepository vendorRepository,
                              ProductRepository productRepository,
                              OrderRepository orderRepository) {
        this.vendorRepository = vendorRepository;
        this.productRepository = productRepository;
        this.orderRepository = orderRepository;
    }

    /** All vendors newest first, optionally filtered by status. */
    @Transactional(readOnly = true)
    public List<AdminVendorSummaryDto> getVendors(VendorStatus status) {
        List<Vendor> vendors;
        if (status == null) {
            vendors = vendorRepository.findAllByOrderByCreatedAtDesc();
        } else {
            vendors = vendorRepository.findByStatus(status).stream()
                .sorted(Comparator.comparing(Vendor::getCreatedAt,
                    Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());
        }
        return vendors.stream().map(this::toSummary).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public AdminVendorSummaryDto getVendor(Long id) {
        return toSummary(findVendor(id));
    }

    /**
     * Changes a vendor's status. Suspending also deactivates every product the vendor owns;
     * re-approving does not reactivate them automatically (the vendor or admin re-enables them).
     */
    @Transactional
    public AdminVendorSummaryDto updateStatus(Long id, VendorStatus status) {
        if (status == null) {
            throw new BadRequestException("Status is required");
        }
        Vendor vendor = findVendor(id);
        vendor.setStatus(status);
        Vendor saved = vendorRepository.save(vendor);

        if (status == VendorStatus.SUSPENDED) {
            List<Product> products = productRepository.findByVendorIdOrderByCreatedAtDesc(id);
            List<Product> toDeactivate = products.stream()
                .filter(p -> !Boolean.FALSE.equals(p.getIsActive()))
                .collect(Collectors.toList());
            toDeactivate.forEach(p -> p.setIsActive(false));
            if (!toDeactivate.isEmpty()) {
                productRepository.saveAll(toDeactivate);
            }
        }
        return toSummary(saved);
    }

    private Vendor findVendor(Long id) {
        return vendorRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with ID: " + id));
    }

    private AdminVendorSummaryDto toSummary(Vendor v) {
        AdminVendorSummaryDto dto = new AdminVendorSummaryDto();
        dto.setId(v.getId());
        dto.setStoreName(v.getStoreName());
        dto.setStoreNameAr(v.getStoreNameAr());
        dto.setSlug(v.getSlug());
        dto.setDescription(v.getDescription());
        dto.setPhone(v.getPhone());
        dto.setLogoUrl(v.getLogoUrl());
        dto.setStatus(v.getStatus());
        dto.setCreatedAt(v.getCreatedAt());
        dto.setUpdatedAt(v.getUpdatedAt());

        User user = v.getUser();
        if (user != null) {
            dto.setUserId(user.getId());
            dto.setUsername(user.getUsername());
            dto.setEmail(user.getEmail());
        }

        dto.setProductCount(productRepository.countByVendorId(v.getId()));
        dto.setOrderItemCount(countOrderItems(v.getId()));
        return dto;
    }

    private long countOrderItems(Long vendorId) {
        List<Order> orders = orderRepository.findOrdersContainingVendorItems(vendorId);
        return orders.stream()
            .filter(o -> o.getItems() != null)
            .flatMap(o -> o.getItems().stream())
            .filter(i -> i.getVendor() != null && Objects.equals(i.getVendor().getId(), vendorId))
            .count();
    }
}
