package com.coding.service.impl;

import com.coding.dto.request.CreateOrderRequest;
import com.coding.dto.response.DashboardMetricsProjection;
import com.coding.dto.response.DashboardSummaryResponse;
import com.coding.dto.response.OrderResponse;
import com.coding.dto.response.PagedResponse;
import com.coding.dto.response.TopProductSalesProjection;
import com.coding.exception.ResourceNotFoundException;
import com.coding.mapper.OrderMapper;
import com.coding.model.Order;
import com.coding.model.OrderItem;
import com.coding.model.OrderStatus;
import com.coding.model.PaymentMethod;
import com.coding.repository.OrderRepository;
import com.coding.service.IOrderService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional
public class OrderServiceImpl implements IOrderService {

    private final OrderRepository orderRepository;
    private final OrderMapper orderMapper;

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final int MAX_PAGE_SIZE = 50;
    private static final Pageable TOP_PRODUCTS_PAGEABLE = PageRequest.of(0, 5);
    private static final List<OrderStatus> REVENUE_STATUSES = List.of(
            OrderStatus.PAID,
            OrderStatus.PROCESSING,
            OrderStatus.DELIVERED
    );

    @Override
    public OrderResponse createOrder(CreateOrderRequest request) {
        Order order = this.orderMapper.toEntity(request);
        String orderCode = generateUniqueOrderCode();
        order.setOrderCode(orderCode);

        // Map items and calculate total amount
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (var itemReq : request.items()) {
            OrderItem item = this.orderMapper.toItemEntity(itemReq);
            totalAmount = totalAmount.add(item.getSubtotal());
            order.addItem(item);
        }
        order.setTotalAmount(totalAmount);

        // Set status and payment details for cash / COD order
        PaymentMethod method = request.paymentMethod() != null ? request.paymentMethod() : PaymentMethod.COD;
        order.setPaymentMethod(method);
        order.setStatus(OrderStatus.PROCESSING);

        Order savedOrder = this.orderRepository.save(order);
        log.info("Created new cash order [{}] with total amount: {} VND", orderCode, totalAmount);
        return this.orderMapper.toResponse(savedOrder);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse readOrderById(UUID id) {
        Order order = this.orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + id));
        return this.orderMapper.toResponse(order);
    }

    @Override
    @Transactional(readOnly = true)
    public OrderResponse readOrderByOrderCode(String orderCode) {
        Order order = this.orderRepository.findByOrderCode(orderCode)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with code: " + orderCode));
        return this.orderMapper.toResponse(order);
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> readOrdersByUserId(UUID userId) {
        return this.orderRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(order -> this.orderMapper.toResponse(order))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<OrderResponse> readAllOrders() {
        return this.orderRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(order -> this.orderMapper.toResponse(order))
                .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PagedResponse<OrderResponse> readPagedOrders(
            int page,
            int size,
            OrderStatus status,
            String query) {
        int safePage = Math.max(page, 0);
        int safeSize = Math.min(Math.max(size, 1), MAX_PAGE_SIZE);
        Pageable pageable = PageRequest.of(safePage, safeSize);
        String trimmedQuery = query != null ? query.trim() : "";

        Page<Order> orderPage;
        if (trimmedQuery.isEmpty()) {
            orderPage = status != null
                    ? this.orderRepository.findByStatusOrderByCreatedAtDesc(status, pageable)
                    : this.orderRepository.findAllByOrderByCreatedAtDesc(pageable);
        } else {
            orderPage = status != null
                    ? this.orderRepository.searchOrdersByStatus(status, trimmedQuery, pageable)
                    : this.orderRepository.searchAllOrders(trimmedQuery, pageable);
        }

        List<OrderResponse> items = orderPage.getContent()
                .stream()
                .map(order -> this.orderMapper.toResponse(order))
                .toList();

        return new PagedResponse<>(
                items,
                orderPage.getNumber(),
                orderPage.getSize(),
                orderPage.getTotalElements(),
                orderPage.getTotalPages()
        );
    }

    @Override
    @Transactional(readOnly = true)
    public DashboardSummaryResponse readDashboardSummary() {
        var metrics = Optional.ofNullable(this.orderRepository.getDashboardMetrics())
                .orElse(DashboardMetricsProjection.EMPTY);

        List<OrderResponse> recentOrders = this.orderRepository
                .findTop10ByOrderByCreatedAtDesc()
                .stream()
                .map(order -> this.orderMapper.toResponse(order))
                .toList();

        List<TopProductSalesProjection> topSellingProducts = Optional.ofNullable(
                this.orderRepository.findTopSellingProducts(REVENUE_STATUSES, TOP_PRODUCTS_PAGEABLE)
        ).orElse(List.of());

        return new DashboardSummaryResponse(
                metrics.totalRevenue() != null ? metrics.totalRevenue() : BigDecimal.ZERO,
                metrics.totalOrders(),
                metrics.paidOrders(),
                metrics.processingOrders(),
                metrics.shippedOrders(),
                metrics.deliveredOrders(),
                metrics.pendingOrders(),
                metrics.cancelledOrders(),
                recentOrders,
                topSellingProducts
        );
    }

    @Override
    public OrderResponse updateOrderStatus(UUID id, OrderStatus status) {
        Order order = this.orderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with ID: " + id));

        order.setStatus(status);
        if (status == OrderStatus.PAID && order.getPaidAt() == null) {
            order.setPaidAt(LocalDateTime.now());
        }

        Order savedOrder = this.orderRepository.save(order);
        log.info("Updated order [{}] status to {}", savedOrder.getOrderCode(), status);
        return this.orderMapper.toResponse(savedOrder);
    }

    private String generateUniqueOrderCode() {
        String code;
        do {
            int randomNum = 10000000 + RANDOM.nextInt(90000000);
            code = "ORD" + randomNum;
        } while (this.orderRepository.existsByOrderCode(code));
        return code;
    }

}
