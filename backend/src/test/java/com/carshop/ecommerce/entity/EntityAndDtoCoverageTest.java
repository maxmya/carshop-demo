package com.carshop.ecommerce.entity;

import com.carshop.ecommerce.dto.*;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;

import static org.junit.jupiter.api.Assertions.*;

class EntityAndDtoCoverageTest {

    @Test
    void testUserEntityAndDto() {
        User user = new User();
        user.setId(1L);
        user.setUsername("max");
        user.setEmail("max@test.com");
        user.setPassword("pass");
        user.setFullName("Max Mya");
        user.setPhone("01012345678");
        user.setRole(Role.ROLE_CUSTOMER);
        user.setCreatedAt(LocalDateTime.now());

        assertEquals(1L, user.getId());
        assertEquals("max", user.getUsername());
        assertEquals("max@test.com", user.getEmail());
        assertEquals("pass", user.getPassword());
        assertEquals("Max Mya", user.getFullName());
        assertEquals("01012345678", user.getPhone());
        assertEquals(Role.ROLE_CUSTOMER, user.getRole());
        assertNotNull(user.getCreatedAt());

        UserDto dto = new UserDto(1L, "max", "max@test.com", "Max Mya", "ROLE_CUSTOMER", LocalDateTime.now());
        dto.setId(2L);
        dto.setUsername("user2");
        dto.setEmail("u2@t.com");
        dto.setFullName("User Two");
        dto.setRole("ROLE_ADMIN");
        dto.setCreatedAt(LocalDateTime.now());
        assertEquals(2L, dto.getId());
    }

    @Test
    void testCategoryEntityAndDto() {
        Category cat = new Category("Oils", "زيوت", "Desc", "icon");
        cat.setId(10L);
        cat.setName("Oils & Lubes");
        cat.setNameAr("زيوت ومواد تشحيم");
        cat.setDescription("New desc");
        cat.setIcon("new-icon");
        cat.setIsActive(true);

        assertEquals(10L, cat.getId());
        assertEquals("Oils & Lubes", cat.getName());
        assertEquals("زيوت ومواد تشحيم", cat.getNameAr());
        assertEquals("New desc", cat.getDescription());
        assertEquals("new-icon", cat.getIcon());
        assertTrue(cat.getIsActive());

        CategoryDto dto = new CategoryDto(10L, "Oils", "زيوت", "Desc", "icon", true);
        dto.setId(11L);
        dto.setName("N");
        dto.setNameAr("NA");
        dto.setDescription("D");
        dto.setIcon("I");
        dto.setIsActive(false);
        assertEquals(11L, dto.getId());
    }

    @Test
    void testProductEntityAndDto() {
        Category cat = new Category("Parts", "قطع غيار", "Desc", "icon");
        cat.setId(1L);

        Product p = new Product();
        p.setId(1L);
        p.setName("Brake Disc");
        p.setNameAr("طنبورة فرامل");
        p.setDescription("High carbon");
        p.setPrice(new BigDecimal("1500.00"));
        p.setImageUrl("http://img");
        p.setCategory(cat);
        p.setBrand("Brembo");
        p.setPartNumber("09.A");
        p.setOemNumber("OEM123");
        p.setStockQuantity(5);
        p.setIsActive(true);
        p.setIsOil(false);
        p.setOilViscosity(null);
        p.setOilPackageSize(null);
        p.setFeatured(true);
        p.setSpecifications("Diameter: 300mm");
        p.setCreatedAt(LocalDateTime.now());
        p.setUpdatedAt(LocalDateTime.now());
        p.onPreUpdate();

        assertEquals(1L, p.getId());
        assertEquals("Brake Disc", p.getName());
        assertEquals("طنبورة فرامل", p.getNameAr());
        assertEquals("High carbon", p.getDescription());
        assertEquals(new BigDecimal("1500.00"), p.getPrice());
        assertEquals("http://img", p.getImageUrl());
        assertEquals(cat, p.getCategory());
        assertEquals("Brembo", p.getBrand());
        assertEquals("09.A", p.getPartNumber());
        assertEquals("OEM123", p.getOemNumber());
        assertEquals(5, p.getStockQuantity());
        assertTrue(p.getIsActive());
        assertFalse(p.getIsOil());
        assertTrue(p.getFeatured());
        assertEquals("Diameter: 300mm", p.getSpecifications());
        assertNotNull(p.getCreatedAt());
        assertNotNull(p.getUpdatedAt());

        ProductRequest req = new ProductRequest();
        req.setName("P");
        req.setNameAr("PA");
        req.setDescription("D");
        req.setPrice(BigDecimal.TEN);
        req.setImageUrl("U");
        req.setCategoryId(1L);
        req.setBrand("B");
        req.setPartNumber("PN");
        req.setOemNumber("ON");
        req.setStockQuantity(10);
        req.setIsActive(true);
        req.setIsOil(true);
        req.setOilViscosity("5W-30");
        req.setOilPackageSize("4L");
        req.setFeatured(true);
        req.setSpecifications("S");

        assertEquals("P", req.getName());
        assertEquals("5W-30", req.getOilViscosity());
    }

