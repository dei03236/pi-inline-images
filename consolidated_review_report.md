# Goldfish Review Report

**Target:** `docs/designs/pi-inline-images.md` (lines 1–321).
**Verdict:** Changes required before implementation readiness. **12 actions: 0 Blocker, 8 Major, 4 Nit.** The selected direction is not rejected. Author approval of the design and verification gates are not implementation authorization.

## Reviewer Status and Evidence Limits

This synthesis read the complete target and all five supplied reports. It aggregates actual reports only; no new reviewers were launched, no history or memory was accessed, and no implementation or runtime tests were performed. Reviewer completeness below is reported by the source artifacts, not independently verified required-read telemetry. No source report records a failed or missing reviewer. Scope-limited reviews are not full-document audits.

| Source report | Reviewer / stage | Status and scope |
| --- | --- | --- |
| `zoom_out_report.md` | Stage 5 zoom-out; inventive catalyst | Completed strategic reviews; full target reported. Catalyst reported no false compromise. |
| `comprehension_report.md` | Stage 6 comprehension (ordinal findings) | Completed full-target review; no separate standards supplied. |
| `critic_report.md` | Stage 7 design; structural; style | Completed for lines 1–248 only; Detailed Implementation was not audited by these reviewers. |
| `intermediate_zoom_out_report.md` | Stage 8 zoom-out | Completed full-target and prior-report review. |
| `implementation_readiness_report.md` | Stage 9 implementation readiness; codebase details; style | Completed Detailed Implementation reviews, lines 249–321, with supporting context as reported. |

Source inspection claims in the target remain candidate evidence, not independently validated integration. Current terminal evidence is one PNG displayed through installed pi-imgcat in Windows Terminal, not this extension, iTerm2, replay, scrolling or resizing. Provider separation, worker imports, lifecycle hooks and native rendering require verification. Regular-mode qualification on both terminals remains incomplete; untested fullscreen may remain experimental. The publication license remains an acknowledged author decision, not a newly invented review finding.

## Prioritized Findings (Blockers → Major → Nits)

### A01 — Reconcile authoritative decisions — Severity: Major
* **Reviewer lenses:** Stages 5/6/7/8 zoom-out, comprehension, design, structural and style.
* **Affected scope:** Open Questions; Saved data and model separation; Rendering and support claims; Detailed Implementation §§3, 6–7.
* **Evidence:** Earlier prose calls resource limits unchosen despite selecting 20 MiB, 25 megapixels, one active job, 15-second stage deadlines, 60×40-cell previews and a 32 MiB retained budget. APNG rejection and conceptual metadata fields also appear later while earlier passages call them open.
* **Proposed fix:** Establish one authoritative decisions/profile section and cross-reference it; separate selected decisions from genuine open questions. Reconcile APNG and conceptual-field status without pretending the exact schema is resolved. Preserve all verification and authorization gates.
* **Severity disagreement:** Comprehension, structural and style rate conflicting status Major; Stage 5/8 zoom-out and Stage 7 design rate resource-status wording Nit. Consolidated Major reflects the cross-section ambiguity, not architectural rejection.

### A02 — Define originating-project identity acceptance — Severity: Major
* **Reviewer lenses:** Comprehension, Stage 8 zoom-out, implementation readiness.
* **Affected scope:** Project and session association; Detailed Implementation §§4, 8, 10.
* **Evidence:** The target recognizes replacement data at an existing original path, but containment and generated filenames do not define project identity or the “saved-root mismatch” test oracle.
* **Proposed fix:** Obtain author approval for the smallest explicit root-acceptance/identity policy, rejection behavior and tests. Do not silently add discovery, relocation or a registry. Treat unavailable or unacceptable roots as placeholders under the approved policy.

### A03 — Specify demand, scheduling and retained-data policies — Severity: Major
* **Reviewer lenses:** Design, Stage 8 zoom-out, implementation readiness, codebase details.
* **Affected scope:** Shared restored loader; Detailed Implementation §§6–8.
* **Evidence:** One active job and a retained-cache budget do not determine restoration eligibility, pending capacity, overflow, repeated eviction/reload behavior, cache admission or oversized-entry handling.
* **Proposed fix:** Define demand-driven restoration using verified Pi facilities, pending capacity and retained-input limits, prioritization/backpressure or rejection, stale-request cancellation, deterministic cache admission/eviction and suppression of immediate reload churn. Specify lifecycle release conditions for transient references on completion, failure and cancellation.
* **Disagreement preserved:** Stage 7 design says bounded scheduling/source-buffer protections are absent. Stage 8 correctly notes §6 already requires bounded scheduling and prohibits an unbounded source-buffer queue. The remaining gap is a concrete policy, not wholesale absence of those requirements. Stage 7 did not audit the detailed section.

