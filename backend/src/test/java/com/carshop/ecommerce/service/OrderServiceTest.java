package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.OrderDto;
import com.carshop.ecommerce.dto.OrderRequest;
import com.carshop.ecommerce.entity.*;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.exception.UnauthorizedException;
import com.carshop.ecommerce.repository.OrderRepository;
import com.carshop.ecommerce.repository.ProductRepository;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.repository.VendorRepository;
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
class OrderServiceTest {

    @Mock
    private OrderRepository orderRepository;

    @Mock
    private ProductRepository productRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private VendorRepository vendorRepository;

    @InjectMocks
    private OrderService orderService;

    private User customer;
    private Product product;
    private Order order;

    @BeforeEach
    void setUp() {
        customer = new User("tariq", "tariq@test.com", "pass", "Tariq Mansoor", Role.ROLE_CUSTOMER);
        customer.setId(10L);

        Category category = new Category("Oils", "زيوت", "Oil desc", "oil");
        category.setId(1L);

        product = new Product();
        product.setId(100L);
        product.setName("Synthetic Oil 5W-30");
        product.setPrice(new BigDecimal("650.00"));
        product.setStockQuantity(10);
        product.setIsActive(true);
        product.setCategory(category);

        order = new Order();
        order.setId(500L);
        order.setCustomer(customer);
        order.setStatus(OrderStatus.PENDING);
        order.setTotalAmount(new BigDecimal("1300.00"));
        order.setCustomerName("Tariq");
        order.setCustomerPhone("01012345678");
        order.setOrderNumber("EG-TEST-001");
    }

    @Test
    void createOrder_Success() {
        OrderRequest request = new OrderRequest();
        request.setCustomerName("Tariq Mansoor");
        request.setCustomerPhone("01012345678");
        request.setDeliveryAddress("Nasr City, Cairo");
        request.setItems(List.of(new OrderRequest.OrderItemRequest(100L, 2)));

        when(userRepository.findById(10L)).thenReturn(Optional.of(customer));
        when(productRepository.findById(100L)).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(invocation -> {
            Order o = invocation.getArgument(0);
            o.setId(500L);
            return o;
        });

        OrderDto result = orderService.createOrder(10L, request);

        assertNotNull(result);
        assertEquals(OrderStatus.PENDING, result.getStatus());
        assertEquals(new BigDecimal("1300.00"), result.getTotalAmount());
        assertEquals(8, product.getStockQuantity());
        verify(productRepository).save(product);
        verify(orderRepository).save(any(Order.class));
    }

    @Test
    void createOrder_EmptyItems_ThrowsBadRequest() {
        OrderRequest request = new OrderRequest();
        request.setCustomerName("Tariq");
        request.setCustomerPhone("01012345678");
        request.setItems(List.of());

        when(userRepository.findById(10L)).thenReturn(Optional.of(customer));

        assertThrows(BadRequestException.class, () -> orderService.createOrder(10L, request));
    }

    @Test
    void createOrder_InactiveProduct_ThrowsBadRequest() {
        product.setIsActive(false);

        OrderRequest request = new OrderRequest();
        request.setCustomerName("Tariq");
        request.setCustomerPhone("01012345678");
        request.setItems(List.of(new OrderRequest.OrderItemRequest(100L, 1)));

        when(userRepository.findById(10L)).thenReturn(Optional.of(customer));
        when(productRepository.findById(100L)).thenReturn(Optional.of(product));

        assertThrows(BadRequestException.class, () -> orderService.createOrder(10L, request));
    }

    @Test
    void createOrder_InsufficientStock_ThrowsBadRequest() {
        product.setStockQuantity(1);

        OrderRequest request = new OrderRequest();
        request.setCustomerName("Tariq");
        request.setCustomerPhone("01012345678");
        request.setItems(List.of(new OrderRequest.OrderItemRequest(100L, 5)));

        when(userRepository.findById(10L)).thenReturn(Optional.of(customer));
        when(productRepository.findById(100L)).thenReturn(Optional.of(product));

        assertThrows(BadRequestException.class, () -> orderService.createOrder(10L, request));
    }

    @Test
    void getCustomerOrders_ReturnsList() {
        when(orderRepository.findByCustomerIdOrderByCreatedAtDesc(10L)).thenReturn(List.of(order));

        List<OrderDto> list = orderService.getCustomerOrders(10L);

        assertEquals(1, list.size());
    }

    @Test
    void getCustomerOrderById_Found() {
        when(orderRepository.findByIdAndCustomerId(500L, 10L)).thenReturn(Optional.of(order));

        OrderDto dto = orderService.getCustomerOrderById(10L, 500L);

        assertNotNull(dto);
        assertEquals(500L, dto.getId());
    }

