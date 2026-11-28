package com.carshop.ecommerce.service;

import com.carshop.ecommerce.dto.OrderDto;
import com.carshop.ecommerce.dto.OrderRequest;
import com.carshop.ecommerce.entity.ItemFulfillmentStatus;
import com.carshop.ecommerce.entity.Order;
import com.carshop.ecommerce.entity.OrderItem;
import com.carshop.ecommerce.entity.OrderStatus;
import com.carshop.ecommerce.entity.Product;
import com.carshop.ecommerce.entity.User;
import com.carshop.ecommerce.entity.Vendor;
import com.carshop.ecommerce.entity.VendorStatus;
import com.carshop.ecommerce.exception.BadRequestException;
import com.carshop.ecommerce.exception.ResourceNotFoundException;
import com.carshop.ecommerce.exception.UnauthorizedException;
import com.carshop.ecommerce.repository.OrderRepository;
import com.carshop.ecommerce.repository.ProductRepository;
import com.carshop.ecommerce.repository.UserRepository;
import com.carshop.ecommerce.repository.VendorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final VendorRepository vendorRepository;

    public OrderService(OrderRepository orderRepository,
                        ProductRepository productRepository,
                        UserRepository userRepository,
                        VendorRepository vendorRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
        this.vendorRepository = vendorRepository;
    }

    @Transactional
    public OrderDto createOrder(Long customerId, OrderRequest request) {
        User customer = userRepository.findById(customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Customer not found with ID: " + customerId));

        if (request.getItems() == null || request.getItems().isEmpty()) {
            throw new BadRequestException("Cannot create an empty order");
        }

        Order order = new Order();
        order.setCustomer(customer);
        order.setStatus(OrderStatus.PENDING);
        order.setCustomerName(request.getCustomerName().trim());
        order.setCustomerPhone(request.getCustomerPhone().trim());
        order.setDeliveryAddress(request.getDeliveryAddress());
        order.setOrderNotes(request.getOrderNotes());
        order.setOrderNumber(generateOrderNumber());

        BigDecimal totalAmount = BigDecimal.ZERO;
        List<OrderItem> orderItems = new ArrayList<>();

        for (OrderRequest.OrderItemRequest itemReq : request.getItems()) {
            Product product = productRepository.findById(itemReq.getProductId())
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with ID: " + itemReq.getProductId()));

            if (!Boolean.TRUE.equals(product.getIsActive())) {
                throw new BadRequestException("Product '" + product.getName() + "' is currently inactive and cannot be ordered");
            }
            if (itemReq.getQuantity() <= 0) {
                throw new BadRequestException("Quantity must be greater than zero");
            }
            Vendor vendor = product.getVendor();
            if (vendor != null && vendor.getStatus() != VendorStatus.APPROVED) {
                throw new BadRequestException("Product '" + product.getName() + "' is sold by a vendor that is not currently approved and cannot be ordered");
            }
            if (product.getStockQuantity() < itemReq.getQuantity()) {
                throw new BadRequestException("Insufficient stock for product '" + product.getName() + "'. Available: " + product.getStockQuantity());
            }

            // Deduct stock
            product.setStockQuantity(product.getStockQuantity() - itemReq.getQuantity());
            productRepository.save(product);

            BigDecimal lineTotal = product.getPrice().multiply(BigDecimal.valueOf(itemReq.getQuantity()));
            totalAmount = totalAmount.add(lineTotal);

            OrderItem orderItem = new OrderItem(
                order,
                product,
                product.getName(),
                itemReq.getQuantity(),
                product.getPrice(),
                lineTotal
            );
            orderItem.setVendor(vendor);
            orderItem.setFulfillmentStatus(ItemFulfillmentStatus.PENDING);
            orderItems.add(orderItem);
        }

        order.setTotalAmount(totalAmount);
        order.setItems(orderItems);

        Order saved = orderRepository.save(order);
        return mapToDto(saved);
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getCustomerOrders(Long customerId) {
        return orderRepository.findByCustomerIdOrderByCreatedAtDesc(customerId).stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OrderDto getCustomerOrderById(Long customerId, Long orderId) {
        Order order = orderRepository.findByIdAndCustomerId(orderId, customerId)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found or access unauthorized for ID: " + orderId));
        return mapToDto(order);
    }

    @Transactional(readOnly = true)
    public List<OrderDto> getAllOrdersAdmin() {
        return orderRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(this::mapToDto)
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OrderDto getOrderByIdAdmin(Long orderId) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + orderId));
        return mapToDto(order);
    }

    @Transactional
    public OrderDto updateOrderStatus(Long orderId, OrderStatus newStatus) {
        Order order = orderRepository.findById(orderId)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + orderId));

        order.setStatus(newStatus);
        return mapToDto(orderRepository.save(order));
    }

    // ---------------------------------------------------------------------
    // Vendor fulfillment
    // ---------------------------------------------------------------------

    /** Orders containing at least one of the vendor's items, each filtered to that vendor's items only. */
    @Transactional(readOnly = true)
    public List<OrderDto> getVendorOrders(String username) {
        Vendor vendor = resolveVendor(username);
        return orderRepository.findOrdersContainingVendorItems(vendor.getId()).stream()
            .map(order -> mapToVendorDto(order, vendor.getId()))
            .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public OrderDto getVendorOrderById(String username, Long orderId) {
        Vendor vendor = resolveVendor(username);
        Order order = orderRepository.findByIdContainingVendorItems(orderId, vendor.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Order not found or access unauthorized for ID: " + orderId));
        return mapToVendorDto(order, vendor.getId());
    }

    /**
     * Updates the fulfillment status of one of the vendor's own items, returns stock on cancellation,
     * and rolls the order status up from all item statuses.
     */
    @Transactional
    public OrderDto updateVendorItemStatus(String username, Long orderId, Long itemId, ItemFulfillmentStatus newStatus) {
        if (newStatus == null) {
            throw new BadRequestException("Fulfillment status is required");
        }
        Vendor vendor = resolveVendor(username);
        Order order = orderRepository.findByIdContainingVendorItems(orderId, vendor.getId())
            .orElseThrow(() -> new ResourceNotFoundException("Order not found or access unauthorized for ID: " + orderId));

        OrderItem item = order.getItems().stream()
            .filter(i -> itemId.equals(i.getId()))
            .findFirst()
            .orElseThrow(() -> new ResourceNotFoundException("Order item not found with ID: " + itemId));

        if (!isOwnedBy(item, vendor.getId())) {
            throw new ResourceNotFoundException("Order item not found or access unauthorized for ID: " + itemId);
        }

        ItemFulfillmentStatus current = item.getFulfillmentStatus();
        if (current == newStatus) {
            return mapToVendorDto(order, vendor.getId());
        }
        if (current == ItemFulfillmentStatus.CANCELLED || current == ItemFulfillmentStatus.DELIVERED) {
            throw new BadRequestException("Item is already " + current + " and can no longer be changed");
        }

        if (newStatus == ItemFulfillmentStatus.CANCELLED) {
            Product product = item.getProduct();
            if (product != null) {
                product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
                productRepository.save(product);
            }
        }
        item.setFulfillmentStatus(newStatus);

        OrderStatus rolledUp = rollUpOrderStatus(order.getItems());
        if (rolledUp != null) {
            order.setStatus(rolledUp);
        }

        Order saved = orderRepository.save(order);
        return mapToVendorDto(saved, vendor.getId());
    }

    /**
     * Derives the order status from its items. OrderStatus has no SHIPPED/DELIVERED values, so:
     * all delivered (ignoring cancelled lines) maps to COMPLETED, all cancelled to CANCELLED,
     * any shipped to CONFIRMED (the order is in progress). Returns null to leave the status as it is.
     */
    static OrderStatus rollUpOrderStatus(List<OrderItem> items) {
        if (items == null || items.isEmpty()) {
            return null;
        }
        boolean allCancelled = items.stream().allMatch(i -> i.getFulfillmentStatus() == ItemFulfillmentStatus.CANCELLED);
        if (allCancelled) {
            return OrderStatus.CANCELLED;
        }
        boolean allDelivered = items.stream()
            .filter(i -> i.getFulfillmentStatus() != ItemFulfillmentStatus.CANCELLED)
            .allMatch(i -> i.getFulfillmentStatus() == ItemFulfillmentStatus.DELIVERED);
        if (allDelivered) {
            return OrderStatus.COMPLETED;
        }
        boolean anyShipped = items.stream().anyMatch(i -> i.getFulfillmentStatus() == ItemFulfillmentStatus.SHIPPED);
        if (anyShipped) {
            return OrderStatus.CONFIRMED;
        }
        return null;
    }

    private Vendor resolveVendor(String username) {
        return vendorRepository.findByUserUsername(username)
            .orElseThrow(() -> new UnauthorizedException("No vendor account found for the current user"));
    }

    private static boolean isOwnedBy(OrderItem item, Long vendorId) {
        return item.getVendor() != null && vendorId.equals(item.getVendor().getId());
    }

    private OrderDto mapToVendorDto(Order order, Long vendorId) {
        OrderDto dto = mapToDto(order);
        List<OrderItem> vendorItems = order.getItems() == null ? List.of()
            : order.getItems().stream().filter(i -> isOwnedBy(i, vendorId)).collect(Collectors.toList());
        dto.setItems(vendorItems.stream().map(this::mapItemToDto).collect(Collectors.toList()));
        dto.setVendorSubtotal(vendorItems.stream()
            .map(OrderItem::getTotalPrice)
            .reduce(BigDecimal.ZERO, BigDecimal::add));
        return dto;
    }

    private String generateOrderNumber() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyMMddHHmm"));
        int random = new Random().nextInt(900) + 100;
        return "EG-" + timestamp + "-" + random;
    }

    public OrderDto mapToDto(Order order) {
        OrderDto dto = new OrderDto();
        dto.setId(order.getId());
        dto.setOrderNumber(order.getOrderNumber());
        dto.setCustomerId(order.getCustomer().getId());
        dto.setStatus(order.getStatus());
        dto.setTotalAmount(order.getTotalAmount());
        dto.setCustomerName(order.getCustomerName());
        dto.setCustomerPhone(order.getCustomerPhone());
        dto.setDeliveryAddress(order.getDeliveryAddress());
        dto.setOrderNotes(order.getOrderNotes());
        dto.setCreatedAt(order.getCreatedAt());

        if (order.getItems() != null) {
            dto.setItems(order.getItems().stream().map(this::mapItemToDto).collect(Collectors.toList()));
        }

        return dto;
    }

    private OrderDto.OrderItemDto mapItemToDto(OrderItem item) {
        OrderDto.OrderItemDto itemDto = new OrderDto.OrderItemDto(
            item.getId(),
            item.getProduct() != null ? item.getProduct().getId() : null,
            item.getProductName(),
            item.getQuantity(),
            item.getUnitPrice(),
            item.getTotalPrice()
        );
        if (item.getVendor() != null) {
            itemDto.setVendorId(item.getVendor().getId());
            itemDto.setVendorName(item.getVendor().getStoreName());
        }
        itemDto.setFulfillmentStatus(item.getFulfillmentStatus());
        return itemDto;
    }
}
