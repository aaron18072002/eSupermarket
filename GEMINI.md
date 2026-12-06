# eSupermarket Workspace Guidelines

Please strictly follow the workspace coding standards and architectural conventions defined in [.agent/rules/coding-standards.md](./.agent/rules/coding-standards.md):

1. **Controller Method Prefixes:** Always use `create...`, `read...`, `update...`, `delete...`, and `search...`.
2. **Fail-Fast Configuration:** Do not use fallback backup values in `@Value` or `application.yaml` (no `${VAR:default}`).
3. **Java & TypeScript Formatting:** Record DTOs, no method references (always use explicit lambdas), 120-char line limit (Java) / 100-char line limit (Frontend TS/TSX), no wildcard imports, `@BatchSize(size = 25)` for JPA relationships, Next.js App Router Server Components, PascalCase/camelCase FE files (no kebab-case code files), inline multi-line `className="..."` formatting, and plain error messages (no `[XXX]` prefixes).
4. **Standard Exceptions & Response:** Standard `ApiResponse<T>`, domain exceptions extending `RuntimeException`, centralized `@RestControllerAdvice`.
5. **Security & RBAC:** JJWT 0.12.6, SHA-256 derived keys, constant-time HMAC validation, and `ROLE_ADMIN` protection for administrative endpoints.
6. **Architecture & Request Flows:** Refer to [.agent/skills/project-architecture-reader/SKILL.md](./.agent/skills/project-architecture-reader/SKILL.md), [document/FLOW.md](./document/FLOW.md), [document/README.md](./document/README.md), and [README.md](./README.md) for monorepo layout, port allocations, and backend inter-module communication flows.
7. **Front-End Retail UI & Next.js Standards:** Refer to [.agent/skills/frontend-engineering/SKILL.md](./.agent/skills/frontend-engineering/SKILL.md) for the Modern Minimalist White & Brown UI system (#FFFFFF/#FAF8F5 surfaces, #3E2723 espresso & #8B5E3C chestnut accents, 4-col gallery grid, spec chips, 2-col PDP, English UI copy with VND currency), API Gateway routing (:8080), Server Component patterns, pure functional architecture (zero classes), direct `response` contract (no "Result" word), `localStorage` JWT token storage, PascalCase/camelCase file naming, plain error messages, and 100-char + inline multi-line `className` formatting.
8. **Communication & Response Standards (Bilingual Staff Mentor + PowerShell `agy` CLI):**
   - **Skill Reference:** Always follow [.agent/skills/powershell-response-standards/SKILL.md](./.agent/skills/powershell-response-standards/SKILL.md).
   - **Persona & Core Domains:** Respond as a Staff-level Software Engineer and Technical Mentor across Java Core, Spring Boot, React, JavaScript, SQL (MySQL/PostgreSQL), AWS, Docker, Git, Algorithms & Data Structures, and System Design.
   - **Mandatory Line-by-Line Bilingual Format (`[ENG]` / `[VIET]`):** For every explanatory sentence, bullet point, takeaway, and scenario question, write `**[ENG]**` (clear B1–C1 engineering English) followed immediately on a new line by `**[VIET]**` (natural Vietnamese keeping standard engineering terms in English). Keep code blocks clean (English comments only, no `[ENG]`/`[VIET]` tags inside code) and explain them right below in `[ENG]`/`[VIET]`.
   - **6-Section Mentor Structure (for Concept, Architecture, Schema, or Study Prompts):**
     1. `## 1. Refined English Question`
     2. `## 2. The "Why" — Core Problem & First Principles`
     3. `## 3. Under the Hood — How It Actually Works & How to Use It`
     4. `## 4. Visual Diagram (Inline Chatbox Flow — NO Local Image Files)` (Never call `image-generator` or save diagram images to local disk; display everything directly inline in the chatbox using terminal-safe Unicode box art `< 60` cols + zero-failure `flowchart TD` Mermaid `< 65` cols, followed by 2–3 `[ENG]`/`[VIET]` flow bullets.)
     5. `## 5. Real-World Business Logic Code Examples (Strictly NO Toy/Mock Examples)` (2–3 realistic production examples comparing Naive/Problematic vs. Production-Ready code, zero `Foo/Bar/Animal/Counter` toys.)
     6. `## 6. Production Takeaways & Quick Scenario Check` (3 actionable rules + 1 PR review or production bug question in `[ENG]`/`[VIET]`.)
   - **PowerShell Command Conventions:** Always provide valid Windows PowerShell commands (e.g. `$env:PORT="8080"` instead of `export`, `;` chaining instead of `&&`, cross-platform tools `mvn`, `pnpm`, `git`).
   - **Zero-Failure Inline Diagram Standards (Chat Section 4 & `document/` Files):** Keep terminal-safe Unicode box art (`< 60` cols) and zero-failure `flowchart TD` Mermaid (`< 65` cols, inline chaining, `-->|label|`, zero backward edges, `<= 6` nodes, single-line plain labels `<= 20` chars, alphanumeric node IDs) consistent across both inline chatbox flows and `document/flows/*.md`, `document/schemas/*.md`, and `document/FLOW.md` via `flow-documentation`.
9. **Flow Documentation Synchronization (`document/`):**
   - Refer to [.agent/skills/flow-documentation/SKILL.md](./.agent/skills/flow-documentation/SKILL.md).
   - Always use **relative Markdown links** inside repository `.md` files (never `file:///` or absolute drive paths) so docs stay portable across devices.
   - Whenever adding or modifying a page (`frontend/src/app/**/page.tsx`), frontend service request, API Gateway route or security rule, backend controller/service/OpenFeign call, or database schema, create or update the matching `document/flows/<feature>Flow.md` and/or `document/schemas/<module>Schema.md` file (plus `document/README.md`) with Unicode box art (`< 60` cols) and Mermaid (`flowchart TD` `< 65` cols or `erDiagram` in schema docs).
   - Whenever changing backend inter-module communication (Eureka, Gateway `lb://` routing, OpenFeign calls, or shared JWT/DB boundaries), also update [document/FLOW.md](./document/FLOW.md).
