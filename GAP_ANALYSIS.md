# PoC gap analysis against Appendix E (2026-PS-13)

> **Update: the demo has been refocused on the end-client view.** The "Discovery & design" view, the problem/outcome hero, the "how we access data" panel and the requirements strip were removed at the client's request. The demo now opens on a **College insight dashboard** (KPI tiles, four SVG charts, campus and year filters, a data-health panel). An **overnight refresh simulation** holds any area whose data fails a critical rule, and publishes it once the owner fixes the issue. The pipeline and data-quality views remain under **"Behind the numbers"**. Gap items about discovery content (A-series wording on the discovery view, C1–C4, C6, C7, C10) no longer apply to the demo; keep them for the written proposal if useful.

> **Update: full story with personas (current version).** The sidebar is grouped into four sections:
> - **The story:** the challenge (three conflicting learner numbers, how data reaches reports today, and six pain points tagged with their tender requirement) and connected systems (seven College systems feeding one central data lake, with Bronze, Silver and Gold layers, role-based access and the outputs each system feeds).
> - **Dashboards:** for three personas (senior leadership, lecturer, member of staff) across three campuses.
> - **Governance:** threshold alerts, sign-offs, overnight checks and tracing a figure to its source.
> - **Results:** progress, findings linked to tender requirements, and before/after improvements.
>
> The guided tour has 14 steps. Still HTML, CSS and vanilla JS only, and it works offline.

Scope: compares the demo (`index.html`, `app.js`, `styles.css`) with the Appendix E technical response.
Constraint: only HTML, CSS and vanilla JS. No libraries, frameworks, build step or backend.

The evaluation panel will judge the demo against the written response. Most of the risk is in
**places where the demo contradicts the proposal** and **places where it asserts things without showing them**.
The tender explicitly penalises "unsupported product claims" and rewards "how the bidder would establish facts".

---

## 1. Overall plan

| Phase | Goal | Outcome |
|---|---|---|
| **A. Align** (must do) | Make every number, list and term in the demo match the proposal | No contradiction an evaluator can spot |
| **B. Prove** (high value) | Turn hard-coded claims into working, rule-driven behaviour | Demo *shows* the method from Q3, Q4 and Q6 |
| **C. Fill** (scored gaps) | Add small views for proposal commitments the demo omits | Coverage of Q2, Q5, Q7, Q8 and Q9 |
| **D. Practise what we preach** | Accessibility (WCAG 2.2 AA), reduced motion, print, presenter reset | The demo meets the standard the proposal promises |
| **E. Harden** | Code tidy-up: escaping, re-entrancy, tour robustness, data consistency | Safe to present live and to hand over |

Recommended order: A → D (quick wins) → B → C → E.

---

## 2. Gaps: Phase A, contradictions with the proposal (fix first)

> **Status: done (A1–A10 fixed and checked in the browser).**