### A04 — Verify the complete native-rendering processing boundary — Severity: Major
* **Reviewer lens:** Design; Stage 8 confirms this as a verification item.
* **Affected scope:** Rendering and support claims; Detailed Implementation §§1, 6–7.
* **Evidence:** Pi's native Image receives bytes; the public resize helper may return originals. Worker preparation alone does not prove component construction or redraw avoids synchronous decoding/conversion.
* **Proposed fix:** Extend the separately authorized source/probe gate through native component construction, resize and cache misses. Specify the bounded artifact crossing into the component and substantiate responsiveness/deadline claims. If public APIs cannot satisfy the invariant, stop for an explicit architecture decision, not speculative replacement rendering.

### A05 — Specify versioned saved/live-only contracts — Severity: Major
* **Reviewer lenses:** Implementation readiness, codebase details.
* **Affected scope:** Detailed Implementation §§3–4, 8; saved data and model separation.
* **Evidence:** Conceptual fields exist, but exact property names, saved/live-only discriminants, runtime validation and fallback lookup/ownership/lifetime remain undecided.
* **Proposed fix:** Define the exact TypeScript and runtime contract, unknown-version behavior, byte-free metadata and fallback key, ownership and expiration rules. Link root validation to A02; retain explicit nonrestorability for evicted or lost live-only state.

### A06 — Select race-safe publication and ignore-update procedures — Severity: Major
* **Reviewer lenses:** Implementation readiness, codebase details.
* **Affected scope:** Detailed Implementation §§4–5.
* **Evidence:** “No-overwrite publication strategy” is not a selected filesystem algorithm; checking `.gitignore` before writing leaves the check/write race undefined.
* **Proposed fix:** Specify Windows/macOS publication and ignore-update algorithms, collision and cleanup behavior, concurrency guarantees and unsupported-filesystem responses. Add race-test assertions matching the actual guarantees; do not imply a pre-write recheck alone prevents destructive overwrite.

### A07 — Record verified integration and process interfaces — Severity: Major
* **Reviewer lenses:** Implementation readiness; comprehension visibility-control clarification.
* **Affected scope:** Detailed Implementation §§1, 6–8.
* **Evidence:** Worker API/import signatures, message protocol, cancellation hooks and Windows conversion invocation remain discovery outputs; “Honour Pi's image visibility controls” names no API or behavior. Subprocess output is bounded without numerical limits or exceedance handling.
* **Proposed fix:** After separately authorized investigation, record verified interfaces and evidence, lifecycle-safe ownership/invalidation, safe invocation and worker protocol. Define stdout/stderr limits and termination behavior. Identify image visibility controls and their effects on loading, placeholders and display, or explicitly gate discovery. Preserve stop-and-return on unsupported hooks and distinguish source evidence from real-terminal tests.

### A08 — Select the development and worker-loading toolchain — Severity: Major
* **Reviewer lens:** Codebase details.
* **Affected scope:** Detailed Implementation §§2, 6, 8.
* **Evidence:** Type-check/test scripts and TypeScript tests are planned without choosing a runner, execution mechanism, development dependencies or `.mjs` worker location/loading in tests and runtime.
* **Proposed fix:** Choose dependencies and concrete commands, test substitution and worker-loading arrangements after the prerequisite investigation. Enumerate necessary configuration/helper files in the implementation write allowlist. Do not fabricate tested version pins.

### A09 — Describe the superseded decoder proposal historically — Severity: Nit
* **Reviewer lens:** Stage 7 style.
* **Affected scope:** Decoder reuse investigation.
* **Evidence:** “Selected first-frame-only” briefly reads as current scope before the paragraph explains its supersession.
* **Proposed fix:** Refer to the “earlier five-format/first-frame proposal,” then state current PNG/JPEG, APNG rejection and bounded-decoding requirements directly.

