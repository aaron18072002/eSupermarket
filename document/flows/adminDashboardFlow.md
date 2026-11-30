# 🛡️ Admin Dashboard Flow Documentation (`/dashboard`)

Complete end-to-end request and role-validation lifecycle for the `ROLE_ADMIN` executive dashboard across Next.js (`:3000`), API Gateway (`:8080`), Eureka (`:8761`), and downstream microservices (`:8081`–`:8084`).

| Attribute | Value |
| :--- | :--- |
| **Route URL** | `/dashboard` |
| **Page Entry (RSC)** | `frontend/src/app/dashboard/page.tsx` (`DashboardPage`) |
| **Interactive Leaf** | `frontend/src/app/dashboard/_components/AdminDashboardClient.tsx` (`AdminDashboardClient`) |
| **Frontend Services** | `readOrderDashboardSummary`, `readAllOrders`, `readInventoryDashboardSummary`, `readAllInventories`, `updateInventoryStock`, `createInventoryRecord`, `readAllUsers` (`dashboardService.ts`); `readProducts`, `readCategories`, `readBrands`, `readSuppliers`, `readProductGroups`, `readTags` (`catalogService.ts`); `validateAdminProfile` (`authService.ts`) |
| **Gateway Edge** | `GET/POST/PUT http://localhost:8080/api/v1/orders/**`, `/api/v1/inventories/**`, `/api/v1/users`, `/api/v1/products/**` (`AuthenticationFilter` requires Bearer JWT) |
| **Microservices** | `order-service` (`:8083`), `inventory-service` (`:8084`), `catalog-service` (`:8081`), `user-service` (`:8082`) |
| **Databases** | `order_db` (`:5437`), `inventory_db` (`:5438`), `catalog_db` (`:5435`), `user_db` (`:5436`) |

---

## 1. 📊 Visual End-to-End Flow

### Terminal-Safe Overview (Unicode Box Art)

```text
┌────────────────────────────────────────────────────────┐
│ 1. NEXT.JS RSC & CLIENT SESSION GATE (:3000)           │
│    DashboardPage preloads public catalog (ISR 60s)     │
│    AdminDashboardClient reads localStorage JWT+roles   │
│    Missing -> 401 Gate | No ROLE_ADMIN -> 403 Gate     │
└───────────────────────────┬────────────────────────────┘
                            │ Bearer <JWT> (Promise.all)
                            ▼
┌────────────────────────────────────────────────────────┐
│ 2. API GATEWAY (:8080) & EUREKA (:8761)                │
│    CORS allows :3000 | AuthenticationFilter validates  │
│    HS256 signature & exp -> forwards Auth header       │
└───────────────────────────┬────────────────────────────┘
                            │ lb:// lookup via Eureka
                            ▼
┌────────────────────────────────────────────────────────┐
│ 3. DOWNSTREAM MICROSERVICES & RBAC (:8081 - :8084)     │
│    Order (:8083) & Inventory (:8084) validate          │
│    ROLE_ADMIN via local SHA-256 JwtUtil                │
│    User (:8082) & Catalog (:8081) serve master lists   │
└───────────────────────────┬────────────────────────────┘
                            │ JDBC / JPA queries
                            ▼
┌────────────────────────────────────────────────────────┐
│ 4. ISOLATED POSTGRESQL DATABASES (:5435 - :5438)       │
│    order_db: single-pass JPQL metrics + top 10 orders  │
│    inventory_db: StockSummaryProjection + low stock    │
│    catalog_db & user_db: products, groups, tags, users │
└───────────────────────────┬────────────────────────────┘
                            │ ApiResponse JSON envelopes
                            ▼
┌────────────────────────────────────────────────────────┐
│ 5. RESPONSE CONVERSION & DASHBOARD PANELS              │
│    convertApiResponse() handles 200/401/403/503        │
│    Renders KPI cards, Orders, Stock, Catalog & Users   │
└────────────────────────────────────────────────────────┘
```

### Interactive Diagram (Mermaid `flowchart TD`)

