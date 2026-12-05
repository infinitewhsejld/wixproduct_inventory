# Out of stock tab Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a third tab, "Out of stock", to `index.html` that lists products with qty <= 0 and exports them to CSV.

**Architecture:** Single-file vanilla JS app. A pure function decides which items are out of stock (testable in Node by extracting it between marker comments). The tab reuses `stockData()`, `NAMES`, `BRANCHES`, `csvCell`/`dlCSV` and the selection pattern from "Stock by branch".

**Tech Stack:** HTML, CSS variables, vanilla JS, Node (for the pure-function test).

**Spec:** `docs/superpowers/specs/2026-12-05-out-of-stock-tab-design.md`

## Global Constraints

- Keep everything in `index.html`; no new runtime dependencies.
- Do not change the Daily or Stock by branch tabs, login, or the Supabase fetch.
- Out of stock means qty <= 0 (zero or negative).
- "All branches": item listed only when no branch has qty > 0. A specific branch: listed when that branch's qty <= 0.
- CSV cells must go through `csvCell`; download through `dlCSV`.
- Reuse existing CSS variables and classes (`.stat`, `.wrap`, `.toggle`, `.btn`, `.ck`, `.sv`).

## Review Focus

- Item with positive stock in one branch and 0 in the others: must NOT appear under "All branches", must appear under each zero branch.
- Item with negative qty: appears, counted in the "negative" stat, shown in red.
- Item never IN/OUT before the "As of" date: appears with 0 everywhere.
- Search by product name as well as code.
- Export with nothing selected exports the whole filtered list; with a selection exports only those rows, in table order.
- Switching tabs or branch keeps selection valid (selected items no longer listed are ignored in export).

---

### Task 1: Pure out-of-stock filter

**Files:**
- Modify: `index.html` (add the function between `/* OOS-START */` and `/* OOS-END */` just after `stockData`)
- Create: `tests/out-of-stock.test.js`

**Interfaces:**
- Produces: `outRows(codes: string[], m: Map<string,Object<string,number>>, branches: string[], branch: string, q: string, names: Map<string,string>) -> Array<{code:string, by:number[], total:number}>`. `branch` is `"ALL"` or a branch name. `m` is the result of `stockData(asOf)`. Rows are sorted by code ascending.

- [ ] **Step 1: Write the failing test** `tests/out-of-stock.test.js` (uses `node:assert`; extracts the OOS block from `index.html` and evals it) with cases:
  - `outRows(["A"],m,["WHSE","B1"],"ALL","",names)` where A has `{WHSE:5,B1:0}` returns `[]`.
  - Same item with branch `"B1"` returns one row with `by:[5,0]`, `total:5`.
  - Item `{WHSE:0,B1:0}` and an item missing from `m` both appear under `"ALL"` with `total:0`.
  - Item `{WHSE:-2,B1:0}` appears under `"ALL"` with `total:-2`.
  - Query `"lamp"` matches an item whose name is "LED Lamp 9W" but not an unrelated code.
- [ ] **Step 2: Run** `node tests/out-of-stock.test.js`. Expected: FAIL (OOS block not found).
- [ ] **Step 3: Implement `outRows`** in `index.html` between the markers. Filter by branch rule from Global Constraints, then by search (code or name, case-insensitive), then sort by code.
- [ ] **Step 4: Run** `node tests/out-of-stock.test.js`. Expected: all assertions pass.
- [ ] **Step 5: Commit** `index.html` and the test with message `feat: out-of-stock filter`.

### Task 2: Tab, table, selection and export

**Files:**
- Modify: `index.html` (tab button, controls, `<main id="vOut">`, `renderOut()`, `showView`, selection and export handlers)

**Interfaces:**
- Consumes: `outRows` from Task 1, `stockData(asOf)`, `NAMES`, `BRANCHES`, `TX`, `csvCell`, `dlCSV`, `esc`, `nameFs`.
- Produces: `renderOut()`; `OSEL: Set<string>`; `lastOut: Array` (rows currently shown); `exportOut()`.

- [ ] **Step 1: Add the tab and view.** Button `#tabO` ("Out of stock") after `#tabS`. A `<main id="vOut" class="view" hidden>` with stats `#ostats`, selection bar `#obar` (`#ocount`, `#oclr`, `#ocsv`), and `<table id="o">`. Header controls with class `otv` (hidden unless the view is active): "As of" `#oasof` (date), Branch `#obr` (`ALL` plus `BRANCHES`, refilled in `applyData`), Search `#oq`.
- [ ] **Step 2: Extend `showView`** so `v==="out"` shows `#vOut`, toggles `.otv`, sets `#tabO` active, hides `.dv`/`.stv`, and calls `renderOut()`. Existing views must behave exactly as before.
- [ ] **Step 3: Implement `renderOut()`.** Build rows with `outRows(...)` using `stockData($("oasof").value||"9999-12-31")`. Stats: "Out of stock items", "Negative qty". Columns: checkbox, Item, Product name, one per branch, Total. Cell style: `sv neg` for < 0, `sv z` with "–" for 0, `sv pos` for > 0. Empty state: "No out-of-stock items." when live, otherwise "No data. Not connected to the database." Default `#oasof` to the same value `applyData` gives `#asof`.
- [ ] **Step 4: Selection and export.** Same checkbox behaviour as "Stock by branch" (row, select all with indeterminate, click on the cell, Clear). `exportOut()` exports `OSEL` rows in table order, or all of `lastOut` when `OSEL` is empty, to `out-of-stock_<branch>_<asOf>.csv` with header `Item, Product name, <branches>, Total`. The Export button is always visible on this tab.
- [ ] **Step 5: Verify manually** by opening `index.html` in a headless browser (Playwright) with `TX`, `SRC="live"` and `BRANCHES` injected via `page.evaluate`, then calling `applyData()` and `showView("out")`. Check: only expected rows listed for `ALL` and for one branch, stats correct, CSV download content matches the table, Daily and Stock tabs still render. Expected: no console errors.
- [ ] **Step 6: Commit** with message `feat: out of stock tab with CSV export`.

---

## Self-review

- Spec coverage: tab, <= 0 rule, branch dropdown, as-of, search, branch/total columns, stats incl. negatives, selection and export, no change to existing tabs. All covered by Tasks 1 and 2.
- Types: `outRows` signature in Task 1 matches its use in Task 2.
- Delivery: updated `index.html` goes to the user, or is pushed if they grant write access.
