package com.carshop.ecommerce.controller;

import com.carshop.ecommerce.dto.ApiResponse;
import com.carshop.ecommerce.dto.OrderDto;
import com.carshop.ecommerce.dto.OrderRequest;
import com.carshop.ecommerce.entity.OrderStatus;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.exception.UnauthorizedException;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class OrderController {

    private final OrderService orderService;
    private final UserRepository userRepository;

    public OrderController(OrderService orderService, UserRepository userRepository) {
        this.orderService = orderService;
        this.userRepository = userRepository;
    }

    // Customer places Cash on Delivery order
    @PostMapping("/orders")
    public ResponseEntity<ApiResponse<OrderDto>> createOrder(@Valid @RequestBody OrderRequest request, Principal principal) {
        Long customerId = resolveCustomerId(principal);
        OrderDto created = orderService.createOrder(customerId, request);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.created("Order placed successfully (Cash on Delivery)", created));
    }

    // Customer gets own order history
    @GetMapping("/orders/my-orders")
    public ResponseEntity<ApiResponse<List<OrderDto>>> getMyOrders(Principal principal) {
        Long customerId = resolveCustomerId(principal);
        return ResponseEntity.ok(ApiResponse.ok("Customer orders fetched", orderService.getCustomerOrders(customerId)));
    }

    // Customer gets own single order
    @GetMapping("/orders/{id}")
    public ResponseEntity<ApiResponse<OrderDto>> getMyOrderById(@PathVariable Long id, Principal principal) {
        Long customerId = resolveCustomerId(principal);
        return ResponseEntity.ok(ApiResponse.ok("Order fetched", orderService.getCustomerOrderById(customerId, id)));
    }

    // Admin lists all orders
    @GetMapping("/admin/orders")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<OrderDto>>> getAllOrdersAdmin() {
        return ResponseEntity.ok(ApiResponse.ok("All shop orders fetched", orderService.getAllOrdersAdmin()));
    }

    // Admin views single order
    @GetMapping("/admin/orders/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<OrderDto>> getOrderByIdAdmin(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.ok("Order details fetched", orderService.getOrderByIdAdmin(id)));
    }

    // Admin updates order status
    @PatchMapping("/admin/orders/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<OrderDto>> updateOrderStatus(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        String statusStr = payload.get("status");
        OrderStatus status = OrderStatus.valueOf(statusStr.toUpperCase());
        OrderDto updated = orderService.updateOrderStatus(id, status);
        return ResponseEntity.ok(ApiResponse.ok("Order status updated to " + status, updated));
    }

    private Long resolveCustomerId(Principal principal) {
        if (principal == null) {
            throw new UnauthorizedException("User must be authenticated to access orders");
        }
        User user = userRepository.findByUsername(principal.getName())
            .orElseThrow(() -> new UnauthorizedException("User session not found"));
        return user.getId();
    }
}
