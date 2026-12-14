package com.coding.dto.response;

import java.math.BigDecimal;
import java.util.List;

public record DashboardSummaryResponse(
        BigDecimal totalRevenue,
        long totalOrders,
        long paidOrders,
        long processingOrders,
        long shippedOrders,
        long deliveredOrders,
        long pendingOrders,
        long cancelledOrders,
        List<OrderResponse> recentOrders,
        List<TopProductSalesProjection> topSellingProducts
) {}
