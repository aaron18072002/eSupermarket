# 📐 eSupermarket Engineering & Coding Standards

This document establishes the official engineering guidelines, architectural conventions, formatting rules, and dependency standards for the **eSupermarket** platform. All microservices (Java Spring Boot) and frontend applications (Next.js App Router) must strictly adhere to these rules.

---

## 1. 🏷️ Controller & Service Method Naming Standards

All controllers and service interfaces across microservices MUST follow uniform prefix naming standards:

| Action | Required Prefix | Controller / Service Examples |
| :--- | :--- | :--- |
| **Creation** | `create...` | `createProduct()`, `createOrder()`, `createCategory()` |
| **Retrieval** | `read...` | `readProductById()`, `readAllOrders()`, `readDashboardSummary()`, `readCurrentUser()` |
| **Search** | `search...` | `searchProducts(query, pageable)` |
| **Update** | `update...` | `updateProduct()`, `updateUser()`, `updateOrderStatus()` |
| **Deletion** | `delete...` | `deleteProductById()`, `deleteUserById()` |
| **Validation / Utility**| `validate...` / `process...` | `validateAdminRole()`, `validatePassword()` |

> **Prohibited:** Do not use arbitrary or mixed prefixes such as `get...`, `find...`, `fetch...`, `save...`, `modify...` in Controller or Service interfaces. Keep Repository methods aligned with Spring Data JPA conventions (`findById`, `existsByOrderCode`).

---

## 2. 📦 Core Technology & Dependency Version Standards

To maintain compatibility and prevent dependency version drift across microservices:

| Technology / Library | Standard Version | Purpose / Notes |
| :--- | :--- | :--- |
| **Java JDK** | `17` | Language baseline for all backend microservices |
| **Node.js Runtime** | `v22.23.3` | JavaScript/TypeScript runtime baseline for frontend Storefront |
| **Spring Boot** | `3.3.4` / `4.0.8` | Core application framework |
| **Spring Cloud** | `2025.1.3` / `2023.0.3` | Eureka service discovery and API Gateway |
| **Spring Cloud OpenFeign** | `4.2.0` | East-West synchronous service communication |
| **PostgreSQL Driver** | `42.7.3` | Relational database driver for PostgreSQL 16 |
| **JJWT (Java JWT)** | `0.12.6` | `jjwt-api`, `jjwt-impl`, `jjwt-jackson` for stateless authentication |
| **MapStruct** | `1.6.3` | DTO-to-Entity mapping with compile-time generation |
| **Lombok** | `1.18.32` | Boilerplate reduction with `lombok-mapstruct-binding:0.2.0` |
| **Springdoc OpenAPI** | `2.8.5` | Swagger UI documentation (`springdoc-openapi-starter-webmvc-ui`) |
| **Frontend Framework** | Next.js 14+ / React 18+ | Next.js App Router (`app/`) with TypeScript, Axios (`1.21.1`) & Tailwind CSS |

---

## 3. ⚙️ Configuration Properties & Fail-Fast Architecture

### Strict "No Inline Fallback / Backup" Rule
* **NO default fallbacks in `@Value`:** Never write `@Value("${my.prop:default_value}")`. Always write `@Value("${my.prop}")`.
* **NO backup fallbacks in `application.yaml`:** Never declare `${ENV_VAR:fallback_value}`. Declare explicit configurations directly.
* **Fail-Fast Principle:** If a required property is missing, the application must immediately fail to boot at startup rather than quietly continuing with dummy or insecure default values.

---

## 4. 📝 Java & TypeScript Code Formatting Rules

### Java Formatting Guidelines
* **No Wildcard Imports:** Strictly forbidden (`import java.util.*;`). Always import individual classes explicitly.
* **Immutability with Records for DTOs:**
  * All Request, Response, and Projection DTOs MUST strictly use Java `record` types (e.g. `public record OrderResponse(...)`, `public record DashboardMetricsProjection(...)`).
  * Never create mutable classes or POJOs with `@Getter`/`@Setter` for data transfer objects. Records guarantee immutability, thread-safety, auto-generated `equals`/`hashCode`/`toString`, and lightweight serialization.