    @Test
    void testOrderAndOrderItem() {
        User u = new User("cust", "c@t.com", "pass", "Cust", Role.ROLE_CUSTOMER);
        u.setId(1L);

        Order order = new Order();
        order.setId(10L);
        order.setOrderNumber("EG-123");
        order.setCustomer(u);
        order.setStatus(OrderStatus.CONFIRMED);
        order.setTotalAmount(new BigDecimal("2000.00"));
        order.setCustomerName("Customer One");
        order.setCustomerPhone("01011112222");
        order.setDeliveryAddress("Alexandria");
        order.setOrderNotes("Ring bell");
        order.setItems(new ArrayList<>());
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        order.onPreUpdate();

        assertEquals("EG-123", order.getOrderNumber());
        assertEquals(OrderStatus.CONFIRMED, order.getStatus());

        OrderItem item = new OrderItem(order, null, "Brake Pads", 2, new BigDecimal("500.00"), new BigDecimal("1000.00"));
        item.setId(100L);
        assertEquals(100L, item.getId());
        assertEquals("Brake Pads", item.getProductName());
    }

    @Test
    void testVehicleAndMaintenanceEntities() {
        User u = new User("cust", "c@t.com", "pass", "Cust", Role.ROLE_CUSTOMER);
        Vehicle v = new Vehicle(u, "Hyundai", "Elantra", 2020, 80000, "555-XYZ", "Family Car");
        v.setId(20L);

        assertEquals("Hyundai", v.getMake());
        assertEquals("Elantra", v.getModel());

        MaintenanceServiceType st = new MaintenanceServiceType("Air Filter", "فلتر هواء", 365, 20000);
        st.setId(5L);
        assertEquals(365, st.getDefaultIntervalDays());

        MaintenanceRecord mr = new MaintenanceRecord();
        mr.setId(1L);
        mr.setVehicle(v);
        mr.setServiceType(st);
        mr.setLastDate(LocalDate.now());
        mr.setLastMileage(80000);
        mr.setNextDate(LocalDate.now().plusYears(1));
        mr.setNextMileage(100000);
        mr.setNotes("Clean");
        mr.setCreatedAt(LocalDateTime.now());

        assertEquals(100000, mr.getNextMileage());

        OilChangeRecord ocr = new OilChangeRecord();
        ocr.setId(2L);
        ocr.setVehicle(v);
        ocr.setOilBrand("Total");
        ocr.setOilViscosity("5W-40");
        ocr.setChangeDate(LocalDate.now());
        ocr.setMileageAtChange(80000);
        ocr.setNextDate(LocalDate.now().plusMonths(6));
        ocr.setNextMileage(90000);
        ocr.setNotes("Good");
        ocr.setCreatedAt(LocalDateTime.now());

        assertEquals("Total", ocr.getOilBrand());

        ReminderNotification rn = new ReminderNotification("OIL_CHANGE", 2L, 20L, 1L, LocalDate.now(), 90000);
        rn.setId(30L);
        assertEquals("OIL_CHANGE", rn.getTargetType());
        assertEquals("IN_APP", rn.getChannel());
    }
}
