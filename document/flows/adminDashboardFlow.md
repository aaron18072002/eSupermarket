# 🛡️ Admin Dashboard Flow Documentation (`/dashboard`)

Complete end-to-end request and role-validation lifecycle for the `ROLE_ADMIN` executive dashboard across Next.js (`:3000`), API Gateway (`:8080`), Eureka (`:8761`), and downstream microservices (`:8081`–`:8084`).

| Attribute | Value |
| :--- | :--- |
| **Route URL** | `/dashboard` |
| **Page Entry (RSC)** | `frontend\src\app\dashboard\page.tsx` (`DashboardPage`) |
| **Interactive Leaf** | `frontend\src\app\dashboard\_components\AdminDashboardClient.tsx` (`AdminDashboardClient`) |
| **Frontend Services** | `readOrderDashboardSummary`, `readPagedOrders`, `updateOrderStatus`, `readInventoryDashboardSummary`, `readAllInventories`, `updateInventoryStock`, `createInventoryRecord`, `readUserDashboardSummary`, `readAllUsers` (`dashboardService.ts`); `readProducts`, `readCategories`, `readBrands`, `readSuppliers`, `readProductGroups`, `readTags` (`catalogService.ts`); `validateAdminProfile` (`authService.ts`) |
| **Gateway Edge** | `GET/POST/PUT http://localhost:8080/api/v1/orders/**`, `/api/v1/inventories/**`, `/api/v1/users/**`, `/api/v1/products/**` (`AuthenticationFilter` requires Bearer JWT) |
| **Microservices** | `order-service` (`:8083`), `inventory-service` (`:8084`), `catalog-service` (`:8081`), `user-service` (`:8082`) |
| **Databases** | `order_db` (`:5437`), `inventory_db` (`:5438`), `catalog_db` (`:5435`), `user_db` (`:5436`) |

---

## 1. 📊 Visual End-to-End Flow

### Flow A: Initial Summary Load & Session Gate

![Admin Dashboard Initial Load](../diagrams/adminDashboardOverview.svg)

### Flow B: Lazy Tab Queries & Admin Mutations

![Admin Dashboard Lazy Tabs & Mutations](../diagrams/adminDashboardTabs.svg)

<details>
<summary>View Mermaid Sources (rendered via beautiful-mermaid)</summary>

```mermaid
flowchart TD
    Rsc["DashboardPage RSC"] -->|SSR once| Cat["Catalog Service :8081"]
    Rsc -->|initial props| Client["AdminDashboardClient"]
    Client -->|Check localStorage| Gate{"Has JWT &<br/>ROLE_ADMIN?"}
    Gate -->|Missing| Gate401["401 Sign In Gate"]
    Gate -->|Non-Admin| Gate403["403 Access Denied"]
    Gate -->|Authorized| Summaries["3 Summary Calls :8080"]
    Summaries --> OrderSum["Order Summary<br/>6 Statuses + INNER JOIN Top 5 SKUs"]
    Summaries --> InvSum["Inventory Summary<br/>Stock Counts + Alerts"]
    Summaries --> UserSum["User Summary<br/>Total & Admin Counts"]
```

```mermaid
flowchart TD
    Tabs["Dashboard Active Tab"] -->|Orders tab| Paged["GET /api/v1/orders/paged"]
    Tabs -->|Order modal| StatusPut["PUT /api/v1/orders/{id}/status"]
    Tabs -->|Inventory tab| InvList["GET /api/v1/inventories"]
    Tabs -->|Stock modal| InvSave["POST/PUT /api/v1/inventories"]
    Tabs -->|Users tab| UsersList["GET /api/v1/users"]
    Paged --> Rbac["JwtUtil.validateAdminRole"]
    StatusPut --> Rbac
    InvList --> Rbac
    InvSave --> Rbac
    UsersList --> Rbac
```

</details>

---

## 2. 🔍 Deep Layer-by-Layer Trace

### Stage 1: Browser & Next.js Frontend (`localhost:3000`)
1. **Navigation Entry Points:**
   - Authenticated `ROLE_ADMIN` users see a `Dashboard` link in `frontend\src\components\HeaderAccountActions.tsx` using `validateAdminProfile(userProfile)` from `frontend\src\services\authService.ts`.
   - Signing in at `/login` without a `?redirect=...` parameter redirects `ROLE_ADMIN` accounts directly to `/dashboard` in `frontend\src\app\login\_components\LoginForm.tsx`.