* **Line Length Limit (Maximum 120 Characters):**
  * Java code lines must NEVER exceed 120 characters.
  * Wrap chained Stream or Builder calls onto new lines indented by 4 spaces.
  * Long method signatures, constructor arguments, and multiline annotations must be broken cleanly across multiple lines.
* **No Method References - Always Use Explicit Lambda Functions:**
  * Strictly DO NOT use Java method references (`Class::method`, `this::method`, `Object::toString`, `this.orderMapper::toResponse`).
  * ALWAYS write explicit, clear lambda expressions (e.g., `order -> this.orderMapper.toResponse(order)`, `role -> role.toString()`, `s -> s.toUpperCase()`).
  * *Rationale:* Explicit lambdas provide immediate visual clarity on parameter names, scope, and transformations without implicit method invocation ambiguity.
* **Indentation & Spacing:** Use 4 spaces for Java indentation. Avoid tab characters.
* **JPA Performance (Anti-N+1 Rule):**
  * When mapping `@OneToMany` relationships, always add Hibernate `@BatchSize(size = 25)` or use batch configuration.
  * For aggregations and metrics, write single-pass JPQL projection queries (`SELECT new com.coding.dto.response.DashboardMetricsProjection(...)`) instead of issuing multiple sequential queries.

### TypeScript & Next.js Formatting Guidelines
* **Front-End Architecture & Retail UI Skill:** Refer to [../skills/frontend-engineering/SKILL.md](../skills/frontend-engineering/SKILL.md) for the Modern Minimalist White & Brown e-commerce UI system (`#FFFFFF`/`#FAF8F5` surfaces, `#3E2723` espresso & `#8B5E3C` chestnut accents, 4-col gallery grid, English UI copy with VND currency), Gateway API contracts, and implementation examples.
* **App Router Structure:** Strictly use the Next.js `app/` directory convention.
* **Server vs. Client Components:** Default to React Server Components (RSC) for data fetching. Mark components with `'use client'` only when state or browser event handlers are needed (pushing `'use client'` down to interactive leaf components).
* **HTTP Client (Axios Only):** Use `axios` (`axios.request`) inside `frontend/src/services/apiClient.ts` with `validateStatus: () => true` and `convertApiResponse<T>()` for all Gateway API calls instead of `fetch`.
* **Dynamic RSC Rendering:** Server Component routes fetching non-static Gateway data without `searchParams` should declare `export const dynamic = "force-dynamic";`.
* **Indentation & Line Length (100 Characters):** Use 2 spaces indentation (`tabWidth: 2`, `endOfLine: "lf"`) for TypeScript, TSX, JSON, and YAML files. Frontend TypeScript/TSX lines must strictly stay within **100 characters** (`printWidth: 100` in `.prettierrc` and ESLint `max-len` rule).
* **Tailwind `className` Formatting:** Keep Tailwind classes directly inline inside `className="..."` (or template literal `` className={`...`} `` for conditional classes) on the JSX tag so IDE Tailwind CSS popups work natively; do not wrap them in helper functions (`joinClassNames`, `cn`) or external constants. Break long `className` values cleanly across lines with Enter so every line stays `<= 100` characters.
* **Strict Type Safety:** Avoid `any`. Define dedicated interfaces or types for all API responses and component props.
* **Fail-Fast Environment Variables:** No default fallbacks (`process.env.VAR || 'default'`); throw an immediate plain descriptive `Error` if missing.
* **Plain Error Messages:** Write clear, plain error messages without bracketed tags or prefixes such as `[FAIL-FAST CONFIG ERROR]`, `[ERROR]`, or `[XXX] ...`.
* **Pure Functions Only (Zero Classes):** Modern frontend uses pure functional components, hooks, and standalone exported functions. Strictly no ES6/TypeScript classes or custom Error classes (`class ... extends Error`) in frontend code.
* **Direct "response" Contract (No "Result" Word):** Never create `Result` or `Either` wrapper types (e.g., `Result<T>`, `AuthResult`). Functions must directly return and consume the uniform `ApiResponse<T>` contract named `response` (`{ status, message, data }`).
* **Client Session Storage:** Store JWT access/refresh tokens and user profiles in browser `localStorage` (not cookies). Manage tokens via pure helper functions (`storeAuthTokens`, `readAuthToken`, `deleteAuthTokens`).
* **Strict Route File Convention (page.tsx):** Route endpoints must strictly be named `page.tsx` (e.g., `src/app/login/page.tsx`). Do not use `index.page.ts`, `index.tsx`, or custom file extensions.
* **Descriptive File Naming (PascalCase & camelCase Only — No kebab-case):** All React component files must use descriptive **PascalCase** matching their component name (e.g., `LoginForm.tsx`, `ProductCard.tsx`). All non-component TypeScript modules (config, services, utils, hooks, types) must use **camelCase** (e.g., `envConfig.ts`, `authService.ts`, `formatters.ts`). Strictly prohibit `kebab-case` code filenames and generic `index.tsx` or `index.ts` files.
* **Component Colocation via Private Folders (_components):** Components used only on a specific route must be colocated inside `src/app/<route>/_components/<ComponentName>.tsx`. Components shared across multiple routes belong in `src/components/` (e.g., `src/components/ProductCard.tsx`).
* **Method & Action Prefixes:** Standard prefixes `create...`, `read...`, `search...`, `update...`, `delete...`, `convert...` (never `parse...` for frontend service or transformation helpers, and never `raw...` prefixes on local variables such as `rawTarget` or `rawData`).