    @Test
    void getCustomerOrderById_NotFound_ThrowsException() {
        when(orderRepository.findByIdAndCustomerId(999L, 10L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> orderService.getCustomerOrderById(10L, 999L));
    }

    @Test
    void getAllOrdersAdmin_ReturnsList() {
        when(orderRepository.findAllByOrderByCreatedAtDesc()).thenReturn(List.of(order));

        List<OrderDto> list = orderService.getAllOrdersAdmin();

        assertEquals(1, list.size());
    }

    @Test
    void getOrderByIdAdmin_Found() {
        when(orderRepository.findById(500L)).thenReturn(Optional.of(order));

        OrderDto dto = orderService.getOrderByIdAdmin(500L);

        assertNotNull(dto);
    }

    @Test
    void updateOrderStatus_Success() {
        when(orderRepository.findById(500L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenReturn(order);

        OrderDto updated = orderService.updateOrderStatus(500L, OrderStatus.CONFIRMED);

        assertEquals(OrderStatus.CONFIRMED, updated.getStatus());
        verify(orderRepository).save(order);
    }

    // ---------------------------------------------------------------------
    // Vendor fulfillment
    // ---------------------------------------------------------------------

    private Vendor vendor(Long id, String storeName, VendorStatus status) {
        Vendor v = new Vendor();
        v.setId(id);
        v.setStoreName(storeName);
        v.setStatus(status);
        return v;
    }

    private Product vendorProduct(Long id, Vendor v, int stock) {
        Product p = new Product();
        p.setId(id);
        p.setName("Product " + id);
        p.setPrice(new BigDecimal("100.00"));
        p.setStockQuantity(stock);
        p.setIsActive(true);
        p.setVendor(v);
        return p;
    }

    private OrderItem item(Long id, Product p, int qty, ItemFulfillmentStatus status) {
        BigDecimal total = p.getPrice().multiply(BigDecimal.valueOf(qty));
        OrderItem i = new OrderItem(order, p, p.getName(), qty, p.getPrice(), total);
        i.setId(id);
        i.setVendor(p.getVendor());
        i.setFulfillmentStatus(status);
        return i;
    }

    @Test
    void createOrder_MixedVendors_SnapshotsVendorOnEachItemInOneOrder() {
        Vendor v1 = vendor(1L, "Store One", VendorStatus.APPROVED);
        Vendor v2 = vendor(2L, "Store Two", VendorStatus.APPROVED);
        Product p1 = vendorProduct(201L, v1, 5);
        Product p2 = vendorProduct(202L, v2, 5);

        OrderRequest request = new OrderRequest();
        request.setCustomerName("Tariq");
        request.setCustomerPhone("01012345678");
        request.setItems(List.of(
            new OrderRequest.OrderItemRequest(201L, 1),
            new OrderRequest.OrderItemRequest(202L, 2),
            new OrderRequest.OrderItemRequest(100L, 1)));

        when(userRepository.findById(10L)).thenReturn(Optional.of(customer));
        when(productRepository.findById(201L)).thenReturn(Optional.of(p1));
        when(productRepository.findById(202L)).thenReturn(Optional.of(p2));
        when(productRepository.findById(100L)).thenReturn(Optional.of(product));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        OrderDto result = orderService.createOrder(10L, request);

        verify(orderRepository, times(1)).save(any(Order.class));
        assertEquals(3, result.getItems().size());
        assertEquals(1L, result.getItems().get(0).getVendorId());
        assertEquals("Store One", result.getItems().get(0).getVendorName());
        assertEquals(2L, result.getItems().get(1).getVendorId());
        assertNull(result.getItems().get(2).getVendorId());
        assertTrue(result.getItems().stream().allMatch(i -> i.getFulfillmentStatus() == ItemFulfillmentStatus.PENDING));
        assertEquals(new BigDecimal("950.00"), result.getTotalAmount());
    }

    @Test
    void createOrder_VendorNotApproved_ThrowsBadRequest() {
        Product p = vendorProduct(201L, vendor(1L, "Store One", VendorStatus.SUSPENDED), 5);

        OrderRequest request = new OrderRequest();
        request.setCustomerName("Tariq");
        request.setCustomerPhone("01012345678");
        request.setItems(List.of(new OrderRequest.OrderItemRequest(201L, 1)));

        when(userRepository.findById(10L)).thenReturn(Optional.of(customer));
        when(productRepository.findById(201L)).thenReturn(Optional.of(p));

        assertThrows(BadRequestException.class, () -> orderService.createOrder(10L, request));
        assertEquals(5, p.getStockQuantity());
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void getVendorOrders_FiltersToVendorItemsWithSubtotal() {
        Vendor v1 = vendor(1L, "Store One", VendorStatus.APPROVED);
        Vendor v2 = vendor(2L, "Store Two", VendorStatus.APPROVED);
        order.setDeliveryAddress("Nasr City, Cairo");
        order.setItems(new java.util.ArrayList<>(List.of(
            item(1L, vendorProduct(201L, v1, 5), 2, ItemFulfillmentStatus.PENDING),
            item(2L, vendorProduct(202L, v2, 5), 1, ItemFulfillmentStatus.PENDING),
            item(3L, vendorProduct(203L, v1, 5), 1, ItemFulfillmentStatus.PENDING))));

        when(vendorRepository.findByUserUsername("store1")).thenReturn(Optional.of(v1));
        when(orderRepository.findOrdersContainingVendorItems(1L)).thenReturn(List.of(order));

        List<OrderDto> list = orderService.getVendorOrders("store1");

        assertEquals(1, list.size());
        OrderDto dto = list.get(0);
        assertEquals(2, dto.getItems().size());
        assertTrue(dto.getItems().stream().allMatch(i -> i.getVendorId().equals(1L)));
        assertEquals(new BigDecimal("300.00"), dto.getVendorSubtotal());
        assertEquals("Tariq", dto.getCustomerName());
        assertEquals("01012345678", dto.getCustomerPhone());
        assertEquals("Nasr City, Cairo", dto.getDeliveryAddress());
    }

    @Test
    void getVendorOrders_NoVendorAccount_ThrowsUnauthorized() {
        when(vendorRepository.findByUserUsername("tariq")).thenReturn(Optional.empty());

        assertThrows(UnauthorizedException.class, () -> orderService.getVendorOrders("tariq"));
    }

    @Test
    void getVendorOrderById_NotTheirOrder_ThrowsNotFound() {
        Vendor v1 = vendor(1L, "Store One", VendorStatus.APPROVED);
        when(vendorRepository.findByUserUsername("store1")).thenReturn(Optional.of(v1));
        when(orderRepository.findByIdContainingVendorItems(500L, 1L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> orderService.getVendorOrderById("store1", 500L));
    }

    @Test
    void updateVendorItemStatus_OtherVendorsItem_ThrowsNotFound() {
        Vendor v1 = vendor(1L, "Store One", VendorStatus.APPROVED);
        Vendor v2 = vendor(2L, "Store Two", VendorStatus.APPROVED);
        order.setItems(new java.util.ArrayList<>(List.of(
            item(1L, vendorProduct(201L, v1, 5), 1, ItemFulfillmentStatus.PENDING),
            item(2L, vendorProduct(202L, v2, 5), 1, ItemFulfillmentStatus.PENDING))));

        when(vendorRepository.findByUserUsername("store1")).thenReturn(Optional.of(v1));
        when(orderRepository.findByIdContainingVendorItems(500L, 1L)).thenReturn(Optional.of(order));

        assertThrows(ResourceNotFoundException.class,
            () -> orderService.updateVendorItemStatus("store1", 500L, 2L, ItemFulfillmentStatus.SHIPPED));
        assertEquals(ItemFulfillmentStatus.PENDING, order.getItems().get(1).getFulfillmentStatus());
        verify(orderRepository, never()).save(any(Order.class));
    }

    @Test
    void updateVendorItemStatus_Shipped_RollsOrderUpToConfirmed() {
        Vendor v1 = vendor(1L, "Store One", VendorStatus.APPROVED);
        Vendor v2 = vendor(2L, "Store Two", VendorStatus.APPROVED);
        order.setItems(new java.util.ArrayList<>(List.of(
            item(1L, vendorProduct(201L, v1, 5), 1, ItemFulfillmentStatus.PENDING),
            item(2L, vendorProduct(202L, v2, 5), 1, ItemFulfillmentStatus.PENDING))));

        when(vendorRepository.findByUserUsername("store1")).thenReturn(Optional.of(v1));
        when(orderRepository.findByIdContainingVendorItems(500L, 1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        OrderDto dto = orderService.updateVendorItemStatus("store1", 500L, 1L, ItemFulfillmentStatus.SHIPPED);

        assertEquals(ItemFulfillmentStatus.SHIPPED, dto.getItems().get(0).getFulfillmentStatus());
        assertEquals(1, dto.getItems().size());
        assertEquals(OrderStatus.CONFIRMED, order.getStatus());
    }

    @Test
    void updateVendorItemStatus_Cancelled_ReturnsStock() {
        Vendor v1 = vendor(1L, "Store One", VendorStatus.APPROVED);
        Vendor v2 = vendor(2L, "Store Two", VendorStatus.APPROVED);
        Product p1 = vendorProduct(201L, v1, 5);
        order.setItems(new java.util.ArrayList<>(List.of(
            item(1L, p1, 3, ItemFulfillmentStatus.PENDING),
            item(2L, vendorProduct(202L, v2, 5), 1, ItemFulfillmentStatus.PENDING))));

        when(vendorRepository.findByUserUsername("store1")).thenReturn(Optional.of(v1));
        when(orderRepository.findByIdContainingVendorItems(500L, 1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        orderService.updateVendorItemStatus("store1", 500L, 1L, ItemFulfillmentStatus.CANCELLED);

        assertEquals(8, p1.getStockQuantity());
        verify(productRepository).save(p1);
        // Other vendor's item is still pending, so the order status is left as it is
        assertEquals(OrderStatus.PENDING, order.getStatus());
    }

    @Test
    void updateVendorItemStatus_AllCancelled_RollsOrderUpToCancelled() {
        Vendor v1 = vendor(1L, "Store One", VendorStatus.APPROVED);
        order.setItems(new java.util.ArrayList<>(List.of(
            item(1L, vendorProduct(201L, v1, 5), 1, ItemFulfillmentStatus.PENDING))));

        when(vendorRepository.findByUserUsername("store1")).thenReturn(Optional.of(v1));
        when(orderRepository.findByIdContainingVendorItems(500L, 1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        orderService.updateVendorItemStatus("store1", 500L, 1L, ItemFulfillmentStatus.CANCELLED);

        assertEquals(OrderStatus.CANCELLED, order.getStatus());
    }

    @Test
    void updateVendorItemStatus_AllDelivered_RollsOrderUpToCompleted() {
        Vendor v1 = vendor(1L, "Store One", VendorStatus.APPROVED);
        Vendor v2 = vendor(2L, "Store Two", VendorStatus.APPROVED);
        order.setItems(new java.util.ArrayList<>(List.of(
            item(1L, vendorProduct(201L, v1, 5), 1, ItemFulfillmentStatus.SHIPPED),
            item(2L, vendorProduct(202L, v2, 5), 1, ItemFulfillmentStatus.DELIVERED))));

        when(vendorRepository.findByUserUsername("store1")).thenReturn(Optional.of(v1));
        when(orderRepository.findByIdContainingVendorItems(500L, 1L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        orderService.updateVendorItemStatus("store1", 500L, 1L, ItemFulfillmentStatus.DELIVERED);

        assertEquals(OrderStatus.COMPLETED, order.getStatus());
    }

    @Test
    void updateVendorItemStatus_AlreadyCancelled_ThrowsBadRequest() {
        Vendor v1 = vendor(1L, "Store One", VendorStatus.APPROVED);
        Product p1 = vendorProduct(201L, v1, 5);
        order.setItems(new java.util.ArrayList<>(List.of(item(1L, p1, 2, ItemFulfillmentStatus.CANCELLED))));

        when(vendorRepository.findByUserUsername("store1")).thenReturn(Optional.of(v1));
        when(orderRepository.findByIdContainingVendorItems(500L, 1L)).thenReturn(Optional.of(order));

        assertThrows(BadRequestException.class,
            () -> orderService.updateVendorItemStatus("store1", 500L, 1L, ItemFulfillmentStatus.SHIPPED));
        assertEquals(5, p1.getStockQuantity());
    }

    @Test
    void rollUpOrderStatus_Rules() {
        Product p = vendorProduct(201L, vendor(1L, "S", VendorStatus.APPROVED), 5);
        assertNull(OrderService.rollUpOrderStatus(List.of(
            item(1L, p, 1, ItemFulfillmentStatus.PENDING), item(2L, p, 1, ItemFulfillmentStatus.CONFIRMED))));
        assertEquals(OrderStatus.CONFIRMED, OrderService.rollUpOrderStatus(List.of(
            item(1L, p, 1, ItemFulfillmentStatus.PENDING), item(2L, p, 1, ItemFulfillmentStatus.SHIPPED))));
        assertEquals(OrderStatus.COMPLETED, OrderService.rollUpOrderStatus(List.of(
            item(1L, p, 1, ItemFulfillmentStatus.DELIVERED), item(2L, p, 1, ItemFulfillmentStatus.CANCELLED))));
        assertEquals(OrderStatus.CANCELLED, OrderService.rollUpOrderStatus(List.of(
            item(1L, p, 1, ItemFulfillmentStatus.CANCELLED), item(2L, p, 1, ItemFulfillmentStatus.CANCELLED))));
    }
}
