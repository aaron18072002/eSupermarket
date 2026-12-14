package com.coding.dto.response;

import java.math.BigDecimal;

public record DashboardMetricsProjection(
        BigDecimal totalRevenue,
        long totalOrders,
        long paidOrders,
        long processingOrders,
        long shippedOrders,
        long deliveredOrders,
        long pendingOrders,
        long cancelledOrders
) {

    public static final DashboardMetricsProjection EMPTY = new DashboardMetricsProjection(
            BigDecimal.ZERO, 0L, 0L, 0L, 0L, 0L, 0L, 0L);

}