### A10 — Remove the irrelevant maintainer disclaimer — Severity: Nit
* **Reviewer lens:** Stage 7 style.
* **Affected scope:** Alternatives introduction.
* **Evidence:** No maintainer rejection is discussed, making its disclaimer unhelpful.
* **Proposed fix:** Drop that sentence while preserving author-rejected versus merely unselected/deferred distinctions.

### A11 — Clarify fixture generation wording — Severity: Nit
* **Reviewer lens:** Stage 9 style.
* **Affected scope:** Detailed Implementation §8.
* **Evidence:** “No real generators” can appear to contradict test-generated fixtures.
* **Proposed fix:** Say “No external image-generation services,” if that is the intended exclusion; retain local synthetic fixtures.

### A12 — Make transient-release wording observable — Severity: Nit
* **Reviewer lens:** Stage 9 style.
* **Affected scope:** Detailed Implementation §7.
* **Evidence:** “Released promptly” supplies no observable completion condition.
* **Proposed fix:** Replace with release of owned transient references when processing completes, fails or is cancelled. Coordinate with A03's resource policy; this action addresses the specific wording, not a second cache mechanism.

## Traceability Matrix — Every Raw Finding

Stage-qualified comprehension IDs below normalize the source's ordinal numbers; other IDs preserve source labels. Compound findings map to one lead action; dependencies are noted without counting the raw finding twice.

| Source | Raw finding ID | Raw severity | Consolidated action |
| --- | --- | --- | --- |
| zoom_out_report.md | 5-egm-zoom-out-1 | Nit | A01 |
| comprehension_report.md | 6-egm-comprehension-1 (ordinal 1) | Major | A01 |
| comprehension_report.md | 6-egm-comprehension-2 (ordinal 2) | Major | A02 |
| comprehension_report.md | 6-egm-comprehension-3 (ordinal 3) | Nit | A07 |
| critic_report.md | 7-egm-design-1 | Major | A03 |
| critic_report.md | 7-egm-design-2 | Major | A04 |
| critic_report.md | 7-egm-design-3 | Nit | A01 |
| critic_report.md | 7-egm-structural-1 | Nit | A01 |
| critic_report.md | 7-egm-structural-2 | Major | A01 |
| critic_report.md | 7-egm-style-1 | Major | A01 |
| critic_report.md | 7-egm-style-2 | Nit | A01 |
| critic_report.md | 7-egm-style-3 | Nit | A09 |
| critic_report.md | 7-egm-style-4 | Nit | A10 |
| intermediate_zoom_out_report.md | 8-egm-zoom-out-1 | Nit | A01 |
| intermediate_zoom_out_report.md | 8-egm-zoom-out-2 | Major | A02 |
| intermediate_zoom_out_report.md | 8-egm-zoom-out-3 | Major | A03 |
| implementation_readiness_report.md | 9-egm-implementation-readiness-1 | Major | A05 (root-policy dependency A02) |
| implementation_readiness_report.md | 9-egm-implementation-readiness-2 | Major | A06 |
| implementation_readiness_report.md | 9-egm-implementation-readiness-3 | Major | A03 (subprocess-interface dependency A07) |
| implementation_readiness_report.md | 9-egm-implementation-readiness-4 | Major | A07 |
| implementation_readiness_report.md | 9-egm-codebase-details-1 | Major | A05 (publication dependency A06) |
| implementation_readiness_report.md | 9-egm-codebase-details-2 | Major | A08 (queue-policy dependency A03) |
| implementation_readiness_report.md | 9-egm-style-1 | Nit | A12 |
| implementation_readiness_report.md | 9-egm-style-2 | Nit | A11 |

**Accounting check:** 1 + 3 + 9 + 3 + 8 = **24 raw findings**, each mapped once to a lead action; **12 consolidated actions**. Raw severities: 14 Major, 10 Nit, 0 Blocker. The Stage 5 inventive-catalyst no-finding result is preserved in reviewer status and adds no artificial finding. No raw finding is omitted. Related wording and mechanism actions have explicit distinct scopes.

## Handoff Boundary

Resolve documentation issues and obtain decisions for unresolved contracts before declaring implementation readiness. Investigations and probes still require their own authorization; this report authorizes neither production code nor changes to installed extensions. Only this synthesis report was written.
