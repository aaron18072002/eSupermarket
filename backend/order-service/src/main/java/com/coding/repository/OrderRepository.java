package com.coding.repository;

import com.coding.dto.response.DashboardMetricsProjection;
import com.coding.dto.response.TopProductSalesProjection;
import com.coding.model.Order;
import com.coding.model.OrderStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface OrderRepository extends JpaRepository<Order, UUID> {

    Optional<Order> findByOrderCode(String orderCode);

    boolean existsByOrderCode(String orderCode);

    List<Order> findByUserIdOrderByCreatedAtDesc(UUID userId);

    List<Order> findAllByOrderByCreatedAtDesc();

    Page<Order> findAllByOrderByCreatedAtDesc(Pageable pageable);

    Page<Order> findByStatusOrderByCreatedAtDesc(OrderStatus status, Pageable pageable);

    List<Order> findTop10ByOrderByCreatedAtDesc();

    long countByStatus(OrderStatus status);

    @Query("""
        SELECT COALESCE(SUM(o.totalAmount), 0)
        FROM Order o
        WHERE o.status = com.coding.model.OrderStatus.PAID
           OR o.status = com.coding.model.OrderStatus.PROCESSING
           OR o.status = com.coding.model.OrderStatus.DELIVERED
    """)
    BigDecimal sumTotalRevenue();

    @Query("""
        SELECT new com.coding.dto.response.DashboardMetricsProjection(
            COALESCE(SUM(CASE
                WHEN o.status = com.coding.model.OrderStatus.PAID
                  OR o.status = com.coding.model.OrderStatus.PROCESSING
                  OR o.status = com.coding.model.OrderStatus.DELIVERED
                THEN o.totalAmount ELSE 0 END), 0),
            COUNT(o),
            COUNT(CASE WHEN o.status = com.coding.model.OrderStatus.PAID THEN 1 END),
            COUNT(CASE WHEN o.status = com.coding.model.OrderStatus.PROCESSING THEN 1 END),
            COUNT(CASE WHEN o.status = com.coding.model.OrderStatus.SHIPPED THEN 1 END),
            COUNT(CASE WHEN o.status = com.coding.model.OrderStatus.DELIVERED THEN 1 END),
            COUNT(CASE WHEN o.status = com.coding.model.OrderStatus.PENDING_PAYMENT THEN 1 END),
            COUNT(CASE WHEN o.status = com.coding.model.OrderStatus.CANCELLED THEN 1 END)
        )
        FROM Order o
    """)
    DashboardMetricsProjection getDashboardMetrics();

    @Query("""
        SELECT new com.coding.dto.response.TopProductSalesProjection(
            oi.productSku,
            oi.productName,
            COALESCE(SUM(oi.quantity), 0L),
            COALESCE(SUM(oi.subtotal), 0)
        )
        FROM Order o
        INNER JOIN o.items oi
        WHERE o.status IN :statuses
        GROUP BY oi.productSku, oi.productName
        ORDER BY SUM(oi.subtotal) DESC
    """)
    List<TopProductSalesProjection> findTopSellingProducts(
            @Param("statuses") List<OrderStatus> statuses,
            Pageable pageable);

    @Query("""
        SELECT o FROM Order o
        WHERE LOWER(o.orderCode) LIKE LOWER(CONCAT('%', :query, '%'))
           OR LOWER(o.customerName) LIKE LOWER(CONCAT('%', :query, '%'))
           OR LOWER(COALESCE(o.customerEmail, '')) LIKE LOWER(CONCAT('%', :query, '%'))
           OR LOWER(o.customerPhone) LIKE LOWER(CONCAT('%', :query, '%'))
        ORDER BY o.createdAt DESC
    """)
    Page<Order> searchAllOrders(@Param("query") String query, Pageable pageable);

    @Query("""
        SELECT o FROM Order o
        WHERE o.status = :status
          AND (LOWER(o.orderCode) LIKE LOWER(CONCAT('%', :query, '%'))
            OR LOWER(o.customerName) LIKE LOWER(CONCAT('%', :query, '%'))
            OR LOWER(COALESCE(o.customerEmail, '')) LIKE LOWER(CONCAT('%', :query, '%'))
            OR LOWER(o.customerPhone) LIKE LOWER(CONCAT('%', :query, '%')))
        ORDER BY o.createdAt DESC
    """)
    Page<Order> searchOrdersByStatus(
            @Param("status") OrderStatus status,
            @Param("query") String query,
            Pageable pageable);

}