2. **Server Component Shell (`DashboardPage`):**
   - `frontend\src\app\dashboard\page.tsx` (`dynamic = "force-dynamic"`) preloads public catalog reference data once on SSR (`readProducts`, `readCategories`, `readBrands`, `readSuppliers`, `readProductGroups`, `readTags`) and passes it into `<AdminDashboardClient />`.
   - On mount, `AdminDashboardClient` (`AdminDashboardClient.tsx`, lines 124–207) does **not** re-fetch catalog APIs (`includeCatalog = false`), calling only 3 lightweight summary endpoints (`readOrderDashboardSummary`, `readInventoryDashboardSummary`, `readUserDashboardSummary`). Full catalog re-fetch runs only when the admin explicitly clicks `Refresh Data`.
3. **Client Session Gate & Lazy Tab Loading:**
   - On mount (`useEffect`, `AdminDashboardClient.tsx`, lines 269–287), reads `accessToken` and `userProfile` from `localStorage`. Missing session renders the `401` sign-in card; non-admin roles render the `403` access denied screen.
   - Switching to `Orders` triggers `readPagedOrders(token, page, 10, status, query)` (`OrdersPanel.tsx`); switching to `Inventory` triggers `readAllInventories(token)`; switching to `Users` triggers `readAllUsers(token)` (`handleTabSelect`, lines 289–304).
4. **Interactive Admin Panels & Memoization:**
   - `TopSellingProductsPanel.tsx` (lines 10–71) displays Top 5 SKUs by revenue from the `order-service` SQL `INNER JOIN`.
   - `OrdersPanel.tsx` (lines 136–157, 369–413) supports server-side pagination, status filter pills, debounced search, and live order status updates (`PUT /api/v1/orders/{id}/status`).
   - `InventoryPanel.tsx` (lines 64–86) memoizes `untrackedProducts` and `filteredInventories` via `useMemo`; on Overview (`showWarehouseTable={false}`), displays Low Stock Alerts and opens the full `Inventory` tab on demand.
   - `CatalogOverviewPanel.tsx` (lines 55–70) precomputes `groupCounts` and `tagCounts` with an $O(P)$ `useMemo` `Map` pass.

### Stage 2: API Gateway (`:8080`) & Eureka (`:8761`)
1. **CORS Preflight:** `globalcors` in `backend\api-gateway\src\main\resources\application.yaml` (lines 45–60) permits `http://localhost:3000` (`GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`, `PATCH`).
2. **Edge JWT Verification:** `RouterValidator` (`RouterValidator.java`, lines 14–50) secures `/api/v1/orders/**`, `/api/v1/inventories/**`, `/api/v1/users/**`, and mutating `/api/v1/products/**`. `AuthenticationFilter` verifies the HS256 JWT signature and forwards the original `Authorization` header unchanged.
3. **Eureka Load Balancing:** Gateway resolves `lb://order-service`, `lb://inventory-service`, `lb://user-service`, and `lb://catalog-service` via Eureka (`:8761`).

### Stage 3: Backend Microservices (`:8081`–`:8084`)
1. **Order Service (`:8083`):** `OrderController` enforces `this.jwtUtil.validateAdminRole(authHeader)` on `readAllOrders`, `readPagedOrders` (`GET /api/v1/orders/paged`), `updateOrderStatus` (`PUT /api/v1/orders/{id}/status`), and `readDashboardSummary` (`GET /api/v1/orders/dashboard/summary`, lines 90–160).
2. **Inventory Service (`:8084`):** `InventoryController` enforces `this.jwtUtil.validateAdminRole(authHeader)` on `createInventory`, `readAllInventories` (`GET /api/v1/inventories`), `readLowStockInventories`, `readDashboardSummary`, `updateStock`, and `deleteInventoryById` (lines 41–185).
3. **User Service (`:8082`):** `UserController` enforces `this.jwtUtil.validateAdminRole(authHeader)` on `readAllUsers` (`GET /api/v1/users`), `readDashboardSummary` (`GET /api/v1/users/dashboard/summary`), and `deleteUserById` (`DELETE /api/v1/users/{id}`) (lines 65–138).
4. **Catalog Service (`:8081`):** `ProductRepository.findAllWithRelations()` uses `LEFT JOIN FETCH` for `category`, `brand`, `supplier`, and `group` to avoid `@ManyToOne` N+1 queries while preserving nullable associations.