| # | Demo today | Proposal says | Where |
|---|---|---|---|
| A1 | "**Eight** evaluation criteria", unweighted (Technical fit, TCO, Skills & support, Scalability, Security, Interoperability, Maintainability, Supplier dependency) | **Seven** weighted criteria: fit 25%, 5-yr cost 20%, maintainability & skills 15%, security & compliance 15%, scalability & resilience 10%, interoperability & portability 10%, delivery risk 5% (2.3). These are proposed *starting* weights, agreed with the College before scoring | `criteria` in app.js, `index.html` criteria block |
| A2 | Ownership ladder "Observe → Assist → **Co-deliver** → Lead → Own" (5 steps) | Four steps: **Observe, Assist, Lead with support, Lead independently** (8.5) | `index.html` delivery-controls |
| A3 | Quality metric tiles show **5** dimensions (no Timeliness) | **Six** DAMA UK dimensions, including timeliness (6.2). The demo's own chips list 6, so it is inconsistent with itself | `metrics` per domain, `renderQuality` |
| A4 | Duplicate learner record DQ-1002 is severity **High** | Tier 1 has **zero tolerance for duplicate learner records** (6.2), so it should be Critical/blocking | `exceptions` DQ-1002 |
| A5 | Gates show weeks only | Gates have dates, deliverables and acceptance criteria: D1 22 Jan 2027, D2 9 Apr (target acceptance 23 Apr), D3 mid-June, D4 9 Jul 2027 (2.6, 9.1). D2 also confirms **priority domains and evaluation weights** | `gates` |
| A6 | AI readiness lists 6 generic criteria | Weighted model: value 30, feasibility 20, data readiness 20, org readiness 10, risk 10, cost 10, **plus an ethics gate applied before scoring**. Output is a top-3 shortlist (10.2) | `index.html` `.ai-criteria` |
| A7 | Opportunity themes omit one | Proposal also lists **enrolment and demand forecasting** (10.1) | Future readiness note |
| A8 | Layers named Raw / Curated only | Proposal names **raw (bronze), cleansed (silver), curated (gold)** (2.3, 3.3) | journey `stages` |
| A9 | Pulsing "live" dot next to "OFFLINE DEMONSTRATION" | Everything is offline and synthetic; a live indicator sends the wrong signal | `index.html` topbar |
| A10 | Domain issue lists disagree with the exception register (for example, HR "Missing staff record S-4105" vs register "Missing field"; Finance CC-110 shown "Reconciled" while TX-88301 is a duplicate on it) | One consistent dataset | `domains.*.issues`, `recordAfter` |

---

## 3. Gaps: Phase B, claims that are hard-coded and not demonstrated

> **Status: done (B1–B9 built and checked in the browser).** A 14-rule catalogue in plain JS now computes the quality scores, the pipeline layer counts, reconciliation, record outcomes, trust badges and hold status. Fixing an exception updates all of them, and Reset restores the starting state. Quality scores measure the raw source, so owner-approved fixes change outcomes and holds, not the source scores.

| # | Gap | Why it matters | Recommendation (JS only) |
|---|---|---|---|
| B1 | Quality %s (94%, 88% and so on) are typed in and cannot come from 4 sample rows | An evaluator can see the numbers are invented. The proposal stresses evidence over assertion | Add a **rules catalogue** as JS data (id, critical data element, dimension, rule, tier, severity, owner, action on failure) and **compute** metrics by running the rules over the rows. This demonstrates "metadata-driven" validation (3.3) and the rules catalogue (6.2) |
| B2 | "Run simulated pipeline" only animates | The demo doesn't *show* bronze → silver → gold | On each stage, show the row counts that actually pass: e.g. source 4 → raw 4 → validated 2 pass, 2 quarantined → curated 2. Use the real rule results |
| B3 | Reconciliation is one "REVIEW" row | Q3.5 and Q6.3 promise row counts **and control totals** at every layer, plus a reconciliation dashboard | A small reconciliation table: source / raw / cleansed / curated row counts and £ totals (Finance) or headcount (HR), with variance and tolerance |
| B4 | No record-level lineage | 3.5: "every record carries its source system, extract time and load batch identifier" | Add `source_system`, `extract_ts` and `load_batch_id` columns to the curated output, plus a "trace this value" link back to the raw row |
| B5 | No tier logic | 6.3: Tier 1 **blocks** (quarantine and hold), Tier 2/3 **warn and flag** (load but mark) | Add a tier to each rule. Show the difference in outcome. The "outputs held" banner should come from live state; it is currently static text |
| B6 | No trust indicators on reports | 6.4: each certified report shows its certification status, refresh time and a quality indicator | Add a badge strip to the reporting preview: *Certified / Not certified · Refreshed 06:10 · Quality 2 of 6 dimensions below threshold* |
| B7 | Thresholds missing | 6.2 tiers: 99.5% / 98% / 95% | Show each metric against its tier threshold (pass/fail marker), clearly labelled "indicative, to be agreed" |
| B8 | No Scottish Candidate Number | 3.2 and 6.1 name SCN as a key cross-system identifier | Add a synthetic SCN field and a cross-system match rule (Student Records ↔ VLE) |
| B9 | Exceptions lack age, SLA and root cause | 6.3: critical issues triaged within 2 working days; root cause classified as source entry / process / transformation / report calculation | Add "age", "triage due" and a "root-cause category" field to the detail panel |

