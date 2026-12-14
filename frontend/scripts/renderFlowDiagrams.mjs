import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderMermaidASCII, renderMermaidSVG } from "beautiful-mermaid";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(currentDir, "..", "..");
const documentDir = path.join(repoRoot, "document");
const diagramsDir = path.join(documentDir, "diagrams");

const editorialTheme = {
  bg: "#FAF8F5",
  fg: "#1F1916",
  surface: "#FFFFFF",
  border: "#D8CFC4",
  line: "#8B5E3C",
  accent: "#3E2723",
  muted: "#6E6259",
  font: "Inter, -apple-system, BlinkMacSystemFont, sans-serif",
  padding: 28,
  nodeSpacing: 28,
  layerSpacing: 40,
};

const diagramRegistry = [
  {
    name: "backendTopology",
    title: "eSupermarket Microservices Topology",
    source: `
flowchart TD
    subgraph Registry ["Discovery Layer"]
        Eureka["Eureka Server :8761"]
    end
    subgraph Edge ["North-South Edge"]
        Gateway["API Gateway :8080<br/>CORS + JwtUtil + lb://"]
    end
    subgraph Services ["Domain Microservices"]
        Catalog["catalog-service :8081"]
        User["user-service :8082"]
        Order["order-service :8083"]
        Inventory["inventory-service :8084"]
    end
    subgraph Databases ["Isolated PostgreSQL 16"]
        CatDb[("catalog_db :5435")]
        UserDb[("user_db :5436")]
        OrderDb[("order_db :5437")]
        InvDb[("inventory_db :5438")]
    end
    Gateway -->|Lookup lb://| Eureka
    Gateway -->|/products, /categories| Catalog
    Gateway -->|/auth, /users| User
    Gateway -->|/orders| Order
    Gateway -->|/inventories| Inventory
    Catalog --> CatDb
    User --> UserDb
    Order --> OrderDb
    Inventory --> InvDb
`,
  },
  {
    name: "gatewayAuthFlow",
    title: "API Gateway Edge Routing & JWT Check",
    source: `
flowchart TD
    Req["Incoming Request :8080"] --> Cors["globalcors :3000"]
    Cors --> Sec{"RouterValidator<br/>isSecured?"}
    Sec -->|Public route| Lb["Eureka lb:// Resolve"]
    Sec -->|Protected route| Jwt{"Valid HS256 JWT<br/>& not expired?"}
    Jwt -->|Invalid| Err["401 Unauthorized JSON"]
    Jwt -->|Valid| Lb
    Lb --> Target["Forward Auth Header<br/>to :8081 - :8084"]
`,
  },
  {
    name: "loginFlow",
    title: "End-to-End Authentication Flow (/login)",
    source: `
sequenceDiagram
    participant B as Browser LoginForm
    participant G as API Gateway :8080
    participant U as User Service :8082
    participant DB as user_db :5436
    B->>G: POST /api/v1/auth/login
    G->>U: Route lb://user-service
    U->>DB: SELECT users + user_roles
    DB-->>U: User entity + BCrypt hash
    U->>U: Verify BCrypt & ACTIVE status
    U->>DB: INSERT refresh_tokens
    U-->>G: 200 ApiResponse AuthResponse
    G-->>B: Store JWT in localStorage & redirect
`,
  },
  {
    name: "productDetailFlow",
    title: "Product Detail Page Flow",
    source: `
flowchart TD
    UserReq["Visit Product Detail Page"] --> Rsc["ProductDetailPage RSC"]
    Rsc --> ApiCall["catalogService.readProductById<br/>+ readCategories"]
    ApiCall --> Gateway["API Gateway :8080<br/>Public GET"]
    Gateway --> CatSvc["catalog-service :8081"]
    CatSvc --> CatDb[("catalog_db :5435")]
    CatSvc -->|404| NotFound["Next.js notFound"]
    CatSvc -->|200| Render["2-Col Editorial PDP<br/>ProductGallery + AddToCartControls"]
    Render -->|Add to Cart| LocalCart["localStorage esupermarket_cart<br/>+ Header Cart Badge"]
`,
  },
  {
    name: "cartCheckoutFlow",
    title: "Cart & Order Checkout Flow (/cart)",
    source: `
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
`,
  },
  {
    name: "adminDashboardOverview",
    title: "Admin Dashboard Initial Load & RBAC (/dashboard)",
    source: `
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
`,
  },
  {
    name: "adminDashboardTabs",
    title: "Admin Dashboard Lazy Tabs & Mutations",
    source: `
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
`,
  },
];

const ensureDirectory = (dirPath) => {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
};

const renderAllDiagrams = () => {
  ensureDirectory(diagramsDir);

  for (const item of diagramRegistry) {
    const svgOutput = renderMermaidSVG(item.source.trim(), editorialTheme);
    const svgPath = path.join(diagramsDir, `${item.name}.svg`);
    fs.writeFileSync(svgPath, svgOutput, "utf8");

    const asciiOutput = renderMermaidASCII(item.source.trim(), {
      useAscii: false,
      colorMode: "none",
      paddingX: 3,
      paddingY: 2,
    });
    const txtPath = path.join(diagramsDir, `${item.name}.txt`);
    fs.writeFileSync(txtPath, asciiOutput, "utf8");

    console.log(`Rendered ${item.name}.svg (${svgOutput.length} bytes)`);
  }
};

renderAllDiagrams();
