package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.OrderDto;
import com.carshop.ecommerce.dto.OrderRequest;
import com.carshop.ecommerce.entity.*;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.repository.OrderRepository;
import com.carshop.ecommerce.repository.ProductRepository;
import com.carshop.ecommerce.repository.UserRepository;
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
}
