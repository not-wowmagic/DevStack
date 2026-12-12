# Decisions

One line per decision taken in PR1 (plus evidence where the ticket demands it).
Baseline: [AUDIT.md](./AUDIT.md).

- 2026-12-13 · T01: §2 finding "README lesson counts drift" is stale — counts match curriculum exactly (Py7/JS5/TS2/Java1/CSS2); skipped, evidence in AUDIT.md.
- 2026-12-13 · T01: shipped-code `eval(` finding is stale as stated — no `eval(` under `src/`; real issue is existing `new Function` runner (PR4), allowlisted in grep gate.
- 2026-12-13 · npm stays (no pnpm/bun switch) per §1 constraint; all tooling installs use npm so CI + Vercel keep parity.
- 2026-12-13 · T07 branch protection ON via `gh api` PUT `branches/main/protection` (typed JSON; first form-encoded attempt returned HTTP 422 `"true" is not a boolean` etc. — malformed request, retried correctly). Verbatim GET evidence: `{"approvals":0,"checks":["verify","build","e2e"],"dismiss_stale":true,"force_pushes":false,"strict":true}` — require PR, 0 approvals, dismiss stale, no force-push/deletion.
