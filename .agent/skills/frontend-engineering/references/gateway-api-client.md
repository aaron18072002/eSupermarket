# 🌐 North-South API Gateway Integration & Contracts Reference

This document defines the communication contract between the Next.js Storefront (`http://localhost:3000`) and the Spring Cloud API Gateway (`http://localhost:8080/api/v1/...`).

---

## 1. 🚪 Edge Routing & Topology

All frontend data requests MUST enter through the API Gateway on port `8080`. Frontend code must NEVER call internal microservice ports (`8081`, `8082`, `8083`, `8084`) directly.

```mermaid
flowchart TD
    Browser["🖥️ Browser Client\n(Port 3000)"]
    NextRSC["⚡ Next.js App Router (RSC)\n(Port 3000)"]
    Gateway["🚪 Spring Cloud Gateway\n(Port 8080 /api/v1/...)"]
    
    subgraph PrivateMicroservices ["Private Internal Network"]
        Catalog["📦 catalog-service (:8081)"]
        User["👤 user-service (:8082)"]
        Order["🛒 order-service (:8083)"]
        Inventory["📋 inventory-service (:8084)"]
    end

    Browser -->|Direct Client Request / Mutating Actions| Gateway
    NextRSC -->|Server-Side Fetch with Cache Tags| Gateway
    Gateway -->|Forward: lb://CATALOG-SERVICE| Catalog
    Gateway -->|Forward: lb://USER-SERVICE| User
    Gateway -->|Forward: lb://ORDER-SERVICE| Order
    Gateway -->|Forward: lb://INVENTORY-SERVICE| Inventory
```

---

## 2. 📦 Uniform Response Envelope: `ApiResponse<T>`

Every REST endpoint routed through the Gateway returns data wrapped in the uniform `ApiResponse<T>` envelope:

```typescript
export interface ApiResponse<T> {
  status: number;
  message: string;
  data: T;
}
```

### JSON Response Example
```json
{
  "status": 200,
  "message": "Product retrieved successfully",
  "data": {
    "id": "d0000000-0000-0000-0000-000000000001",
    "sku": "PROD-APP-001",
    "name": "Sample Smart Appliance 55 inch",
    "price": 10490000,
    "imageUrls": ["/images/default-product.svg"],
    "attributes": [
      { "attrKey": "Screen", "attrValue": "55 inch 4K" },
      { "attrKey": "RefreshRate", "attrValue": "60 Hz" }
    ]
  }
}
```

---

## 3. 🚨 HTTP Status Code Mapping Matrix

The frontend API client must explicitly translate backend response statuses into deterministic client behaviors:

| HTTP Status | Spring Boot Exception Source | Meaning & Scenario | Frontend Handling Strategy |
| :--- | :--- | :--- | :--- |
| **`200 OK` / `201 CREATED`** | Success | Request succeeded. | Unwrap and return `response.data`. |
| **`400 BAD_REQUEST`** | `MethodArgumentNotValidException`, `IllegalArgumentException` | Form validation failure, malformed payload. | Extract error messages and display inline on form fields. |
| **`401 UNAUTHORIZED`** | `UnauthorizedException` | Missing, malformed, or expired JWT token. | Clear auth token state; redirect user to `/login?redirect=...`. |
| **`403 FORBIDDEN`** | `AccessDeniedException` | Insufficient RBAC roles (e.g. non-admin accessing admin portal). | Display access denied screen or redirect to home with flash message. |
| **`404 NOT_FOUND`** | `ResourceNotFoundException` | Resource ID / slug does not exist. | In RSC: call Next.js `notFound()`. In client: display 404 empty state. |
| **`409 CONFLICT`** | `DuplicateResourceException` | Uniqueness violation (SKU, barcode, email already exists). | Display descriptive collision alert to user without crash. |
| **`500 INTERNAL_ERROR`** | `Exception` | Unhandled backend failure. | Catch in Next.js `error.tsx` boundary; log error and display fallback. |

---

## 4. ⚡ Axios Gateway Client Pattern

All Server Components (RSC) and interactive Client Components share pure Axios helpers in `apiClient.ts`:

```typescript
export const readProducts = async (): Promise<ApiResponse<Product[]>> => {
  return readGatewayResource<Product[]>("/api/v1/products");
};

export const searchProducts = async (query: string): Promise<ApiResponse<Product[]>> => {
  return readGatewayResource<Product[]>("/api/v1/products/search", undefined, {
    query: query.trim(),
  });
};
```

---

## 5. 🏷️ Standard Action Method Prefixes

All API client methods and Server Actions must use standard action prefixes:

- `create...` -> `createOrder`, `createCartItem`, `createReview`
- `read...` -> `readProducts`, `readProductBySlug`, `readUserSession`
- `search...` -> `searchCatalog`, `searchProductsByKeywords`
- `update...` -> `updateCartItemQuantity`, `updateUserProfile`
- `delete...` -> `deleteCartItem`, `deleteOrderDraft`
- `convert...` -> `convertApiResponse`, `convertApiError` *(strictly use `convert...` instead of `parse...`)*

---

## 6. 🔒 Pure Functional & Session Standards (Zero Classes)

- **Pure Functional Design:** All API communication is handled through pure exported functions in `camelCase` modules (e.g., `apiClient.ts`, `authService.ts`). Classes (`class ... extends Error`) are strictly prohibited in the frontend layer.
- **Plain Error Messages:** Always return or throw plain descriptive error text without bracketed tags like `[ERROR]` or `[FAIL-FAST CONFIG ERROR]`.
- **Direct Response Convention:** Functions consume and return the uniform `ApiResponse<T>` contract (`response.status`, `response.message`, `response.data`). Do not introduce `Result` abstractions.
- **Client Session Storage:** JWT tokens (`accessToken`, `refreshToken`, and user profiles) must be stored in browser `localStorage` (not cookies). Pure helper functions manage persistence:
  ```typescript
  export const storeAuthTokens = (authData: AuthResponse): void => {
    if (typeof window === "undefined") return;
    localStorage.setItem("accessToken", authData.accessToken);
    localStorage.setItem("refreshToken", authData.refreshToken);
    localStorage.setItem("tokenType", authData.tokenType);
    localStorage.setItem("userProfile", JSON.stringify(authData.user));
  };
  ```
