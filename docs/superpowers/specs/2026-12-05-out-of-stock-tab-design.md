# Out of stock tab — design (approved 2026-12-05)

## Intent
The user wants a place to look only at products with no stock left, and to export that list. Today they must scan the whole "Stock by branch" table.

## Goals
- New third tab, **Out of stock**, next to "Stock by branch" in `index.html`.
- Lists products with qty <= 0 (zero or negative). The user wrote ">=0" but means "no stock", so this is <= 0 (my reading, confirmed by the user).
- Branch dropdown:
  - **All branches**: item appears when no branch has positive stock (the inverse of the existing "Hide items with zero stock everywhere" toggle).
  - **A specific branch**: item appears when qty at that branch is <= 0.
- "As of" date, search (code or name), per-branch columns and Total, so the user can see where stock remains.
- Stats: number of out-of-stock items, and how many of those are negative (a negative qty means the item was logged OUT before IN).
- Row checkboxes, select all, Clear, Export CSV. With nothing selected, export the whole filtered list.

## Non-goals
- No changes to the Daily or Stock by branch tabs, the data source, or login.
- No new backend or table; reuse `stockData()` and the loaded `TX`.

## Anti-goals
- Must not list items that still have stock in other branches under "All branches".
- Must not break CSV safety (reuse `csvCell` / `dlCSV`).

## Approaches
1. Reuse the Stock by branch rendering and selection/export pattern in a new view (chosen): same look and behaviour, least new code.
2. Add a filter toggle inside Stock by branch: rejected, the user asked for a separate tab.
3. Server-side query in Supabase: rejected, all rows are already loaded client-side.

## Decisions
- Single file, vanilla JS, matching existing style and CSS variables.
- Delivery: updated `index.html` handed to the user (repo is read-only here), or pushed if they grant access.
- Left to the builder: exact element ids, sort defaults (code ascending), empty-state wording.
