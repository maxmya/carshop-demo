package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.VendorDto;
import com.carshop.ecommerce.dto.VendorProfileRequest;
import com.carshop.ecommerce.entity.Vendor;
import com.carshop.ecommerce.entity.VendorStatus;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.exception.UnauthorizedException;
import com.carshop.ecommerce.repository.VendorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

@Service
public class VendorService {

    static final String FALLBACK_SLUG = "store";
    private static final int MAX_BASE_SLUG_LENGTH = 200;

    private final VendorRepository vendorRepository;

    public VendorService(VendorRepository vendorRepository) {
        this.vendorRepository = vendorRepository;
    }

    @Transactional(readOnly = true)
    public VendorDto getProfile(String username) {
        return VendorDto.fromEntity(findByUsername(username));
    }

    @Transactional
    public VendorDto updateProfile(String username, VendorProfileRequest request) {
        Vendor vendor = findByUsername(username);
        // The slug is intentionally left untouched so public store URLs stay stable after a rename.
        vendor.setStoreName(request.getStoreName().trim());
        vendor.setStoreNameAr(trimToNull(request.getStoreNameAr()));
        vendor.setDescription(trimToNull(request.getDescription()));
        vendor.setPhone(trimToNull(request.getPhone()));
        vendor.setLogoUrl(trimToNull(request.getLogoUrl()));
        return VendorDto.fromEntity(vendorRepository.save(vendor));
    }

    @Transactional(readOnly = true)
    public List<VendorDto> getApprovedVendors() {
        return vendorRepository.findByStatus(VendorStatus.APPROVED).stream()
            .map(VendorDto::fromEntity)
            .toList();
    }

    @Transactional(readOnly = true)
    public VendorDto getApprovedVendorBySlug(String slug) {
        return vendorRepository.findBySlug(slug)
            .filter(v -> v.getStatus() == VendorStatus.APPROVED)
            .map(VendorDto::fromEntity)
            .orElseThrow(() -> new ResourceNotFoundException("Vendor not found: " + slug));
    }

    /**
     * Resolves the vendor owned by the given user and ensures it may operate (sell / manage listings).
     *
     * @throws UnauthorizedException when the user has no vendor account
     * @throws BadRequestException   when the vendor is PENDING approval or SUSPENDED
     */
    @Transactional(readOnly = true)
    public Vendor requireApprovedVendor(String username) {
        Vendor vendor = vendorRepository.findByUserUsername(username)
            .orElseThrow(() -> new UnauthorizedException("Vendor account not found"));
        if (vendor.getStatus() == VendorStatus.PENDING) {
            throw new BadRequestException("Vendor account is pending approval");
        }
        if (vendor.getStatus() == VendorStatus.SUSPENDED) {
            throw new BadRequestException("Vendor account is suspended");
        }
        if (vendor.getStatus() != VendorStatus.APPROVED) {
            throw new BadRequestException("Vendor account is not approved");
        }
        return vendor;
    }

    /**
     * Builds a URL-safe slug from the store name, appending "-2", "-3", ... until it is not taken.
     */
    @Transactional(readOnly = true)
    public String generateUniqueSlug(String storeName) {
        String base = slugify(storeName);
        String candidate = base;
        int suffix = 2;
        while (vendorRepository.existsBySlug(candidate)) {
            candidate = base + "-" + suffix++;
        }
        return candidate;
    }

    static String slugify(String input) {
        if (input == null) {
            return FALLBACK_SLUG;
        }
        String slug = Normalizer.normalize(input, Normalizer.Form.NFD)
            .replaceAll("\\p{M}+", "")
            .toLowerCase(Locale.ROOT)
            .replaceAll("[^a-z0-9]+", "-")
            .replaceAll("(^-+|-+$)", "");
        if (slug.length() > MAX_BASE_SLUG_LENGTH) {
            slug = slug.substring(0, MAX_BASE_SLUG_LENGTH).replaceAll("-+$", "");
        }
        // Non-Latin names (e.g. Arabic-only) produce nothing usable; fall back to a generic base.
        return slug.isEmpty() ? FALLBACK_SLUG : slug;
    }

    private Vendor findByUsername(String username) {
        return vendorRepository.findByUserUsername(username)
            .orElseThrow(() -> new UnauthorizedException("Vendor account not found"));
    }

    private static String trimToNull(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }
}
