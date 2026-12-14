# 🛒 Order Service Database Schema (`order_db`)

Database table structure, foreign keys, JPA relationships, and cross-service UUID references for `order-service`.

| Attribute | Value |
| :--- | :--- |
| **Microservice** | `order-service` (`:8083`) |
| **PostgreSQL DB** | `order_db` (`:5437`, `spring.jpa.hibernate.ddl-auto: update`) |
| **Flyway Migrations** | `database\migrations\order\V1__init_order_schema.sql`, `V2__seed_sample_orders.sql` |
| **Table Count** | `2` tables (`orders`, `order_items`) |

---

## 1. 📊 Database Relationship Diagrams

### Terminal-Safe Overview (Unicode Box Art)

```text
┌────────────────────────────────────────────────────────┐
│ order_db (:5437) - 2 Tables (SQL FK + Cross-DB UUIDs)  │
├────────────────────────────────────────────────────────┤
│ orders (id PK, order_code UK, user_id, total_amount,   │
│         status, payment_method, paid_at)               │
│   │                                                    │
│   ├── 1:N (@BatchSize 25) ──► order_items (order_id FK,│
│   │                             product_id, unit_price)│
│   ▼                                                    │
│ Cross-DB Logical UUIDs (No SQL FKs):                   │
│  orders.user_id         -> user_db.users.id            │
│  order_items.product_id -> catalog_db.PRODUCTS.id      │
└────────────────────────────────────────────────────────┘
```

### Entity-Relationship Diagram (Mermaid `erDiagram`)

```mermaid
erDiagram
    orders ||--o{ order_items : "order_id"

    orders {
        uuid id PK
        varchar order_code UK "VARCHAR(50)"
        uuid user_id "Logical ref -> user_db.users"
        varchar customer_name "VARCHAR(150)"
        varchar customer_email "VARCHAR(150)"
        varchar customer_phone "VARCHAR(20)"
        varchar shipping_address "VARCHAR(500)"
        numeric total_amount "NUMERIC(12,2)"
        varchar status "OrderStatus enum"
        varchar payment_method "COD | CASH"
        varchar notes "VARCHAR(500)"
        timestamp paid_at
        timestamp created_at
        timestamp updated_at
    }

    order_items {
        uuid id PK
        uuid order_id FK
        uuid product_id "Logical ref -> catalog_db"
        varchar product_name "Snapshot VARCHAR(200)"
        varchar product_sku "Snapshot VARCHAR(100)"
        varchar product_image_url "VARCHAR(500)"
        numeric unit_price "NUMERIC(12,2)"
        integer quantity
        numeric subtotal "NUMERIC(12,2)"
        timestamp created_at
        timestamp updated_at
    }
```

---

## 2. 🔗 Intra-DB Foreign Keys, Constraints & Cross-Service Links

### Intra-DB SQL Foreign Key
| Source Table & Column | Target Table & Column | Cardinality | JPA / Performance Notes |
| :--- | :--- | :--- | :--- |
| `order_items.order_id` | `orders.id` | `1:N` / `N:1` | `@OneToMany(mappedBy = "order", cascade = ALL, orphanRemoval = true)` + `@BatchSize(size = 25)` in `Order.java`; `@ManyToOne(fetch = LAZY)` + `@JsonIgnore` in `OrderItem.java` |

### Cross-Service Logical References (No SQL Foreign Keys)
| Column in `order_db` | Logical Target Module & Table | Purpose / Snapshot Strategy |
| :--- | :--- | :--- |
| `orders.user_id` | `user-service` (`user_db.users.id`) | Associates order with authenticated customer UUID (`nullable` for guest/COD creation if omitted) |
| `order_items.product_id`, `product_sku` | `catalog-service` (`catalog_db.PRODUCTS`) | Identifies ordered product; `product_name`, `product_sku`, `product_image_url`, and `unit_price` are stored as historical snapshots so price edits in `catalog_db` do not mutate past orders |

### Constraints, Indexes & Enum Values
* Unique constraint: `orders.order_code` (`unique = true`, `length = 50`).
* Secondary indexes on `orders`: `idx_orders_status` (`status`), `idx_orders_created_at` (`created_at`), `idx_orders_user_id` (`user_id`).
* Secondary indexes on `order_items`: `idx_order_items_order_id` (`order_id`), `idx_order_items_product_sku` (`product_sku`), accelerating `INNER JOIN` analytics (`findTopSellingProducts`).
* `OrderStatus`: `PENDING_PAYMENT`, `PAID`, `PROCESSING`, `SHIPPED`, `DELIVERED`, `CANCELLED` (default `PROCESSING`).
* `PaymentMethod`: `COD`, `CASH` (default `COD`).

---

## 3. 🔗 Verified Source References

* `database\migrations\order\V1__init_order_schema.sql` (lines 1–44) — DDL for `orders`, `order_items`, FKs, and indexes.
* `database\migrations\order\V2__seed_sample_orders.sql` (lines 1–598) — 14 sample orders and 23 line items for local dashboard testing.
* `backend\order-service\src\main\resources\application.yaml` (lines 8–21) — `order_db` datasource (`:5437`) and `ddl-auto: update`.
* `backend\order-service\src\main\java\com\coding\model\BaseEntity.java` (lines 12–25) — Shared `created_at` and `updated_at` timestamps.
* `backend\order-service\src\main\java\com\coding\model\Order.java` (lines 26–95) — `orders` entity, indexes, and `@BatchSize(size = 25)` line-item mapping.
* `backend\order-service\src\main\java\com\coding\model\OrderItem.java` (lines 22–69) — `order_items` entity, indexes, and `order_id` foreign key.
* `backend\order-service\src\main\java\com\coding\repository\OrderRepository.java` (lines 29–107) — `getDashboardMetrics()`, `findTopSellingProducts()` (`INNER JOIN`), and paginated queries.
* `backend\order-service\src\main\java\com\coding\model\OrderStatus.java` (lines 3–10) — Order lifecycle status enum.
* `backend\order-service\src\main\java\com\coding\model\PaymentMethod.java` (lines 3–6) — `COD` and `CASH` enum.
