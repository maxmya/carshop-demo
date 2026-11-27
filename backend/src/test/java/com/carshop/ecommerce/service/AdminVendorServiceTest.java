package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.AdminVendorSummaryDto;
import com.carshop.ecommerce.entity.*;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.OrderRepository;
import com.carshop.ecommerce.repository.ProductRepository;
import com.carshop.ecommerce.repository.VendorRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AdminVendorServiceTest {

    @Mock
    private VendorRepository vendorRepository;
    @Mock
    private ProductRepository productRepository;
    @Mock
    private OrderRepository orderRepository;

    @InjectMocks
    private AdminVendorService adminVendorService;

    private User vendorUser;
    private Vendor vendor;

    @BeforeEach
    void setUp() {
        vendorUser = new User("delta", "delta@example.com", "hash", "Delta Owner", Role.ROLE_CUSTOMER);
        vendorUser.setId(2L);

        vendor = new Vendor();
        vendor.setId(5L);
        vendor.setUser(vendorUser);
        vendor.setStoreName("Delta Parts");
        vendor.setSlug("delta-parts");
        vendor.setStatus(VendorStatus.PENDING);
    }

    private Product product(Long id, boolean active) {
        Product p = new Product();
        p.setId(id);
        p.setVendor(vendor);
        p.setIsActive(active);
        return p;
    }

    private Order orderWithItems(Vendor... itemVendors) {
        Order order = new Order();
        order.setId(100L);
        List<OrderItem> items = new ArrayList<>();
        for (Vendor v : itemVendors) {
            OrderItem item = new OrderItem(order, null, "Part", 1, BigDecimal.TEN, BigDecimal.TEN);
            item.setVendor(v);
            items.add(item);
        }
        order.setItems(items);
        return order;
    }

    @Test
    void getVendors_NoFilter_MapsSummaryWithCounts() {
        Vendor other = new Vendor();
        other.setId(6L);
        when(vendorRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(vendor));
        when(productRepository.countByVendorId(5L)).thenReturn(4L);
        // Order has two items from this vendor and one from another vendor; only ours count.
        when(orderRepository.findOrdersContainingVendorItems(5L))
            .thenReturn(List.of(orderWithItems(vendor, vendor, other)));

        List<AdminVendorSummaryDto> result = adminVendorService.getVendors(null);

        assertEquals(1, result.size());
        AdminVendorSummaryDto dto = result.get(0);
        assertEquals(5L, dto.getId());
        assertEquals("Delta Parts", dto.getStoreName());
        assertEquals("delta", dto.getUsername());
        assertEquals("delta@example.com", dto.getEmail());
        assertEquals(2L, dto.getUserId());
        assertEquals(VendorStatus.PENDING, dto.getStatus());
        assertEquals(4L, dto.getProductCount());
        assertEquals(2L, dto.getOrderItemCount());
        verify(vendorRepository, never()).findByStatus(any());
    }

    @Test
    void getVendors_WithStatus_FiltersAndSortsNewestFirst() {
        Vendor older = new Vendor();
        older.setId(7L);
        older.setStatus(VendorStatus.APPROVED);
        older.setCreatedAt(LocalDateTime.now().minusDays(10));
        vendor.setStatus(VendorStatus.APPROVED);
        vendor.setCreatedAt(LocalDateTime.now());

        when(vendorRepository.findByStatus(VendorStatus.APPROVED)).thenReturn(List.of(older, vendor));
        when(orderRepository.findOrdersContainingVendorItems(any())).thenReturn(List.of());

        List<AdminVendorSummaryDto> result = adminVendorService.getVendors(VendorStatus.APPROVED);

        assertEquals(2, result.size());
        assertEquals(5L, result.get(0).getId());
        assertEquals(7L, result.get(1).getId());
        assertNull(result.get(1).getUsername());
        verify(vendorRepository, never()).findAllByOrderByCreatedAtDesc();
    }

    @Test
    void getVendor_Found() {
        when(vendorRepository.findById(5L)).thenReturn(Optional.of(vendor));
        when(orderRepository.findOrdersContainingVendorItems(5L)).thenReturn(List.of());

        AdminVendorSummaryDto dto = adminVendorService.getVendor(5L);

        assertEquals("delta-parts", dto.getSlug());
        assertEquals(0L, dto.getOrderItemCount());
    }

    @Test
    void getVendor_NotFound_Throws() {
        when(vendorRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> adminVendorService.getVendor(99L));
    }

    @Test
    void updateStatus_Approve_DoesNotTouchProducts() {
        when(vendorRepository.findById(5L)).thenReturn(Optional.of(vendor));
        when(vendorRepository.save(vendor)).thenReturn(vendor);
        when(orderRepository.findOrdersContainingVendorItems(5L)).thenReturn(List.of());

        AdminVendorSummaryDto dto = adminVendorService.updateStatus(5L, VendorStatus.APPROVED);

        assertEquals(VendorStatus.APPROVED, dto.getStatus());
        assertEquals(VendorStatus.APPROVED, vendor.getStatus());
        verify(productRepository, never()).findByVendorIdOrderByCreatedAtDesc(any());
        verify(productRepository, never()).saveAll(anyList());
    }

    @Test
    @SuppressWarnings("unchecked")
    void updateStatus_Suspend_DeactivatesAllVendorProducts() {
        Product active1 = product(11L, true);
        Product active2 = product(12L, true);
        Product alreadyInactive = product(13L, false);
        vendor.setStatus(VendorStatus.APPROVED);

        when(vendorRepository.findById(5L)).thenReturn(Optional.of(vendor));
        when(vendorRepository.save(vendor)).thenReturn(vendor);
        when(productRepository.findByVendorIdOrderByCreatedAtDesc(5L))
            .thenReturn(List.of(active1, active2, alreadyInactive));
        when(orderRepository.findOrdersContainingVendorItems(5L)).thenReturn(List.of());

        AdminVendorSummaryDto dto = adminVendorService.updateStatus(5L, VendorStatus.SUSPENDED);

        assertEquals(VendorStatus.SUSPENDED, dto.getStatus());
        assertFalse(active1.getIsActive());
        assertFalse(active2.getIsActive());
        assertFalse(alreadyInactive.getIsActive());

        ArgumentCaptor<List<Product>> captor = ArgumentCaptor.forClass(List.class);
        verify(productRepository).saveAll(captor.capture());
        assertEquals(List.of(active1, active2), captor.getValue());
    }

    @Test
    void updateStatus_Suspend_NoProducts_SkipsSave() {
        when(vendorRepository.findById(5L)).thenReturn(Optional.of(vendor));
        when(vendorRepository.save(vendor)).thenReturn(vendor);
        when(productRepository.findByVendorIdOrderByCreatedAtDesc(5L)).thenReturn(List.of());
        when(orderRepository.findOrdersContainingVendorItems(5L)).thenReturn(List.of());

        adminVendorService.updateStatus(5L, VendorStatus.SUSPENDED);

        verify(productRepository, never()).saveAll(anyList());
    }

    @Test
    void updateStatus_NotFound_Throws() {
        when(vendorRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class,
            () -> adminVendorService.updateStatus(99L, VendorStatus.APPROVED));
        verify(vendorRepository, never()).save(any());
    }

    @Test
    void updateStatus_NullStatus_Throws() {
        assertThrows(BadRequestException.class, () -> adminVendorService.updateStatus(5L, null));
        verifyNoInteractions(vendorRepository, productRepository);
    }
}