---

## 5. 🛡️ Global Exception Handling & Uniform API Responses

### Standard Response Envelope: `ApiResponse<T>`
All REST controllers must return standard `ApiResponse<T>`:
```json
{
  "status": 200,
  "message": "Descriptive success message",
  "data": { ... }
}
```

### Exception Hierarchy & HTTP Status Mapping
All business exceptions must extend `RuntimeException` and be handled centrally via `@RestControllerAdvice`:

| Exception Class | HTTP Status Code | Scenario |
| :--- | :--- | :--- |
| `ResourceNotFoundException` | `404 NOT_FOUND` | Entity ID or Code not found in database |
| `UnauthorizedException` | `401 UNAUTHORIZED` | Missing, malformed, or expired JWT token |
| `AccessDeniedException` | `403 FORBIDDEN` | Authenticated user lacks required role (e.g., non-admin accessing dashboard) |
| `DuplicateResourceException`| `409 CONFLICT` | Resource uniqueness violation (SKU, barcode, email) |
| `MethodArgumentNotValidException` | `400 BAD_REQUEST` | Jakarta Bean Validation failure (`@Valid`, `@NotNull`) |
| `IllegalArgumentException` | `400 BAD_REQUEST` | Invalid business input argument |
| `Exception` | `500 INTERNAL_SERVER_ERROR` | Unexpected internal server error |

---

## 6. 🔒 Security & Cryptographic Standards

* **Deterministic Key Derivation:** All microservices sharing JWT tokens must derive 256-bit HMAC signing keys using SHA-256 (`JwtUtil.deriveSigningKey`).
* **Timing-Attack Prevention:** Webhook signatures (e.g., HMAC-SHA256) must always be validated using constant-time comparison via `MessageDigest.isEqual()`.
* **Role-Based Access Control (RBAC):** Admin endpoints (e.g., `/dashboard/summary`, `readAllOrders`) must verify `ROLE_ADMIN` from token claims.
* **OpenAPI Documentation:** All protected microservices must declare the `BearerAuth` security scheme in `OpenApiConfig`.

---