---

## 4. Gaps: Phase C, proposal commitments with no presence in the demo

> **Status: done (C1–C10 built and checked in the browser).** Discovery view: an evidence log with a filter and a managed-unknowns list (C1); an empty scoring matrix, a weighting sandbox that checks weights add up to 100%, and the conditions for setting Fabric aside (C2); a 78-week timeline with gates D1–D4, the 72 + c.120 days, the £200k cap and the 10/40/50 payments (C3); a glossary and a decision-rights RACI (C4); a three-tier reporting model and a report catalogue (C6); an ownership-progression template (C7); team effort by stage, 72 days, with roles only and no names (C10). Future view: a "View as" role switch that shows row filtering and masking (C5); a "simulate source schema change" drift alert against a data contract (C8); and a Type 2 history table for each domain (C9). Every item is labelled illustrative or to-agree. No new scores or College facts were invented.

Ordered by tender weight.

| # | Question (weight) | Missing | Light-weight demo addition |
|---|---|---|---|
| C1 | Q2 Strategy (15%) | **Evidence log**: confirmed fact vs stakeholder statement vs assumption. This is the panel's top scoring theme | Tag each estate fact with a confidence label and a source; add a small "managed unknowns" list (owner, method, decision date) |
| C2 | Q2 (15%) | Weighted options **method**: joint scoring, sensitivity analysis, conditions for setting aside the Fabric hypothesis, Option B as fallback | Show an **empty** scoring matrix (no invented scores) plus a sensitivity slider explanation, and list the three set-aside conditions from 2.3 |
| C3 | Q2 / Q9 (25%) | 78-week programme: stage dates, 72 + c.120 days, £200k incl. VAT, payment milestones 10/40/50 | A CSS-grid Gantt timeline with the decision gates marked |
| C4 | Q4 Governance (12%) | Glossary, authoritative-source matrix, owner / steward / custodian roles, decision rights | A mini glossary (enrolment, active learner, withdrawal, retention, funded activity) with definition, owner, system of record and version; a 3-role RACI table |
| C5 | Q5 Security (10%) | Least privilege, row-level security, masking | A "View as" switch (Steward / Curriculum manager / Board) that masks IDs and filters rows. This shows RLS and masking in pure JS |
| C6 | Q7 Reporting (8%) | Three-tier reporting model; QlikView rationalisation (retire / merge / migrate / rebuild / retain); parallel running for one full statutory cycle | A small report-catalogue table with a classification column and a parallel-run reconciliation status |
| C7 | Q8 Skills (8%) | Skills matrix 0–4 and the progression | A static, illustrative skills-matrix heatmap (CSS grid) labelled as a template |
| C8 | Q3 (12%) | Schema-drift detection and data contracts | A "simulate source change" button that adds a column and shows a drift alert before models are affected |
| C9 | Q3 (12%) | Type 2 history (SCD) | Show a learner's programme change with valid-from / valid-to rows |
| C10 | Q1 (10%) | Team and RACI | Optional: one panel mapping named roles to deliverables (named people only if you are comfortable showing them in a demo) |

---

## 5. Gaps: Phase D, accessibility and presentation (the proposal promises WCAG 2.2 AA, see 7.6)

> **Status: done (all items below fixed and checked in the browser).** Also added: text contrast raised to at least 4.5:1, a skip link, a toast live region, and ⚠ flags only on required blank fields. Still open: very small font sizes (7–9px) in places. WCAG doesn't require larger text, but it's worth enlarging for projected presentations. A full screen-reader pass (VoiceOver/NVDA) hasn't been done.