```mermaid
flowchart TD
    PageRsc["1. DashboardPage RSC<br/>Preload catalog data"] --> ClientInit["2. AdminDashboardClient<br/>Read localStorage auth"]
    ClientInit --> TokenCheck{"JWT token and<br/>profile exist?"}
    TokenCheck -- "No" --> Err401["Render 401 Gate<br/>Link to /login"]
    TokenCheck -- "Yes" --> RoleCheck{"Profile has<br/>ROLE_ADMIN?"}
    RoleCheck -- "No" --> Err403["Render 403 Gate<br/>Access Denied UI"]
    RoleCheck -- "Yes" --> ApiFanOut["3. Bearer Axios Calls<br/>dashboardService.ts"]
    ApiFanOut --> Gateway["4. API Gateway :8080<br/>CORS + JwtUtil check"]
    Gateway --> EdgeCheck{"Valid JWT<br/>signature & exp?"}
    EdgeCheck -- "No" --> ErrEdge["401 Unauthorized<br/>Clear localStorage"]
    EdgeCheck -- "Yes" --> Services["5. Eureka lb:// Route<br/>Order, Inv, User, Cat"]
    Services --> BackendRbac{"Downstream<br/>ROLE_ADMIN ok?"}
    BackendRbac -- "No" --> ErrRole["403 Forbidden<br/>Render Denied UI"]
    BackendRbac -- "Yes" --> DbQuery["6. Isolated DBs<br/>JPQL projections"]
    DbQuery --> RenderUi["7. Render Tabs<br/>KPIs, Stock, Orders"]
```

---

## 2. 🔍 Deep Layer-by-Layer Trace

### Stage 1: Browser & Next.js Frontend (`localhost:3000`)
1. **Navigation Entry Points:**
   - Authenticated `ROLE_ADMIN` users see a `Dashboard` link in `frontend\src\components\HeaderAccountActions.tsx` (lines 33–45) using `validateAdminProfile(userProfile)` from `frontend\src\services\authService.ts` (lines 76–84).
   - Signing in at `/login` without a `?redirect=...` parameter redirects `ROLE_ADMIN` accounts directly to `/dashboard` in `frontend\src\app\login\_components\LoginForm.tsx` (lines 45–48).
2. **Server Component Shell (`DashboardPage`):**
   - `frontend\src\app\dashboard\page.tsx` (lines 20–51) runs dynamically on the server (`dynamic = "force-dynamic"`) and preloads public catalog reference data (`readProducts`, `readCategories`, `readBrands`, `readSuppliers`, `readProductGroups`, `readTags`) via Axios (`catalogService.ts`, lines 12–40) before rendering `<AdminDashboardClient />`.
3. **Client Session & Role Gate (`AdminDashboardClient`):**
   - On mount (`useEffect`, `AdminDashboardClient.tsx`, lines 226–244), reads `accessToken` and `userProfile` from browser `localStorage` via `readAuthToken()` and `readAuthUserProfile()`.
   - Missing session transitions `sessionGate` to `"unauthenticated"` (`401` sign-in card pointing to `/login?redirect=/dashboard`).
   - Non-admin accounts fail `validateAdminProfile(profile)` and enter `"forbidden"` (`403` access denied screen) without issuing protected backend calls.
4. **Authenticated Data Fan-Out & Stock Mutations:**
   - `loadAdminMetrics(token)` (`AdminDashboardClient.tsx`, lines 107–224) calls `readOrderDashboardSummary`, `readAllOrders`, `readInventoryDashboardSummary`, `readAllInventories`, and `readAllUsers` via Axios (`Authorization: Bearer <token>`) alongside fresh catalog reads.
   - Inside `frontend\src\app\dashboard\_components\InventoryPanel.tsx` (lines 96–185), admins can adjust existing stock (`PUT /api/v1/inventories/{id}`) or register missing catalog products (`POST /api/v1/inventories`), triggering `onInventoryUpdated()` to reload live metrics.

### Stage 2: API Gateway (`:8080`) & Eureka (`:8761`)
1. **CORS Preflight:** `globalcors` in `backend\api-gateway\src\main\resources\application.yaml` (lines 45–60) permits `http://localhost:3000` (`GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`, `PATCH`, `Authorization` header).
2. **Edge JWT Verification:** `RouterValidator` (`backend\api-gateway\src\main\java\com\coding\api\gateway\validator\RouterValidator.java`, lines 24–50) marks `/api/v1/orders/**`, `/api/v1/inventories/**`, `/api/v1/users`, and mutating `/api/v1/products/**` calls as secured. `AuthenticationFilter` (`AuthenticationFilter.java`, lines 36–86) validates the HS256 JWT signature and expiration via `JwtUtil.extractAllClaims(token)` and forwards the original `Authorization` header unchanged.
3. **Eureka Load Balancing:** Gateway resolves `lb://order-service`, `lb://inventory-service`, `lb://user-service`, and `lb://catalog-service` via Eureka (`:8761`).

