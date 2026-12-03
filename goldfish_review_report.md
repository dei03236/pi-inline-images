# Goldfish Annotated Review Report

**Target:** `docs/designs/pi-inline-images.md` (full file, lines 1–321).
**Source:** `consolidated_review_report.md`; its traceability matrix preserves all 24 raw findings.
**Status:** Proposed changes only. The target is unchanged. No implementation, installation, probe or test is authorized by this report.

## Assessment

The wording findings warrant repairs. The remaining Major findings identify real readiness deliverables, but the document already gates implementation on resolving them (lines 144–151, 251–257, 321). They do not justify inventing verified APIs or silently selecting new architecture. The proposed repair separates an author-approved direction from an implementation-ready plan. Exact unresolved contracts remain open until investigated and approved.

All 12 consolidated items below are PROPOSE FIX. For A02–A08, approval of the text below approves explicit prerequisite deliverables, not their eventual technical answers. Those answers require a later decision. No severity is changed; disagreements remain in the source report.

## Prioritized Findings & AI Suggestions

### A01 — Reconcile authoritative decisions — Severity: Major
* **Reviewer lenses:** Zoom-out, comprehension, design, structural, style.
* **Affected scope:** Lines 49–59, 115, 137–141; Detailed Implementation §§3, 6–7.
* **Discrepancy / rationale:** Selected limits, APNG handling and conceptual fields are still described as unchosen elsewhere. Readers cannot reliably distinguish settled policy from outstanding implementation detail.
* **AI Suggestion:** PROPOSE FIX.
* **Justification:** Internal inconsistency is directly visible; no source investigation is needed to repair it.
* **Proposed edits:** Rename `## Open Questions` to `## Selected Decisions and Remaining Gates`. In the input-limit bullet replace its final sentence with: `Terminal previews are scaled down without changing saved original bytes. The processing profile below and Detailed Implementation §§3, 6–7 define the selected limits; exact saved-reference fields, scheduling and publication procedures remain prerequisite deliverables.` In the format bullet replace its final two sentences with: `Reject APNG to keep v1 still-image-only, as specified in Detailed Implementation §3. Bounded header validation and malformed-image handling still require verification.` At line 115 replace `Exact field names remain to be designed.` with `The conceptual fields are selected; exact field names, discriminants and runtime validation remain prerequisite deliverables.` At line 141 replace `Concrete source-byte, pixel, display-height, concurrency and cache limits remain to be chosen.` with `Apply the selected limits in Selected Decisions and Remaining Gates and Detailed Implementation §§3, 6–7; concrete scheduling and cache-admission procedures remain prerequisite deliverables.`

### A02 — Originating-project identity acceptance — Severity: Major
* **Reviewer lenses:** Comprehension, intermediate zoom-out, readiness.
* **Affected scope:** Lines 105–109; Detailed Implementation §§1, 4, 10.
* **Discrepancy / rationale:** Existing-path containment does not establish that the root is the original project; the saved-root-mismatch test has no defined oracle.
* **AI Suggestion:** PROPOSE FIX.
* **Justification:** This is a genuine policy decision, not a reason to silently add a marker, registry or relocation mechanism.
* **Proposed edit:** Append to Detailed Implementation §1: `Before feature implementation, present an originating-root acceptance policy for author approval. State what identity evidence is stored and checked, what replacement of a directory at the original path can and cannot be detected, and the precise saved-root-mismatch test oracle. Path existence and containment alone must not be described as proof of project identity. Unacceptable roots produce placeholders. Do not introduce project markers, registries, discovery or relocation without explicit approval.`

### A03 — Scheduling and retained-data policies — Severity: Major
* **Reviewer lenses:** Design, intermediate zoom-out, readiness, codebase details.
* **Affected scope:** Detailed Implementation §§1, 6–8.
* **Discrepancy / rationale:** One active job and a cache cap do not define pending capacity, overflow, replay eligibility or eviction/reload behavior. The existing bounded-scheduling requirement is present but incomplete.
* **AI Suggestion:** PROPOSE FIX.
* **Proposed edit:** Append to §1: `Before feature implementation, specify restoration eligibility using verified Pi facilities, pending-request capacity, retained-input byte accounting, admission and overflow behavior, prioritization, stale-request cancellation, and cache admission/eviction. Define oversized-entry handling and how an evicted visible result avoids immediate reload churn. Include completion, failure and cancellation assertions and lifecycle release conditions. Do not claim viewport-driven loading unless a supported facility is verified. Obtain approval of this resource policy.`

