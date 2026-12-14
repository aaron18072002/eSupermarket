# 🛒 Cart & Checkout Flow Documentation (`/cart`)

End-to-end shopping bag management, JWT-authenticated checkout submission, and customer order history across Next.js (`:3000`), API Gateway (`:8080`), `order-service` (`:8083`), and `order_db` (`:5437`).

| Attribute | Value |
| :--- | :--- |
| **Route URL** | `/cart` |
| **Page Entry (RSC)** | `frontend\src\app\cart\page.tsx` (`CartPage`) |
| **Interactive Leaf** | `frontend\src\app\cart\_components\CartClient.tsx` (`CartClient`) |
| **Frontend Services** | `readCartItems`, `updateCartItemQuantity`, `deleteCartItem`, `deleteAllCartItems`, `calculateCartSummary` (`cartService.ts`); `createOrder`, `readOrdersByUserId` (`orderService.ts`) |
| **Gateway Edge** | `POST http://localhost:8080/api/v1/orders`, `GET /api/v1/orders/user/{userId}` (`AuthenticationFilter` requires Bearer JWT) |
| **Microservice & DB** | `order-service` (`:8083`) → `order_db` (`:5437` — `orders`, `order_items`) |

---

## 1. 📊 Visual End-to-End Flow

![Cart & Checkout Flow](../diagrams/cartCheckoutFlow.svg)

<details>
<summary>View Mermaid Source (rendered via beautiful-mermaid)</summary>

```mermaid
sequenceDiagram
    participant C as CartClient :3000
    participant G as API Gateway :8080
    participant O as Order Service :8083
    participant DB as order_db :5437
    C->>C: Read cart + JWT from localStorage
    C->>G: POST /api/v1/orders (Bearer JWT)
    G->>G: AuthenticationFilter verify HS256
    G->>O: Forward lb://order-service
    O->>DB: INSERT orders + order_items
    DB-->>O: Saved Order (ORD... PROCESSING)
    O-->>C: 201 ApiResponse OrderResponse
    C->>C: Clear cart & show Order Confirmation
```

</details>

---

## 2. 🔍 Deep Layer-by-Layer Trace

1. **Client Cart & Auth Hydration (`:3000`):** `CartClient.tsx` (lines 48–75) loads `"esupermarket_cart"` and `accessToken` / `userProfile` from `localStorage`. When signed in, it pre-fills recipient fields (`customerName`, `customerEmail`, `customerPhone`, `shippingAddress`) and fetches `readOrdersByUserId(profile.id, token)`. Unauthenticated shoppers see a link to `/login?redirect=/cart`.
2. **Checkout Request (`POST /api/v1/orders`):** Submitting the form invokes `createOrder(payload, authToken)` (`orderService.ts`, lines 8–19). API Gateway (`AuthenticationFilter`) validates the HS256 JWT signature and forwards the request to `lb://order-service`.
3. **Order Persistence (`:8083` → `:5437`):** `OrderController.createOrder` (`OrderController.java`, lines 38–48) validates `CreateOrderRequest` and calls `OrderServiceImpl.createOrder` (`OrderServiceImpl.java`, lines 48–70), generating a unique `ORD...` code via `static final SecureRandom`, computing item subtotals, and persisting `Order` (`PROCESSING`) + `OrderItem` snapshots into `order_db`.
4. **Confirmation & Live Sync:** On `201 CREATED`, `CartClient` clears `"esupermarket_cart"` via `deleteAllCartItems()`, resets the header Cart badge to `0`, displays the confirmed order card, and refreshes customer order history.

---

## 3. 🔗 Verified Source References

* `frontend\src\app\cart\page.tsx` (lines 12–28) — `CartPage` RSC shell.
* `frontend\src\app\cart\_components\CartClient.tsx` (lines 31–532) — `CartClient`, `handlePlaceOrder`, `loadOrderHistory`.
* `frontend\src\services\cartService.ts` (lines 28–120) — `readCartItems`, `updateCartItemQuantity`, `deleteCartItem`, `deleteAllCartItems`, `calculateCartSummary`.
* `frontend\src\services\orderService.ts` (lines 8–29) — `createOrder`, `readOrdersByUserId`.
* `frontend\src\types\cart.ts` (lines 3–30) — `CartItem`, `CreateOrderPayload`, `CreateOrderItemPayload`.
* `backend\order-service\src\main\java\com\coding\controller\OrderController.java` (lines 38–87) — `createOrder`, `readOrdersByUserId`.