### Stage 4: PostgreSQL Databases (`:5435`–`:5438`)
1. **`order_db` (`:5437`):** `OrderRepository.getDashboardMetrics()` aggregates revenue (`PAID`, `PROCESSING`, `DELIVERED`) and all 6 status counts in a single pass (`DashboardMetricsProjection.EMPTY` fallback). `OrderRepository.findTopSellingProducts()` executes `FROM Order o INNER JOIN o.items oi` grouped by `(productSku, productName)` with `PageRequest.of(0, 5)`. Indexes exist on `orders(status, created_at, user_id)` and `order_items(order_id, product_sku)`. See [orderSchema.md](../schemas/orderSchema.md).
2. **`inventory_db` (`:5438`):** `InventoryRepository.getStockSummary()` returns `StockSummaryProjection` (`StockSummaryProjection.EMPTY` fallback), paired with `findAllByOrderByUpdatedAtDesc()` and `findLowStockInventories()`. Indexes exist on `inventories(product_id)` and `inventories(quantity_available, safety_stock_level)`. See [inventorySchema.md](../schemas/inventorySchema.md).
3. **`user_db` (`:5436`):** `UserRepository.getUserDashboardSummary()` aggregates `totalUsers` and `adminCount` (`UserDashboardSummaryResponse.EMPTY` fallback), while `findAllWithRolesOrderByCreatedAtDesc()` eagerly fetches `roles` via `LEFT JOIN FETCH`. See [userSchema.md](../schemas/userSchema.md).
4. **`catalog_db` (`:5435`):** Master catalog tables loaded once on SSR and on explicit admin refresh. See [catalogSchema.md](../schemas/catalogSchema.md).

### Stage 5: Response Path & Frontend State
1. **Uniform Envelope Conversion:** `apiClient.ts` routes all responses through `convertApiResponse<T>()` (`status`, `message`, `data`).
2. **Gate & Panel Isolation:** Any `401` triggers `deleteAuthTokens()` and resets to the sign-in gate; any `403` renders `403 • Access Denied`; a single microservice outage (`503`) degrades only its matching panel.

---

## 3. 📦 Status & Error Matrix + Key Payloads

| HTTP Status | Source | Meaning & Scenario | Frontend Behavior |
| :--- | :--- | :--- | :--- |
| `200 OK` / `201 CREATED` | Downstream Controllers | Valid `ROLE_ADMIN` summary, paged orders, or mutation succeeded | Updates KPI cards, Top SKUs, orders, or stock tables |
| `400 BAD_REQUEST` | `GlobalExceptionHandler` | Invalid stock number (`< 0`) or invalid `OrderStatus` | Displays inline error banner inside the active modal |
| `401 UNAUTHORIZED` | `AuthenticationFilter` / `JwtUtil` | Missing, expired, or invalid JWT token | Clears `localStorage` via `deleteAuthTokens()`, shows 401 gate |
| `403 FORBIDDEN` | `JwtUtil.validateAdminRole` | Valid user lacks `ROLE_ADMIN` claim (`order`, `inventory`, `user`) | Renders `403 • Access Denied` panel without admin data |
| `404 NOT_FOUND` | `ResourceNotFoundException` | Order or inventory ID not found during status/stock update | Shows `response.message` inline inside modal |
| `409 CONFLICT` | `DuplicateResourceException` | Product SKU/ID already registered in `inventories` | Displays collision message inside `Register Product Stock` modal |
| `503 SERVICE_UNAVAILABLE` | `apiClient.ts` `catch` block | Gateway or downstream service unreachable | Renders non-crashing per-panel alert without breaking other tabs |

