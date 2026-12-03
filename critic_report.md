# egm-design

**7-egm-design-1 — Major — Unbounded pending and restored-image work**  
Evidence: `docs/designs/pi-inline-images.md:59` limits active processing to one job and retained previews to 32 MiB; `:95,109–111` reuse a loader for restored results. Neither specifies lazy/visible-only restoration, a bounded pending queue, or whether queued jobs retain source bytes. Opening a long image history or issuing parallel calls can therefore accumulate memory and work despite the active-job limit.  
**Proposed action:** Define admission/backpressure, maximum pending jobs and retained input bytes, visibility-driven restoration, and cancellation of obsolete resize/session requests. Cache eviction must not immediately enqueue every evicted transcript image again.

**7-egm-design-2 — Major — Native rendering may bypass the processing boundary**  
Evidence: `docs/designs/pi-inline-images.md:59` requires decoding in a terminable worker, never on the UI thread; `:133–139` proposes Pi’s native `Image` constructor taking image bytes and notes that `resizeImage()` may return unchanged originals. The architecture does not establish whether native rendering subsequently decodes or converts those bytes synchronously, bypassing the worker deadline and isolation.  
**Proposed action:** Extend the source-verification gate to trace the entire native rendering path, including resize and cache misses. Specify which bounded artifact crosses from worker to component and demonstrate that renderer construction/redraw cannot perform unbounded decoding or conversion. If Pi’s public interfaces cannot meet this invariant, seek an explicit architecture decision.

**7-egm-design-3 — Nit — Contradictory resource-limit status**  
Evidence: `docs/designs/pi-inline-images.md:58–59` selects source-byte, pixel, preview-height, concurrency and cache limits, while `:143` says those concrete limits remain to be chosen.  
**Proposed action:** Consolidate the selected profile into one authoritative section and distinguish settled values from genuinely unresolved mechanisms.

**Completeness:** Read the supplied persona, feature-spec standard, complete concepts brief, and target lines 1–248. Single-pass document review complete; no runtime/source verification performed. Verification gates are not implementation authorization.

# egm-structural

- **7-egm-structural-1 — Nit**  
  **Evidence:** `docs/designs/pi-inline-images.md:49–59`, “Open Questions,” contains selected decisions alongside genuinely unresolved items.  
  **Finding:** The heading misclassifies approved direction as open work, making decision status difficult to scan.  
  **Proposed action:** Separate “Selected Decisions” from “Open Questions,” retaining unresolved verification requirements and the explicit implementation-authorization boundary.

- **7-egm-structural-2 — Major**  
  **Evidence:** `docs/designs/pi-inline-images.md:55–56` specifies byte, pixel, preview, concurrency and cache bounds; line 55 also says display/cache/concurrency limits require specification, and line 141 says all these limits remain to be chosen.  
  **Finding:** Duplicated requirements have conflicting status. A fresh reader cannot reliably distinguish selected limits from outstanding design work, undermining the standard’s requirement that the proposed architecture and constraints be understandable.  
  **Proposed action:** Consolidate selected bounds into one authoritative subsection or table and cross-reference it. Identify only genuinely unresolved limits or enforcement mechanisms as pending.

**Completeness:** Read the supplied structural persona, full feature-spec standard, full concepts brief, and target lines 1–248. Heading nesting, fenced blocks, lists and the explicit Markdown link in that scope are structurally sound. The standard does not prescribe exact heading names. Sections beyond line 248 were not audited; their presence or adequacy is not assessed. Verification gates were not treated as implementation authorization.

# egm-style

- **7-egm-style-1 — Major — Design lines 55–56, 141.** Line 141 says concrete resource limits “remain to be chosen,” although lines 55–56 specify source bytes, pixels, preview dimensions, concurrency and cache size. Line 55 also calls display/cache/concurrency limits unspecified immediately before specifying them. **Proposed action: CALIBRATE** these statements to distinguish selected numerical limits from unresolved enforcement details.

- **7-egm-style-2 — Nit — “Open Questions,” lines 49–60.** This section mixes selected decisions with unresolved questions, making readers infer which requirements are authoritative. **Proposed action:** rename it “Selected Decisions and Remaining Questions,” or separate those categories while preserving explicit verification and authorization gates.

- **7-egm-style-3 — Nit — Decoder investigation, line 137.** “The selected first-frame-only … contract” reads as current scope, but the same paragraph subsequently says PNG/JPEG-only input supersedes that requirement. This chronological narration temporarily presents an obsolete requirement as active. **Proposed action:** say “the earlier five-format/first-frame proposal,” then state the current decoding requirements directly.

- **7-egm-style-4 — Nit — Alternatives introduction, line 155.** “No upstream maintainer rejection is asserted” addresses no maintainer decision discussed in the alternatives and adds a defensive disclaimer without an operator choice. **Proposed action: DROP** that sentence; retain the distinction between author-rejected and merely unselected alternatives.

**Completeness:** Read the supplied persona, the entire concepts brief, and design lines 1–248. Review complete for that scope; no edits, history or memory access. Verification gates were not treated as implementation authorization.