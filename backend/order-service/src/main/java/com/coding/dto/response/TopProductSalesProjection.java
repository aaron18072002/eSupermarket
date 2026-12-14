package com.coding.dto.response;

import java.math.BigDecimal;

public record TopProductSalesProjection(
        String productSku,
        String productName,
        long unitsSold,
        BigDecimal totalRevenue
) {}
