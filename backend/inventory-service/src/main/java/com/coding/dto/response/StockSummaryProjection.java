package com.coding.dto.response;

public record StockSummaryProjection(
        long totalItems,
        long inStockItems,
        long lowStockItems,
        long outOfStockItems
) {

    public static final StockSummaryProjection EMPTY = new StockSummaryProjection(0L, 0L, 0L, 0L);

}
