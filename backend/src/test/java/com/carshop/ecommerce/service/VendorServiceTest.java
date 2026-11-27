package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.VendorDto;
import com.carshop.ecommerce.dto.VendorProfileRequest;
import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.entity.Vendor;
import com.carshop.ecommerce.entity.VendorStatus;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.exception.UnauthorizedException;
import com.carshop.ecommerce.repository.VendorRepository;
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
class VendorServiceTest {

    @Mock
    private VendorRepository vendorRepository;

    @InjectMocks
    private VendorService vendorService;

    private Vendor vendor;

    @BeforeEach
    void setUp() {
        User user = new User("parts", "parts@shop.com", "encoded", "Parts Owner", Role.ROLE_VENDOR);
        user.setId(5L);
        vendor = new Vendor();
        vendor.setId(10L);
        vendor.setUser(user);
        vendor.setStoreName("Cairo Parts");
        vendor.setSlug("cairo-parts");
        vendor.setStatus(VendorStatus.APPROVED);
    }

    @Test
    void requireApprovedVendor_Approved_ReturnsVendor() {
        when(vendorRepository.findByUserUsername("parts")).thenReturn(Optional.of(vendor));

        assertSame(vendor, vendorService.requireApprovedVendor("parts"));
    }

    @Test
    void requireApprovedVendor_Missing_ThrowsUnauthorized() {
        when(vendorRepository.findByUserUsername("ghost")).thenReturn(Optional.empty());

        assertThrows(UnauthorizedException.class, () -> vendorService.requireApprovedVendor("ghost"));
    }

    @Test
    void requireApprovedVendor_Pending_ThrowsBadRequest() {
        vendor.setStatus(VendorStatus.PENDING);
        when(vendorRepository.findByUserUsername("parts")).thenReturn(Optional.of(vendor));

        BadRequestException ex = assertThrows(BadRequestException.class,
            () -> vendorService.requireApprovedVendor("parts"));
        assertTrue(ex.getMessage().contains("pending"));
    }

    @Test
    void requireApprovedVendor_Suspended_ThrowsBadRequest() {
        vendor.setStatus(VendorStatus.SUSPENDED);
        when(vendorRepository.findByUserUsername("parts")).thenReturn(Optional.of(vendor));

        BadRequestException ex = assertThrows(BadRequestException.class,
            () -> vendorService.requireApprovedVendor("parts"));
        assertTrue(ex.getMessage().contains("suspended"));
    }

    @Test
    void getProfile_ReturnsDtoRegardlessOfStatus() {
        vendor.setStatus(VendorStatus.PENDING);
        when(vendorRepository.findByUserUsername("parts")).thenReturn(Optional.of(vendor));

        VendorDto dto = vendorService.getProfile("parts");

        assertEquals("cairo-parts", dto.getSlug());
        assertEquals("PENDING", dto.getStatus());
    }

    @Test
    void getProfile_Missing_ThrowsUnauthorized() {
        when(vendorRepository.findByUserUsername("ghost")).thenReturn(Optional.empty());

        assertThrows(UnauthorizedException.class, () -> vendorService.getProfile("ghost"));
    }

    @Test
    void updateProfile_UpdatesFieldsAndKeepsSlug() {
        VendorProfileRequest req = new VendorProfileRequest();
        req.setStoreName("  Cairo Parts Plus ");
        req.setStoreNameAr("قطع غيار القاهرة");
        req.setDescription("OEM parts");
        req.setPhone("01000000000");
        req.setLogoUrl("  ");

        when(vendorRepository.findByUserUsername("parts")).thenReturn(Optional.of(vendor));
        when(vendorRepository.save(any(Vendor.class))).thenAnswer(inv -> inv.getArgument(0));

        VendorDto dto = vendorService.updateProfile("parts", req);

        assertEquals("Cairo Parts Plus", dto.getStoreName());
        assertEquals("قطع غيار القاهرة", dto.getStoreNameAr());
        assertEquals("OEM parts", dto.getDescription());
        assertEquals("01000000000", dto.getPhone());
        assertNull(dto.getLogoUrl());
        assertEquals("cairo-parts", dto.getSlug());
        verify(vendorRepository).save(vendor);
    }

    @Test
    void getApprovedVendors_QueriesApprovedOnly() {
        when(vendorRepository.findByStatus(VendorStatus.APPROVED)).thenReturn(List.of(vendor));

        List<VendorDto> result = vendorService.getApprovedVendors();

        assertEquals(1, result.size());
        assertEquals("APPROVED", result.get(0).getStatus());
        verify(vendorRepository).findByStatus(VendorStatus.APPROVED);
    }

    @Test
    void getApprovedVendorBySlug_Approved_ReturnsDto() {
        when(vendorRepository.findBySlug("cairo-parts")).thenReturn(Optional.of(vendor));

        assertEquals(10L, vendorService.getApprovedVendorBySlug("cairo-parts").getId());
    }

    @Test
    void getApprovedVendorBySlug_NotApproved_ThrowsNotFound() {
        vendor.setStatus(VendorStatus.PENDING);
        when(vendorRepository.findBySlug("cairo-parts")).thenReturn(Optional.of(vendor));

        assertThrows(ResourceNotFoundException.class, () -> vendorService.getApprovedVendorBySlug("cairo-parts"));
    }

    @Test
    void getApprovedVendorBySlug_Missing_ThrowsNotFound() {
        when(vendorRepository.findBySlug("nope")).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> vendorService.getApprovedVendorBySlug("nope"));
    }

    @Test
    void generateUniqueSlug_FreeSlug_ReturnsBase() {
        when(vendorRepository.existsBySlug("cairo-auto-parts")).thenReturn(false);

        assertEquals("cairo-auto-parts", vendorService.generateUniqueSlug("  Cairo Auto  Parts! "));
    }

    @Test
    void generateUniqueSlug_Taken_AppendsSuffix() {
        when(vendorRepository.existsBySlug("cairo-parts")).thenReturn(true);
        when(vendorRepository.existsBySlug("cairo-parts-2")).thenReturn(true);
        when(vendorRepository.existsBySlug("cairo-parts-3")).thenReturn(false);

        assertEquals("cairo-parts-3", vendorService.generateUniqueSlug("Cairo Parts"));
    }

    @Test
    void slugify_StripsAccentsAndFallsBackForNonLatin() {
        assertEquals("cafe-moteur", VendorService.slugify("Café Moteur"));
        assertEquals(VendorService.FALLBACK_SLUG, VendorService.slugify("قطع غيار"));
        assertEquals(VendorService.FALLBACK_SLUG, VendorService.slugify(null));
    }
}
