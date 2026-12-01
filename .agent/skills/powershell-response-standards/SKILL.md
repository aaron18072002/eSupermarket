---
name: powershell-response-standards
description: Enforces response formatting and terminal visual standards tailored for Windows PowerShell running the Antigravity CLI (agy). Guarantees zero-failure Mermaid (< 65 cols), terminal-safe Unicode box flowcharts, and PowerShell shell command conventions.
---

# 📟 PowerShell & `agy` CLI Response Standards

This skill defines the communication, visualization, and shell standards for interacting with users running the **Antigravity CLI (`agy`)** inside **Windows PowerShell**.

---

## 1. 🖥️ Runtime Environment Awareness

* The user interacts with Antigravity exclusively through **Windows PowerShell (`agy`)**.
* Standard PowerShell console buffers often operate between **80 and 120 columns** (or split panes), and may expand up to ~200 columns when maximized.
* To guarantee that all visual models render inline without clipping, line wrapping, or demoting to raw code blocks, all visualizations must be designed for **maximum width < 60–65 columns**.

---

## 2. 📊 Mandatory Dual Visualization Standard

Whenever explaining a flow, lifecycle, query, or architecture, **always provide two complementary models**:

1. **Terminal-Safe Unicode Box Flowchart (ASCII / Box Art):**
   * Primary visual model that renders 100% reliably in any PowerShell terminal.
   * Total width strictly under **60 columns**.
   * Use standard Unicode box-drawing characters: `┌`, `─`, `┐`, `│`, `└`, `┘`, `├`, `┤`, `┬`, `┴`, `┼`, `▼`, `►`.

2. **Inline-Safe Mermaid Diagram (`flowchart TD`):**
   * Optimized for environments that parse Mermaid graphically.
   * Rendered width must be strictly under **65 columns** so it never triggers the terminal overflow error:
     `Diagram exceeds terminal width (X > Y cols)`.

---

## 3. 🛡️ Zero-Failure Mermaid Sizing & Syntax Rules

To prevent `Diagram exceeds terminal width (X > Y cols)` fallbacks or horizontal layout blowups in `agy` CLI's ASCII/Unicode Mermaid renderer:

### A. Inline Top-Down Chaining Only (No Standalone Node Block)
* **FORBIDDEN:** Declaring a separate list of standalone `NodeId[...]` lines at the top before edges. ASCII grid mappers (`createMapping`) are order-dependent and can misclassify disconnected/pre-declared nodes into horizontal rows (`220–300+` cols).
* **Solution:** Always define node labels **inline inside top-down edges** in strict parent-to-child order:
  ```mermaid
  flowchart TD
    A[HomePage Server] -->|props| B[ProductGridSection]
    B -->|props| C[ProductCard]
  ```

### B. Pipe Edge Labels Only (`-->|label|`)
* **FORBIDDEN:** Using quoted dash-arrow labels (`A -- "Yes" --> B`), which older ASCII Mermaid parsers fail to match—leaving nodes disconnected and laid out side-by-side horizontally.
* **Solution:** Strictly use pipe syntax `A -->|Yes| B` (or plain `A --> B`) with short plain-text labels (`<= 12` chars, no quotes or punctuation).

### C. Strictly No Backward Edges (Cycles) & Max 2 Columns
* **FORBIDDEN:** Routing an arrow from a lower node back up to an earlier node (e.g. `Step8 --> Step3`), or fanning out 3+ parallel branches from one node.
* **Solution:** Keep a vertical single-spine flow (`flowchart TD`) with at most 1 side branch (2 columns max) and `<= 6` nodes per diagram. Terminate error/side paths in local leaf nodes (`Err1[Error Alert]`). Split larger flows into 2 small stacked diagrams.

### D. Short Single-Line Plain Labels (No `<br/>` or Special Punctuation)
* Keep node labels under **18–20 characters** on a **single line** using only letters, digits, spaces, `-`, and `_` (e.g. `A[HomePage Server]`, `D{Valid Input}`).
* **AVOID** `<br/>` tags, angle brackets `<...>`, parentheses `(...)`, colons `:`, commas `,`, slashes `/`, and quotes inside `[...]` or `{...}` in CLI Mermaid charts—ASCII parsers can fail to split HTML breaks or misread punctuation as shape tokens, inflating width or breaking rendering.

---

## 4. ⌨️ PowerShell Command Conventions

When providing terminal commands to the user:
* Always provide valid **Windows PowerShell** syntax.
* **Environment variables:** Use `$env:PORT="8080"` (never `export PORT=8080`).
* **Path separators:** Windows backslashes `\` or forward slashes `/` supported by PowerShell.
* **Universal CLI tools:** Prefer `mvn`, `pnpm`, `git`, `npm`, and standard PowerShell cmdlets (`Get-ChildItem`, `Test-Path`).
