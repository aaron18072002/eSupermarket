package com.coding.security;

import com.coding.exception.AccessDeniedException;
import com.coding.exception.UnauthorizedException;
import com.coding.model.User;
import com.coding.model.UserStatus;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.Set;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtUtilTest {

    private JwtUtil jwtUtil;
    private final String secret = "liverpoolvodich123456";
    private final long accessExpiration = 3600000; // 1 hour
    private final long refreshExpiration = 86400000; // 24 hours

    @BeforeEach
    void setUp() {
        jwtUtil = new JwtUtil(secret, accessExpiration, refreshExpiration);
    }

    @Test
    @DisplayName("Should generate valid access token containing user claims")
    void testGenerateAccessToken() {
        UUID userId = UUID.randomUUID();
        User user = User.builder()
                .id(userId)
                .email("john.doe@example.com")
                .fullName("John Doe")
                .status(UserStatus.ACTIVE)
                .roles(Set.of("ROLE_CUSTOMER"))
                .build();

        String token = jwtUtil.generateAccessToken(user);

        assertNotNull(token);
        assertTrue(jwtUtil.validateToken(token));
        assertEquals(userId.toString(), jwtUtil.extractUserId(token));
    }

    @Test
    @DisplayName("Should reject invalid token")
    void testInvalidToken() {
        String invalidToken = "invalid.token.string";
        assertFalse(jwtUtil.validateToken(invalidToken));
    }

    @Test
    @DisplayName("Should generate non-empty refresh token string")
    void testGenerateRefreshTokenString() {
        String refreshToken = jwtUtil.generateRefreshTokenString();
        assertNotNull(refreshToken);
        assertFalse(refreshToken.isBlank());
    }

    @Test
    @DisplayName("Should throw UnauthorizedException when Authorization header is missing")
    void testValidateAdminRoleMissingHeader() {
        assertThrows(UnauthorizedException.class, () -> jwtUtil.validateAdminRole(null));
        assertThrows(UnauthorizedException.class, () -> jwtUtil.validateAdminRole("Basic xyz"));
    }

    @Test
    @DisplayName("Should throw AccessDeniedException when token lacks ROLE_ADMIN")
    void testValidateAdminRoleNonAdmin() {
        User customer = User.builder()
                .id(UUID.randomUUID())
                .email("customer@example.com")
                .fullName("Customer")
                .status(UserStatus.ACTIVE)
                .roles(Set.of("ROLE_CUSTOMER"))
                .build();
        String token = jwtUtil.generateAccessToken(customer);

        assertThrows(AccessDeniedException.class, () -> jwtUtil.validateAdminRole("Bearer " + token));
    }

    @Test
    @DisplayName("Should pass validation when token contains ROLE_ADMIN")
    void testValidateAdminRoleSuccess() {
        User admin = User.builder()
                .id(UUID.randomUUID())
                .email("admin@example.com")
                .fullName("Admin")
                .status(UserStatus.ACTIVE)
                .roles(Set.of("ROLE_ADMIN", "ROLE_CUSTOMER"))
                .build();
        String token = jwtUtil.generateAccessToken(admin);

        assertDoesNotThrow(() -> jwtUtil.validateAdminRole("Bearer " + token));
    }

}