### Stage 3: Backend Microservices (`:8081`–`:8084`)
1. **Order Service (`:8083`):** `OrderController.readDashboardSummary` (`GET /api/v1/orders/dashboard/summary`, lines 105–117) and `OrderController.readAllOrders` (`GET /api/v1/orders`, lines 90–102) enforce `this.jwtUtil.validateAdminRole(authHeader)` (`backend\order-service\src\main\java\com\coding\security\JwtUtil.java`, lines 74–96). Non-admin claims throw `AccessDeniedException` (`403`).
2. **Inventory Service (`:8084`):** `InventoryController.readDashboardSummary` (`GET /api/v1/inventories/dashboard/summary`, lines 125–137), `createInventory` (`POST /api/v1/inventories`, lines 41–54), and `updateStock` (`PUT /api/v1/inventories/{id}`, lines 140–154) enforce `this.jwtUtil.validateAdminRole(authHeader)`.
3. **User Service (`:8082`):** `UserController.readAllUsers` (`GET /api/v1/users`, lines 66–76) returns `List(UserResponse)` for the admin Users directory tab (currently protected at the edge by `AuthenticationFilter`).
4. **Catalog Service (`:8081`):** Serves products, hierarchical categories, brands, suppliers, `PRODUCT_GROUPS`, and `TAGS` for the Catalog overview tab and untracked inventory registration.

### Stage 4: PostgreSQL Databases (`:5435`–`:5438`)
1. **`order_db` (`:5437`):** `OrderRepository.getDashboardMetrics()` (`OrderRepository.java`, lines 30–40) executes a single-pass JPQL `DashboardMetricsProjection` aggregating revenue (`PAID`, `PROCESSING`, `DELIVERED`) and order status counts, paired with `findTop10ByOrderByCreatedAtDesc()`. See [orderSchema.md](../schemas/orderSchema.md).
2. **`inventory_db` (`:5438`):** `InventoryRepository.getStockSummary()` (`InventoryRepository.java`, lines 27–36) executes a single-pass `StockSummaryProjection` (`inStock`, `lowStock`, `outOfStock`), while `findLowStockInventories()` (`quantityAvailable <= safetyStockLevel`) drives replenishment alerts. See [inventorySchema.md](../schemas/inventorySchema.md).
3. **`catalog_db` (`:5435`) & `user_db` (`:5436`):** Supply master product/group/tag classifications and user role profiles. See [catalogSchema.md](../schemas/catalogSchema.md) and [userSchema.md](../schemas/userSchema.md).

### Stage 5: Response Path & Frontend State
1. **Uniform Envelope Conversion:** `readGatewayResource`, `createGatewayResource`, and `updateGatewayResource` in `frontend\src\services\apiClient.ts` (lines 76–139) execute Axios requests (`validateStatus: () => true`) and route responses through `convertApiResponse<T>()` (lines 11–58).
2. **Resilient Multi-Service State:** If any protected call returns `401`, `AdminDashboardClient` calls `deleteAuthTokens()` and resets to the sign-in gate. If any returns `403`, it renders the Access Denied screen. If an individual service returns `503`, only that panel renders an inline warning while healthy modules remain interactive.

---

## 3. 📦 Status & Error Matrix + Key Payloads

| HTTP Status | Source | Meaning & Scenario | Frontend Behavior |
| :--- | :--- | :--- | :--- |
| `200 OK` / `201 CREATED` | Downstream Controllers | Valid `ROLE_ADMIN` metrics or stock update succeeded | Renders KPI cards, tables, or refreshes inventory list |
| `400 BAD_REQUEST` | `GlobalExceptionHandler` | Invalid stock number (`< 0`) or validation failure | Displays inline error banner inside the active modal |
| `401 UNAUTHORIZED` | `AuthenticationFilter` / `JwtUtil` | Missing, expired, or invalid JWT token | Clears `localStorage` via `deleteAuthTokens()`, shows 401 gate |
| `403 FORBIDDEN` | `JwtUtil.validateAdminRole` | Valid user lacks `ROLE_ADMIN` claim | Renders `403 • Access Denied` panel without admin data |
| `404 NOT_FOUND` | `ResourceNotFoundException` | Inventory ID no longer exists during stock update | Shows `response.message` inline inside stock modal |
| `409 CONFLICT` | `DuplicateResourceException` | Product SKU/ID already registered in `inventories` | Displays collision message inside `Register Product Stock` modal |
| `503 SERVICE_UNAVAILABLE` | `apiClient.ts` `catch` block | Gateway or downstream service unreachable | Renders non-crashing per-panel alert without breaking other tabs |

