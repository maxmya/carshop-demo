package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.OrderDto;
import com.carshop.ecommerce.dto.OrderRequest;
import com.carshop.ecommerce.entity.OrderStatus;
import com.carshop.ecommerce.entity.Role;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.security.JwtUtils;
import com.carshop.ecommerce.security.UserDetailsServiceImpl;
import com.carshop.ecommerce.service.OrderService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.security.test.context.support.WithMockUser;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(OrderController.class)
@AutoConfigureMockMvc(addFilters = false)
class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private OrderService orderService;

    @MockBean
    private UserRepository userRepository;

    @MockBean
    private UserDetailsServiceImpl userDetailsService;

    @MockBean
    private JwtUtils jwtUtils;

    private User customer;
    private OrderDto orderDto;

    @BeforeEach
    void setUp() {
        customer = new User("tariq", "tariq@test.com", "pass", "Tariq Mansoor", Role.ROLE_CUSTOMER);
        customer.setId(5L);

        orderDto = new OrderDto();
        orderDto.setId(100L);
        orderDto.setOrderNumber("EG-260818-123");
        orderDto.setStatus(OrderStatus.PENDING);
        orderDto.setTotalAmount(new BigDecimal("1500.00"));
        orderDto.setCustomerName("Tariq Mansoor");
        orderDto.setCustomerPhone("01012345678");
    }

    @Test
    @WithMockUser(username = "tariq", roles = {"CUSTOMER"})
    void createOrder_ReturnsCreated() throws Exception {
        OrderRequest req = new OrderRequest();
        req.setCustomerName("Tariq Mansoor");
        req.setCustomerPhone("01012345678");
        req.setDeliveryAddress("Cairo");
        req.setItems(List.of(new OrderRequest.OrderItemRequest(1L, 2)));

        when(userRepository.findByUsername("tariq")).thenReturn(Optional.of(customer));
        when(orderService.createOrder(eq(5L), any(OrderRequest.class))).thenReturn(orderDto);

        mockMvc.perform(post("/api/orders")
                .principal(() -> "tariq")
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.orderNumber").value("EG-260818-123"));
    }

    @Test
    @WithMockUser(username = "tariq", roles = {"CUSTOMER"})
    void getMyOrders_ReturnsList() throws Exception {
        when(userRepository.findByUsername("tariq")).thenReturn(Optional.of(customer));
        when(orderService.getCustomerOrders(5L)).thenReturn(List.of(orderDto));

        mockMvc.perform(get("/api/orders/my-orders")
                .principal(() -> "tariq"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data[0].id").value(100L));
    }
}