- No `:focus-visible` styles anywhere. Keyboard users can't see focus.
- Exception table rows are clickable `<tr>` elements with `onclick`. They can't be reached by keyboard. Use a button in each row, or `tabindex` plus Enter/Space handling.
- Tab lists set `aria-selected` but have no `aria-controls` / `role="tabpanel"` and no arrow-key navigation.
- Bad values and status are shown by **colour only** (`.bad`, severity colours). Add an icon or text.
- The bar chart has no text alternative or table view (the proposal itself promises "table views of charts").
- The tour dialog doesn't move focus into the dialog or trap/restore focus.
- No `prefers-reduced-motion` handling for the pulse/slide animations and smooth scrolling.
- No `@media print`, so you can't print a clean handout.
- At narrow widths (about 600px) the source-data table in the future view makes the whole page scroll sideways (scrollWidth 872 vs 606). This was there before Phase A.
- No **Reset demo** control: resolved exceptions persist for the whole session, which matters when presenting twice.

## 6. Gaps: Phase E, code robustness

> **Status: done and checked in the browser.** Data values in `renderDiscovery` and `renderQuality` are now escaped (a test injection rendered as text). Tour steps carry their own `showGate` / `run` / `resolve` keys instead of hard-coded indexes. The "Handle an issue" step resolves DQ-1001 by name, or the next open exception in that domain if DQ-1001 is already fixed. Each domain's sample data is one `samples` list of `{label,row,before,after}` objects, so rows and labels can no longer drift apart. The data moved to `data.js`, loaded with a plain `<script>` tag. `app.js` was reformatted to one statement per line (226 → ~500 lines). Long HTML templates stay on one line. The old and new versions produced identical HTML in 15 scripted states.

- `renderQuality` and `renderDiscovery` insert data into `innerHTML` without `esc()`. Escaping should be consistent everywhere.
- ~~"Trace complete data journey" can be clicked repeatedly and starts overlapping timers.~~ Fixed in Phase D (needed for Reset).
- Tour actions depend on hard-coded step indexes (`tourIndex===5/8/9/11`). Move them to an `action` key on each step.
- Tour step 10 resolves the *currently selected* exception, which may already be resolved.
- The data is spread across parallel arrays (`records`, `recordBefore`, `recordAfter`, `rows`). One array of record objects removes the misalignment bug class fixed earlier.
- The file is minified by hand into ~84 very long lines. Reformat for maintainability and handover (Q8 "documentation as code").
- Optional: split `app.js` into data (`data.js`) and behaviour. Plain `<script>` tags only, so no new tech.

---

## 6b. Readability and presentation pass (done)

- Text sizes raised across the stylesheet: the smallest text is now 11.5px (was 7–8px) and body and table text is 13–14px (was 8–10px). This resolves the small-font note from Phase D.
- The Discovery view has a sticky section nav (9 numbered sections) that highlights where you are.
- Long reference tables are behind "Show…" toggles: evidence log, managed unknowns, scoring matrix, glossary definitions, report decisions, skills template and the quality rules. They stay open when the view re-renders and all open for printing. The Discovery page went from about 6,500px to about 4,100px tall.
- A presenter-mode button hides the hero banner and enlarges the content for screen sharing.
- No sideways scrolling at 375, 1024 or 1280px, with every toggle open, in normal and presenter mode.

## 7. Recommendations: what to do first

1. **Phase A in full** (about half a day). Every contradiction is a cheap fix and a real scoring risk.
2. **B1 + B2 + B5 + B6** (rules catalogue driving computed metrics, tiers and trust badges). This is the single biggest credibility upgrade. It turns the demo from "slides that move" into a working illustration of Q3/Q6.
3. **C1 evidence log + C2 options method**. These target the panel's stated scoring criterion (establish facts, avoid presumption) and the highest-weighted question (Q2, 15%).
4. **Phase D accessibility basics** (focus styles, keyboard rows, reduced motion, non-colour cues, chart table). The proposal commits to WCAG 2.2 AA, and an evaluator tabbing through the demo will notice.
5. **C4 glossary + C5 "View as" masking**. These are small, visual and map directly to Q4/Q5 (22%).
6. Then C3 timeline, C6 report catalogue, Phase E tidy-up, and the remaining C items as time allows.

Keep the guardrails the demo already does well: synthetic-data labelling, "no scores invented", conditional Stage 4–5 framing and College-owned decisions. Every addition above should carry the same "illustrative / to be agreed with the College" labelling.
