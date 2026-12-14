package com.coding.repository;

import com.coding.dto.response.UserDashboardSummaryResponse;
import com.coding.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    boolean existsByPhone(String phone);

    Optional<User> findByPhone(String phone);

    @Query("SELECT DISTINCT u FROM User u LEFT JOIN FETCH u.roles ORDER BY u.createdAt DESC")
    List<User> findAllWithRolesOrderByCreatedAtDesc();

    @Query("""
        SELECT new com.coding.dto.response.UserDashboardSummaryResponse(
            COUNT(DISTINCT u.id),
            COUNT(DISTINCT CASE WHEN UPPER(r) = 'ROLE_ADMIN' OR UPPER(r) = 'ADMIN' THEN u.id END)
        )
        FROM User u
        LEFT JOIN u.roles r
    """)
    UserDashboardSummaryResponse getUserDashboardSummary();

}
