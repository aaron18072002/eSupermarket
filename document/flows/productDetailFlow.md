# 📦 Product Detail Page Flow Documentation (`/products/[id]`)

End-to-end server-rendered product detail lifecycle from Next.js (`:3000`) through API Gateway (`:8080`) and `catalog-service` (`:8081`) down to `catalog_db` (`:5435`), plus client-side cart storage.

| Attribute | Value |
| :--- | :--- |
| **Route URL** | `/products/[id]` |
| **Page Entry (RSC)** | `frontend\src\app\products\[id]\page.tsx` (`ProductDetailPage`) |
| **Interactive Leaves** | `ProductGallery.tsx` (gallery selector), `AddToCartControls.tsx` (quantity & cart actions) |
| **Frontend Services** | `readProductById`, `readProductsByCategory`, `readCategories` (`catalogService.ts`); `createCartItem` (`cartService.ts`) |
| **Gateway Edge** | `GET http://localhost:8080/api/v1/products/{id}` (`PUBLIC_GET_PREFIXES`) |
| **Microservice & DB** | `catalog-service` (`:8081`) → `catalog_db` (`:5435`) |

---

## 1. 📊 Visual End-to-End Flow

![Product Detail Page Flow](../diagrams/productDetailFlow.svg)

<details>
<summary>View Mermaid Source (rendered via beautiful-mermaid)</summary>

```mermaid
flowchart TD
    UserReq["Visit Product Detail Page"] --> Rsc["ProductDetailPage RSC"]
    Rsc --> ApiCall["catalogService.readProductById<br/>+ readCategories"]
    ApiCall --> Gateway["API Gateway :8080<br/>Public GET"]
    Gateway --> CatSvc["catalog-service :8081"]
    CatSvc --> CatDb[("catalog_db :5435")]
    CatSvc -->|404| NotFound["Next.js notFound"]
    CatSvc -->|200| Render["2-Col Editorial PDP<br/>ProductGallery + AddToCartControls"]
    Render -->|Add to Cart| LocalCart["localStorage esupermarket_cart<br/>+ Header Cart Badge"]
```

</details>

---

## 2. 🔍 Deep Layer-by-Layer Trace

1. **Next.js Server Component (`:3000`):** `ProductDetailPage` (`frontend\src\app\products\[id]\page.tsx`, lines 26–247) runs with `dynamic = "force-dynamic"`, invoking `readProductById(params.id)` and `readCategories()` in parallel via `Promise.all`, then loads up to 4 related items via `readProductsByCategory(product.categoryId)`. Missing products (`404`) invoke Next.js `notFound()`.
2. **API Gateway (`:8080`) & Catalog Service (`:8081`):** `RouterValidator` permits public `GET` calls to `/api/v1/products/**`, routing via `lb://catalog-service` to `ProductController.readProductById` (`ProductController.java`, lines 49–61) and `ProductServiceImpl.readProductById`.
3. **Interactive PDP & Local Cart Persistence:** `ProductGallery.tsx` (lines 16–86) resolves gallery URLs to `/images/default-product.svg` via `resolveProductImages()`. `AddToCartControls.tsx` (lines 12–104) updates `localStorage` key `"esupermarket_cart"` through `createCartItem(product, quantity)` (`cartService.ts`, lines 42–68) and dispatches `"esupermarket:cart-updated"` so `HeaderAccountActions.tsx` updates the live Cart badge immediately.

---

## 3. 🔗 Verified Source References

* `frontend\src\app\products\[id]\page.tsx` (lines 14–247) — `ProductDetailPage`, `dynamic`, 2-column PDP & related grid.
* `frontend\src\app\products\[id]\_components\ProductGallery.tsx` (lines 14–86) — `ProductGallery`, `resolveProductImages`.
* `frontend\src\app\products\[id]\_components\AddToCartControls.tsx` (lines 12–104) — `AddToCartControls`, `createCartItem`.
* `frontend\src\services\catalogService.ts` (lines 16–27) — `readProductById`, `readProductsByCategory`.
* `frontend\src\services\cartService.ts` (lines 42–120) — `createCartItem`, `CART_UPDATED_EVENT`.
* `backend\catalog-service\src\main\java\com\coding\controller\ProductController.java` (lines 49–116) — `readProductById`, `readProductsByCategory`.
