package com.coding.dto.response;

public record UserDashboardSummaryResponse(
        long totalUsers,
        long adminCount
) {

    public static final UserDashboardSummaryResponse EMPTY = new UserDashboardSummaryResponse(0L, 0L);

}