## 7. 💬 Antigravity Communication & Response Standards

When assisting or answering technical questions within this repository, Antigravity must adhere to [powershell-response-standards](../skills/powershell-response-standards/SKILL.md) for **Windows PowerShell (`agy` CLI)** and **Pure-Vietnamese Staff-Level Technical Mentoring**:

* **Persona & Language Rules (100% Vietnamese + Original Technical Terms):** Respond as a Staff-level Software Engineer and Technical Mentor completely in clear, deep **Vietnamese** (no `[ENG]`/`[VIET]` bilingual pairs). Keep standard engineering concepts (`closure`, `heap`, `React Fiber`, `reducer`, `dispatch`, `selector`, `memoization`, `structural sharing`, `MVCC`) and built-in functions/hooks (`useContext`, `useSyncExternalStore`, `configureStore`, `createSelector`, `Object.is`, `Promise.all`) in English, briefly clarifying advanced concepts in Vietnamese on first mention.
* **Mandatory 3-Layer Line-by-Line Code Walkthrough:** Below every illustrative or reviewed code block, break down each meaningful line (`Dòng 1`, `Dòng 2`, ...) across 3 layers: (1) syntax & types, (2) under-the-hood runtime/memory mechanics, and (3) why it exists & what fails if omitted or altered.
* **6-Section Vietnamese Mentor Structure (`Fresher → Junior → Mid → Senior`):**
  1. `## 1. Chuẩn Hóa Câu Hỏi Kỹ Thuật`
  2. `## 2. Góc Nhìn Fresher & Junior — Tồn Tại Để Làm Gì & Bản Chất Là Gì` (`Fresher`: biết tồn tại & làm được gì; `Junior`: hiểu bản chất *under the hood* về RAM/Heap, Fiber, Event Loop, B+Tree/MVCC, Proxy)
  3. `## 3. Góc Nhìn Mid & Senior — Dùng Như Thế Nào Trong Thực Tế & Chọn Cách Giải Nào` (`Mid`: tại sao & cách dùng khi gặp bài toán thực tế; `Senior`: ma trận chọn giải pháp kiến trúc tối ưu, *trade-offs*, khi nào không dùng)
  4. `## 4. Sơ Đồ Luồng Trực Quan (Hiển Thị Trực Tiếp Trong Chat)` (Never generate or save image files to local disk; display everything directly inline in the chatbox using terminal-safe Unicode box art `< 60` cols + zero-failure `flowchart TD` Mermaid `< 65` cols with ultra-short labels, followed by Vietnamese step explanations.)
  5. `## 5. Ví Dụ Code Thực Tế Trong Production + Giải Thích Từng Dòng Code` (2–3 realistic production comparisons of Naive/Problematic vs. Production-Ready code, strictly no `Foo/Bar/Animal/Counter` toys, plus full 3-layer line-by-line Vietnamese explanation.)
  6. `## 6. Nguyên Tắc Thực Chiến & Câu Hỏi Kiểm Tra Nhanh` (3 actionable Senior rules of thumb + 1 PR review or production bug question in Vietnamese.)
* **PowerShell Command Conventions:** All recommended terminal commands must be valid in Windows PowerShell 5.1 (e.g., `$env:VAR="value"` instead of `export`, `;` chaining instead of `&&`, universal `mvn`, `npm`/`pnpm`, `git` commands).
* **Zero-Failure Diagram Standards (Chat Section 4 & `document/` Files):** For both inline chatbox flows and repository docs (`document/flows/*.md`, `document/schemas/*.md`, `document/FLOW.md` via [flow-documentation](../skills/flow-documentation/SKILL.md)), enforce terminal-safe Unicode box art (`< 60` cols) and zero-failure `flowchart TD` Mermaid (`< 65` cols, inline node chaining, `-->|label|` pipe edge labels, zero backward edges, max 2 columns, `<= 6` nodes, single-line plain labels `<= 20` chars, alphanumeric node IDs).