### Key Dashboard Response Shapes
* **Order Summary (`GET /api/v1/orders/dashboard/summary`):** `{ totalRevenue, totalOrders, paidOrders, processingOrders, shippedOrders, deliveredOrders, pendingOrders, cancelledOrders, recentOrders, topSellingProducts }`
* **Paged Orders (`GET /api/v1/orders/paged`):** `{ items, page, size, totalElements, totalPages }`
* **Order Status Update (`PUT /api/v1/orders/{id}/status`):** `{ status }` → returns updated `OrderResponse` (sets `paidAt` on transition to `PAID`)
* **Inventory Summary (`GET /api/v1/inventories/dashboard/summary`):** `{ totalTrackedItems, inStockCount, lowStockCount, outOfStockCount, lowStockAlerts }`
* **User Summary (`GET /api/v1/users/dashboard/summary`):** `{ totalUsers, adminCount }`

---

## 4. 🔗 Verified Source References

| Layer | File Path & Lines | Key Symbols |
| :--- | :--- | :--- |
| **FE Route (RSC)** | `frontend\src\app\dashboard\page.tsx` (lines 12–51) | `dynamic`, `metadata`, `DashboardPage` |
| **FE Dashboard Shell** | `frontend\src\app\dashboard\_components\AdminDashboardClient.tsx` (lines 74–574) | `AdminDashboardClient`, `loadSummaryMetrics`, `loadPagedOrdersData`, `handleTabSelect` |
| **FE Dashboard Panels** | `DashboardHeader.tsx` (lines 13–99), `DashboardKpiGrid.tsx` (lines 20–172), `TopSellingProductsPanel.tsx` (lines 10–71), `OrdersPanel.tsx` (lines 62–470), `InventoryPanel.tsx` (lines 37–646), `CatalogOverviewPanel.tsx` (lines 25–275), `UsersPanel.tsx` (lines 23–158) | `DashboardHeader`, `DashboardKpiGrid`, `TopSellingProductsPanel`, `OrdersPanel`, `InventoryPanel`, `CatalogOverviewPanel`, `UsersPanel` |
| **FE Gateway Services** | `frontend\src\services\dashboardService.ts` (lines 19–119), `frontend\src\types\dashboard.ts` (lines 1–115), `frontend\src\services\apiClient.ts` (lines 11–157) | `readOrderDashboardSummary`, `readPagedOrders`, `updateOrderStatus`, `readInventoryDashboardSummary`, `readUserDashboardSummary`, `convertApiResponse` |
| **Gateway & Eureka** | `backend\api-gateway\src\main\resources\application.yaml` (lines 15–60), `AuthenticationFilter.java` (lines 36–86), `RouterValidator.java` (lines 14–50) | `globalcors`, `AuthenticationFilter.filter`, `RouterValidator.isSecured` |
| **Order Service** | `backend\order-service\src\main\java\com\coding\controller\OrderController.java` (lines 91–161), `OrderServiceImpl.java` (lines 34–200), `OrderRepository.java` (lines 29–107), `Order.java` (lines 26–95), `OrderItem.java` (lines 22–69) | `readPagedOrders`, `updateOrderStatus`, `readDashboardSummary`, `getDashboardMetrics`, `findTopSellingProducts`, `DashboardMetricsProjection.EMPTY` |
| **Inventory Service** | `backend\inventory-service\src\main\java\com\coding\controller\InventoryController.java` (lines 41–187), `InventoryServiceImpl.java` (lines 35–175), `InventoryRepository.java` (lines 22–40), `Inventory.java` (lines 17–71), `StockSummaryProjection.java` (lines 3–12) | `createInventory`, `readAllInventories`, `readDashboardSummary`, `updateStock`, `StockSummaryProjection.EMPTY` |
| **User Service** | `backend\user-service\src\main\java\com\coding\controller\UserController.java` (lines 66–138), `UserServiceImpl.java` (lines 51–105), `UserRepository.java` (lines 24–37), `JwtUtil.java` (lines 28–160) | `readAllUsers`, `readDashboardSummary`, `deleteUserById`, `getUserDashboardSummary`, `validateAdminRole` |
| **Catalog Service** | `backend\catalog-service\src\main\java\com\coding\repository\ProductRepository.java` (lines 32–47), `ProductServiceImpl.java` (lines 102–153) | `findAllWithRelations`, `readAllProducts` |