### Key Dashboard Response Shapes
* **Order Summary (`GET /api/v1/orders/dashboard/summary`):** `{ totalRevenue, totalOrders, paidOrders, pendingOrders, cancelledOrders, recentOrders }`
* **Inventory Summary (`GET /api/v1/inventories/dashboard/summary`):** `{ totalTrackedItems, inStockCount, lowStockCount, outOfStockCount, lowStockAlerts }`
* **Stock Update (`PUT /api/v1/inventories/{id}`):** `{ quantityAvailable, quantityReserved, safetyStockLevel, warehouseLocation }`

---

## 4. 🔗 Verified Source References

| Layer | File Path & Lines | Key Symbols |
| :--- | :--- | :--- |
| **FE Route (RSC)** | `frontend\src\app\dashboard\page.tsx` (lines 12–51) | `dynamic`, `metadata`, `DashboardPage` |
| **FE Dashboard Shell** | `frontend\src\app\dashboard\_components\AdminDashboardClient.tsx` (lines 70–448) | `AdminDashboardClient`, `loadAdminMetrics` |
| **FE Dashboard Panels** | `frontend\src\app\dashboard\_components\DashboardHeader.tsx` (lines 13–99), `DashboardKpiGrid.tsx` (lines 18–159), `OrdersPanel.tsx` (lines 36–280), `InventoryPanel.tsx` (lines 35–624), `CatalogOverviewPanel.tsx` (lines 25–266), `UsersPanel.tsx` (lines 23–158) | `DashboardHeader`, `DashboardKpiGrid`, `OrdersPanel`, `InventoryPanel`, `CatalogOverviewPanel`, `UsersPanel` |
| **FE Auth & Navigation** | `frontend\src\components\HeaderAccountActions.tsx` (lines 14–71), `frontend\src\app\login\_components\LoginForm.tsx` (lines 11–61), `frontend\src\services\authService.ts` (lines 76–84) | `HeaderAccountActions`, `LoginForm`, `validateAdminProfile` |
| **FE Gateway Services** | `frontend\src\services\dashboardService.ts` (lines 17–64), `frontend\src\services\apiClient.ts` (lines 11–157), `frontend\src\types\dashboard.ts` (lines 1–87) | `readOrderDashboardSummary`, `readAllOrders`, `readInventoryDashboardSummary`, `updateInventoryStock`, `createInventoryRecord`, `readAllUsers`, `convertApiResponse` |
| **Gateway & Eureka** | `backend\api-gateway\src\main\resources\application.yaml` (lines 15–60), `backend\api-gateway\src\main\java\com\coding\api\gateway\filter\AuthenticationFilter.java` (lines 36–86), `backend\api-gateway\src\main\java\com\coding\api\gateway\validator\RouterValidator.java` (lines 14–50) | `globalcors`, `AuthenticationFilter.filter`, `RouterValidator.isSecured` |
| **Order Service** | `backend\order-service\src\main\java\com\coding\controller\OrderController.java` (lines 90–117), `backend\order-service\src\main\java\com\coding\service\impl\OrderServiceImpl.java` (lines 88–116), `backend\order-service\src\main\java\com\coding\repository\OrderRepository.java` (lines 30–40), `backend\order-service\src\main\java\com\coding\security\JwtUtil.java` (lines 74–96) | `readAllOrders`, `readDashboardSummary`, `getDashboardMetrics`, `validateAdminRole` |
| **Inventory Service** | `backend\inventory-service\src\main\java\com\coding\controller\InventoryController.java` (lines 41–154), `backend\inventory-service\src\main\java\com\coding\service\impl\InventoryServiceImpl.java` (lines 35–143), `backend\inventory-service\src\main\java\com\coding\repository\InventoryRepository.java` (lines 24–36) | `createInventory`, `readDashboardSummary`, `updateStock`, `getStockSummary`, `findLowStockInventories` |
| **User & Catalog Services** | `backend\user-service\src\main\java\com\coding\controller\UserController.java` (lines 66–76), `backend\catalog-service\src\main\java\com\coding\controller\ProductController.java` (lines 92–102) | `readAllUsers`, `readAllProducts` |