### A04 — Complete native-rendering processing boundary — Severity: Major
* **Reviewer lenses:** Design and intermediate zoom-out.
* **Affected scope:** Lines 127–141; Detailed Implementation §§1, 6–7.
* **Discrepancy / rationale:** Worker preparation does not prove that native component construction, resize or cache misses avoid synchronous processing on Pi's UI thread.
* **AI Suggestion:** PROPOSE FIX.
* **Proposed edit:** Append to §1: `Trace native Image construction, render, resize and cache-miss behavior as well as worker preparation. Record the exact prepared artifact crossing into the UI component and identify any decoding or conversion that still occurs on Pi's main thread. Source evidence and separately authorized responsiveness/deadline probes must support the claimed processing boundary. If the public pipeline cannot meet the off-UI-thread requirement, stop for an author decision; do not silently weaken it or build an independent renderer.`

### A05 — Saved/live-only contracts — Severity: Major
* **Reviewer lenses:** Readiness and codebase details.
* **Affected scope:** Detailed Implementation §§1, 3–4, 8.
* **Discrepancy / rationale:** Conceptual fields do not define an implementable schema, validation rules or live-only ownership and expiration.
* **AI Suggestion:** PROPOSE FIX.
* **Proposed edit:** Append to §1: `Before feature implementation, approve a byte-free version-1 contract with exact namespace/property names, saved and live-only discriminants, required and optional fields, runtime validation and unknown-version behavior. Specify the process-local fallback key, ownership, lookup, expiration and eviction rules, including reload and session replacement. Tie root acceptance to the approved identity policy. Lost live-only state must yield an explicitly nonrestorable placeholder.`

### A06 — Publication and ignore-update procedures — Severity: Major
* **Reviewer lenses:** Readiness and codebase details.
* **Affected scope:** Detailed Implementation §§1, 4–5, 8.
* **Discrepancy / rationale:** No-overwrite publication is an intended guarantee, not an algorithm. A pre-write check alone cannot eliminate a concurrent ignore-file change.
* **AI Suggestion:** PROPOSE FIX.
* **Proposed edit:** Append to §1: `Select and approve concrete complete-file/no-overwrite publication and non-destructive ignore-update procedures for Windows and macOS. Document atomicity assumptions, collision handling, temporary-file ownership/cleanup, concurrent-writer behavior and unsupported-filesystem responses. Include a writer that changes .gitignore between the check and write in the race tests. Do not claim a recheck alone protects against that race. If the required guarantee cannot be established, leave the ignore file unchanged and warn; image saving/display may continue.`

### A07 — Verified integration and process interfaces — Severity: Major
* **Reviewer lenses:** Readiness and comprehension.
* **Affected scope:** Detailed Implementation §§1, 6–8.
* **Discrepancy / rationale:** Worker imports/protocol, process invocation, lifecycle hooks and image-visibility behavior are not yet concrete; output bounds lack numerical values.
* **AI Suggestion:** PROPOSE FIX.
* **Proposed edit:** Append to §1: `Record verified import paths/signatures, worker message protocol, cancellation and ownership rules, safe Windows converter invocation, numerical stdout/stderr byte limits and exceedance termination behavior. Identify Pi's supported image-visibility setting/API and specify its effects on preparation, replay, placeholders and pixels. Record lifecycle-safe invalidation and cleanup across reload/session replacement. Unsupported hooks require an author decision. These are investigation outputs, not capabilities assumed by this plan.` Replace `Honour Pi's image visibility controls.` in §7 with `Apply the image-visibility behavior established and approved by the prerequisite investigation; do not assume an unverified setting or API.`

### A08 — Development and worker-loading toolchain — Severity: Major
* **Reviewer lens:** Codebase details.
* **Affected scope:** Detailed Implementation §§1–2, 6, 8; file allowlist.
* **Discrepancy / rationale:** Planned tests and worker code lack a selected execution/loading arrangement and concrete commands.
* **AI Suggestion:** PROPOSE FIX.
* **Proposed edit:** Append to §1: `Select and approve the development-only TypeScript checking and test tools, exact commands, worker location/resolution in development and installed use, and test substitutions. Enumerate any additional configuration/helper files in this plan's write allowlist before implementation. Record tested versions during authorized validation; do not invent version pins. Preserve the no-new-production-decoder decision.`

