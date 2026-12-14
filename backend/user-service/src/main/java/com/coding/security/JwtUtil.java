package com.coding.security;

import com.coding.exception.AccessDeniedException;
import com.coding.exception.UnauthorizedException;
import com.coding.model.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.UUID;

@Slf4j
@Component
public class JwtUtil {

    private static final String BEARER_PREFIX = "Bearer ";
    private static final List<String> ADMIN_ROLE_NAMES = List.of("ROLE_ADMIN", "ADMIN");

    private final SecretKey secretKey;

    @Getter
    private final long accessTokenExpirationMs;

    @Getter
    private final long refreshTokenExpirationMs;

    public JwtUtil(
            @Value("${application.jwt.secret}") String secret,
            @Value("${application.jwt.access-token-expiration-ms}") long accessTokenExpirationMs,
            @Value("${application.jwt.refresh-token-expiration-ms}") long refreshTokenExpirationMs
    ) {
        this.secretKey = deriveSigningKey(secret);
        this.accessTokenExpirationMs = accessTokenExpirationMs;
        this.refreshTokenExpirationMs = refreshTokenExpirationMs;
    }

    /**
     * Derives a deterministic 256-bit HMAC key from any input secret using SHA-256.
     * Matches the derivation algorithm used by API Gateway.
     */
    public static SecretKey deriveSigningKey(String secret) {
        try {
            MessageDigest sha256 = MessageDigest.getInstance("SHA-256");
            byte[] keyBytes = sha256.digest(secret.getBytes(StandardCharsets.UTF_8));
            return Keys.hmacShaKeyFor(keyBytes);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm not available", e);
        }
    }

    /**
     * Generates a signed JWT access token for an authenticated user.
     */
    public String generateAccessToken(User user) {
        long now = System.currentTimeMillis();
        return Jwts.builder()
                .subject(user.getId().toString())
                .claim("email", user.getEmail())
                .claim("fullName", user.getFullName())
                .claim("roles", user.getRoles())
                .issuedAt(new Date(now))
                .expiration(new Date(now + accessTokenExpirationMs))
                .signWith(secretKey)
                .compact();
    }

    /**
     * Generates a random secure UUID string for refresh tokens.
     */
    public String generateRefreshTokenString() {
        return UUID.randomUUID().toString().replace("-", "")
                + UUID.randomUUID().toString().replace("-", "");
    }

    /**
     * Parses and verifies signature & claims of a signed JWT token.
     */
    public Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(secretKey)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    /**
     * Extracts user ID from token subject.
     */
    public String extractUserId(String token) {
        return extractAllClaims(token).getSubject();
    }

    /**
     * Extracts user roles list from token claims.
     */
    public List<String> extractRoles(String token) {
        Claims claims = extractAllClaims(token);
        Object rolesObj = claims.get("roles");
        if (rolesObj instanceof Collection<?> collection) {
            return collection.stream()
                    .map(role -> role.toString())
                    .toList();
        }
        return List.of();
    }

    /**
     * Validates that the authorization header contains a valid JWT with ROLE_ADMIN.
     */
    public void validateAdminRole(String authHeader) {
        if (authHeader == null || !authHeader.startsWith(BEARER_PREFIX)) {
            throw new UnauthorizedException("Missing or invalid Authorization header. Expected 'Bearer <token>'");
        }

        String token = authHeader.substring(BEARER_PREFIX.length()).trim();
        try {
            List<String> roles = extractRoles(token);
            boolean isAdmin = roles.stream()
                    .anyMatch(role -> ADMIN_ROLE_NAMES.contains(role.toUpperCase()));

            if (!isAdmin) {
                log.warn("Access denied: caller lacks ROLE_ADMIN. Assigned roles: {}", roles);
                throw new AccessDeniedException("Access denied: Administrator privileges required");
            }
        } catch (ExpiredJwtException e) {
            log.warn("JWT token has expired: {}", e.getMessage());
            throw new UnauthorizedException("Authentication failed: JWT token has expired");
        } catch (JwtException | IllegalArgumentException e) {
            log.warn("Invalid JWT token: {}", e.getMessage());
            throw new UnauthorizedException("Authentication failed: Invalid JWT token");
        }
    }

    /**
     * Validates whether token signature is authentic and not expired.
     */
    public boolean validateToken(String token) {
        try {
            extractAllClaims(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            log.warn("Invalid JWT token: {}", e.getMessage());
            return false;
        }
    }

}
