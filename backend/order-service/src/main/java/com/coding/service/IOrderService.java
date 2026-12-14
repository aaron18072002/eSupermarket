package com.coding.service;

import com.coding.dto.request.CreateOrderRequest;
import com.coding.dto.response.DashboardSummaryResponse;
import com.coding.dto.response.OrderResponse;
import com.coding.dto.response.PagedResponse;
import com.coding.model.OrderStatus;

import java.util.List;
import java.util.UUID;

public interface IOrderService {

    OrderResponse createOrder(CreateOrderRequest request);

    OrderResponse readOrderById(UUID id);

    OrderResponse readOrderByOrderCode(String orderCode);

    List<OrderResponse> readOrdersByUserId(UUID userId);

    List<OrderResponse> readAllOrders();

    PagedResponse<OrderResponse> readPagedOrders(
            int page,
            int size,
            OrderStatus status,
            String query);

    DashboardSummaryResponse readDashboardSummary();

    OrderResponse updateOrderStatus(UUID id, OrderStatus status);

}