### A09 — Historical decoder proposal — Severity: Nit
* **Reviewer lens:** Style.
* **Affected scope:** Line 137.
* **Discrepancy / rationale:** Superseded first-frame language briefly reads as current scope.
* **AI Suggestion:** PROPOSE FIX.
* **Proposed edit:** Replace `the selected first-frame-only and bounded-decoding contract` with `the earlier five-format/first-frame proposal or the remaining bounded-decoding requirement`.

### A10 — Irrelevant maintainer disclaimer — Severity: Nit
* **Reviewer lens:** Style.
* **Affected scope:** Line 155.
* **Discrepancy / rationale:** The disclaimer answers no claim in the alternatives discussion.
* **AI Suggestion:** PROPOSE FIX.
* **Proposed edit:** Delete `No upstream maintainer rejection is asserted.` Preserve the distinction between author-rejected and merely unselected alternatives.

### A11 — Fixture-generation wording — Severity: Nit
* **Reviewer lens:** Style.
* **Affected scope:** Detailed Implementation §8, line 305.
* **Discrepancy / rationale:** `No real generators` could exclude the locally generated synthetic fixtures required in the preceding sentence.
* **AI Suggestion:** PROPOSE FIX.
* **Proposed edit:** Replace `No real generators, network requests or provider credentials are needed for these tests.` with `No external image-generation services, network requests or provider credentials are needed for these tests.`

### A12 — Observable transient release — Severity: Nit
* **Reviewer lens:** Style.
* **Affected scope:** Detailed Implementation §7, line 293.
* **Discrepancy / rationale:** `Released promptly` supplies no lifecycle condition.
* **AI Suggestion:** PROPOSE FIX.
* **Proposed edit:** Replace `must be released promptly` with `must have their owned references released when processing completes, fails or is cancelled`. This describes ownership release, not a guarantee of immediate garbage collection or native-memory reclamation.

## Application boundary and risks

Apply approved wording edits only, preserving CRLF and all existing scope, license and implementation-authorization gates. Group the A02–A08 prerequisites under a clearly labeled subsection after the existing §1 text rather than scattering new policy across runtime code sections. Add this explicit readiness statement: `This document records an approved feature direction and a gated implementation outline. It is not implementation-ready until the prerequisite contracts, policies, interfaces and toolchain above are resolved, recorded and approved. Approval of this outline does not authorize investigation probes or feature implementation.`

These edits resolve misleading wording and make the required handoff explicit. They do not complete A02–A08 technically. Keep those actions open pending their evidence and author-approved answers; do not report all Major findings as closed merely because this text is applied. The risk is more prerequisite detail and a longer §1; grouping the deliverables avoids repeating policies in several sections.

## Approval options

- `auto accept`: apply the proposed documentation edits only; leave A02–A08 technical decisions open.
- Comment on this report to approve/reject specific proposals.
- `interactive breakdown`: review proposals one at a time.
- `no changes`: retain the design as written and conclude resolution without edits.

## Resolution outcome — approved interactive decisions

All A01–A12 documentation edits were accepted and applied to `docs/designs/pi-inline-images.md`. The proposals above are the original review record; these approved revisions supersede them where different:

- **A02:** Use the original saved folder and exact generated filename, with containment and image validation. Missing/invalid/unsafe files yield placeholders. No project identity markers or registry. Replacement of a folder at the same path cannot be detected. The stronger identity promise and test wording were narrowed accordingly; no identity-policy selection remains open.
- **A03:** Queue references rather than bytes, process one image at a time, use least-recently-used preview eviction within the retained budget, and reload only on component demand. Cancel obsolete work; oversized previews yield limit placeholders. The pending cap, overflow details and exact Pi loading trigger remain investigation outputs; visible-only loading is not promised.
- **A06:** Verify complete/no-overwrite image publication. Ignore updates are best-effort, byte-preserving append/create where safe, with warnings/manual-rule guidance on failure. No complex locking or guarantee against arbitrary concurrent editor replacement.

A01 and A09–A12 wording repairs are applied. A02's policy is settled, with implementation/testing still outstanding. A03–A08 retain technical prerequisite work; applying documentation does not close those technical findings. Source/runtime verification and feature implementation remain unauthorized. No re-audit was run. The updated semantic split is FeatureRange 1–248, DetailedRange 249–332. Line-ending verification found 332 LF characters, all paired with CR (CRLF). Earlier reports describe the pre-edit design and are retained as historical review artifacts.
