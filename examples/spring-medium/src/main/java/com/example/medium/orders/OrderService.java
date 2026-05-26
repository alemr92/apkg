package com.example.medium.orders;

import com.example.medium.products.ProductService;
import com.example.medium.shared.InventoryService;
import com.example.medium.shared.NotificationService;
import com.example.medium.users.UserService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

/**
 * OrderService — fat service (smell deliberado para demo de APKG).
 * Orquesta users, products, inventory, notifications y la persistencia
 * de pedidos en un solo servicio. Debería dividirse en OrderCreationService,
 * OrderFulfillmentService y OrderQueryService.
 */
@Service
public class OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ProductService productService;
    private final UserService userService;
    private final NotificationService notificationService;
    private final InventoryService inventoryService;

    public OrderService(
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            ProductService productService,
            UserService userService,
            NotificationService notificationService,
            InventoryService inventoryService) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.productService = productService;
        this.userService = userService;
        this.notificationService = notificationService;
        this.inventoryService = inventoryService;
    }

    public List<OrderDTO> findAll() {
        return orderRepository.findAll().stream().map(OrderDTO::from).collect(Collectors.toList());
    }

    public Optional<OrderDTO> findById(Long id) {
        return orderRepository.findById(id).map(OrderDTO::from);
    }

    public List<OrderDTO> findByUser(Long userId) {
        return orderRepository.findByUserId(userId).stream().map(OrderDTO::from).collect(Collectors.toList());
    }

    public List<OrderDTO> findByStatus(String status) {
        return orderRepository.findByStatus(Order.Status.valueOf(status))
                .stream().map(OrderDTO::from).collect(Collectors.toList());
    }

    @Transactional
    public OrderDTO createOrder(CreateOrderRequest request) {
        // Validate user exists
        userService.findById(request.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + request.getUserId()));

        // Validate and reserve stock
        if (request.getLines() == null || request.getLines().isEmpty()) {
            throw new IllegalArgumentException("Order must have at least one line");
        }
        for (CreateOrderRequest.OrderLineRequest line : request.getLines()) {
            if (!inventoryService.checkAvailability(line.getProductId(), line.getQuantity())) {
                throw new IllegalStateException("Insufficient stock for product: " + line.getProductId());
            }
        }

        Order order = new Order(request.getUserId());
        orderRepository.save(order);

        BigDecimal total = BigDecimal.ZERO;
        for (CreateOrderRequest.OrderLineRequest line : request.getLines()) {
            var product = productService.findById(line.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException("Product not found: " + line.getProductId()));
            OrderItem item = new OrderItem(order, product.getId(), product.getName(), line.getQuantity(), product.getPrice());
            orderItemRepository.save(item);
            inventoryService.reserveStock(product.getId(), line.getQuantity());
            total = total.add(item.getSubtotal());
        }
        order.setTotal(total);
        order.setStatus(Order.Status.CONFIRMED);
        orderRepository.save(order);

        notificationService.sendOrderConfirmation(order.getUserId(), order.getId(), total);
        return OrderDTO.from(order);
    }

    @Transactional
    public Optional<OrderDTO> cancelOrder(Long id) {
        return orderRepository.findById(id).map(order -> {
            if (order.getStatus() == Order.Status.SHIPPED || order.getStatus() == Order.Status.DELIVERED) {
                throw new IllegalStateException("Cannot cancel order in status: " + order.getStatus());
            }
            // Release reserved stock
            order.getItems().forEach(item ->
                    inventoryService.releaseStock(item.getProductId(), item.getQuantity()));
            order.setStatus(Order.Status.CANCELLED);
            orderRepository.save(order);
            notificationService.sendOrderCancellation(order.getUserId(), order.getId());
            return OrderDTO.from(order);
        });
    }

    @Transactional
    public Optional<OrderDTO> updateStatus(Long id, String newStatus) {
        return orderRepository.findById(id).map(order -> {
            order.setStatus(Order.Status.valueOf(newStatus));
            orderRepository.save(order);
            if (Order.Status.SHIPPED.name().equals(newStatus)) {
                notificationService.sendShipmentNotification(order.getUserId(), order.getId());
            }
            return OrderDTO.from(order);
        });
    }

    public BigDecimal calculateOrderTotal(Long orderId) {
        return orderRepository.findById(orderId)
                .map(Order::getTotal)
                .orElse(BigDecimal.ZERO);
    }

    public long countPendingOrders() {
        return orderRepository.countByStatus(Order.Status.PENDING);
    }

    public List<OrderDTO> getPendingOrders() {
        return findByStatus(Order.Status.PENDING.name());
    }
}
