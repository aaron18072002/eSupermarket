package com.coding.controller;

import com.coding.dto.request.CreateOrderRequest;
import com.coding.dto.request.UpdateOrderStatusRequest;
import com.coding.dto.response.ApiResponse;
import com.coding.dto.response.DashboardSummaryResponse;
import com.coding.dto.response.OrderResponse;
import com.coding.dto.response.PagedResponse;
import com.coding.model.OrderStatus;
import com.coding.security.JwtUtil;
import com.coding.service.IOrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@Tag(name = "Order Management", description = "Endpoints for order creation, order tracking, and dashboard analytics")
@RestController
@RequestMapping("/api/v1/orders")
@RequiredArgsConstructor
public class OrderController {

    private final IOrderService orderService;
    private final JwtUtil jwtUtil;

    @Operation(summary = "Create a new order")
    @PostMapping
    public ResponseEntity<ApiResponse<OrderResponse>> createOrder(
            @Valid @RequestBody CreateOrderRequest request) {
        OrderResponse response = this.orderService.createOrder(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(
                ApiResponse.<OrderResponse>builder()
                        .status(HttpStatus.CREATED.value())
                        .message("Order created successfully")
                        .data(response)
                        .build()
        );
    }

    @Operation(summary = "Get order details by order ID")
    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<OrderResponse>> readOrderById(@PathVariable UUID id) {
        OrderResponse response = this.orderService.readOrderById(id);
        return ResponseEntity.ok(
                ApiResponse.<OrderResponse>builder()
                        .status(HttpStatus.OK.value())
                        .message("Order retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    @Operation(summary = "Get order status by order code (used for checkout polling)")
    @GetMapping("/code/{orderCode}")
    public ResponseEntity<ApiResponse<OrderResponse>> readOrderByOrderCode(@PathVariable String orderCode) {
        OrderResponse response = this.orderService.readOrderByOrderCode(orderCode);
        return ResponseEntity.ok(
                ApiResponse.<OrderResponse>builder()
                        .status(HttpStatus.OK.value())
                        .message("Order status retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    @Operation(summary = "Get orders by customer user ID")
    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> readOrdersByUserId(@PathVariable UUID userId) {
        List<OrderResponse> response = this.orderService.readOrdersByUserId(userId);
        return ResponseEntity.ok(
                ApiResponse.<List<OrderResponse>>builder()
                        .status(HttpStatus.OK.value())
                        .message("User orders retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    @Operation(summary = "Get all orders (Admin Only)")
    @GetMapping
    public ResponseEntity<ApiResponse<List<OrderResponse>>> readAllOrders(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader) {
        this.jwtUtil.validateAdminRole(authHeader);
        List<OrderResponse> response = this.orderService.readAllOrders();
        return ResponseEntity.ok(
                ApiResponse.<List<OrderResponse>>builder()
                        .status(HttpStatus.OK.value())
                        .message("All orders retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    @Operation(summary = "Get paginated and filtered orders for Admin Dashboard (Admin Only)")
    @GetMapping("/paged")
    public ResponseEntity<ApiResponse<PagedResponse<OrderResponse>>> readPagedOrders(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) OrderStatus status,
            @RequestParam(required = false) String query) {
        this.jwtUtil.validateAdminRole(authHeader);
        PagedResponse<OrderResponse> response = this.orderService.readPagedOrders(
                page, size, status, query);
        return ResponseEntity.ok(
                ApiResponse.<PagedResponse<OrderResponse>>builder()
                        .status(HttpStatus.OK.value())
                        .message("Paged orders retrieved successfully")
                        .data(response)
                        .build()
        );
    }

    @Operation(summary = "Update order status (Admin Only)")
    @PutMapping("/{id}/status")
    public ResponseEntity<ApiResponse<OrderResponse>> updateOrderStatus(
            @PathVariable UUID id,
            @Valid @RequestBody UpdateOrderStatusRequest request,
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader) {
        this.jwtUtil.validateAdminRole(authHeader);
        OrderResponse response = this.orderService.updateOrderStatus(id, request.status());
        return ResponseEntity.ok(
                ApiResponse.<OrderResponse>builder()
                        .status(HttpStatus.OK.value())
                        .message("Order status updated successfully")
                        .data(response)
                        .build()
        );
    }

    @Operation(summary = "Get revenue and order metrics for the Admin Dashboard (Admin Only)")
    @GetMapping("/dashboard/summary")
    public ResponseEntity<ApiResponse<DashboardSummaryResponse>> readDashboardSummary(
            @RequestHeader(HttpHeaders.AUTHORIZATION) String authHeader) {
        this.jwtUtil.validateAdminRole(authHeader);
        DashboardSummaryResponse response = this.orderService.readDashboardSummary();
        return ResponseEntity.ok(
                ApiResponse.<DashboardSummaryResponse>builder()
                        .status(HttpStatus.OK.value())
                        .message("Dashboard summary retrieved successfully")
                        .data(response)
                        .build()
        );
    }

}
