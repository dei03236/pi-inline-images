# egm-implementation-readiness

- **9-egm-implementation-readiness-1 — Major**  
  **Evidence:** `docs/designs/pi-inline-images.md:267–275, 299, 321`. The result contract lists information but not exact field names, discriminated saved/live-only variants, validation rules or fallback lookup/lifetime. Root-path reuse by unrelated data also lacks a defined identity check. These determine serialization and replay behaviour, not merely coding style.  
  **Proposed action:** Specify the versioned TypeScript contract and runtime validation, originating-root validation algorithm, and process-local fallback key/ownership/lifetime before implementation readiness is declared.

- **9-egm-implementation-readiness-2 — Major**  
  **Evidence:** `docs/designs/pi-inline-images.md:277–281`. “No-overwrite publication strategy” leaves the cross-platform filesystem algorithm undecided. Likewise, rechecking `.gitignore` before writing does not specify how concurrent modification between check and write is prevented or detected without destructive overwrite.  
  **Proposed action:** Select exact publication and ignore-update procedures for Windows/macOS, including collision handling, unsupported-filesystem behaviour, concurrency guarantees and corresponding race-test assertions.

- **9-egm-implementation-readiness-3 — Major**  
  **Evidence:** `docs/designs/pi-inline-images.md:285–297`. Scheduling is “bounded” without a pending-job limit or overflow policy; subprocess output is bounded without a numerical limit or exceedance response. Cache eviction order and oversized single-entry handling are also unspecified. These affect observable behaviour under load.  
  **Proposed action:** Define queue capacity, prioritization/rejection policy, stdout/stderr limits and termination behaviour, plus deterministic cache admission/eviction rules.

- **9-egm-implementation-readiness-4 — Major**  
  **Evidence:** `docs/designs/pi-inline-images.md:255–257, 285–287`. Integration discovery is appropriately gated, but the actionable output remains unspecified: verified worker import/API signature, worker message protocol, lifecycle cancellation hooks and Windows conversion invocation.  
  **Proposed action:** After separately authorized verification, incorporate these concrete interfaces and evidence into the plan; retain stop-and-return behaviour if prerequisites fail. Verification gates are not implementation authorization.

**Completeness:** Required persona, standard, complete concepts brief and target lines 249–321 examined, with supporting design context. Review complete; plan does not yet meet the standard’s zero-design-decision bar. No edits or runtime verification performed.

# egm-codebase-details

- **9-egm-codebase-details-1 — Major**  
  **Evidence:** `docs/designs/pi-inline-images.md:265–267, 275–277, 321`. The result contract lists conceptual fields but not exact property names, discriminated saved/live-only variants, or validation rules. Publication requires a “no-overwrite publication strategy” without selecting its implementation. Line 321 explicitly acknowledges these unresolved details. These are legitimate prerequisites, not authorization defects, but they prevent this section from satisfying the standard’s zero-decision rule.  
  **Proposed action:** After the prerequisite investigation, specify the exact TypeScript/runtime contract and publication algorithm, including Windows/macOS collision and cleanup behavior, before declaring implementation readiness.

- **9-egm-codebase-details-2 — Major**  
  **Evidence:** `docs/designs/pi-inline-images.md:259–260, 285, 303`. The plan requires type-check/test scripts, TypeScript test files and controlled worker/process substitutes, but does not choose the development toolchain, test runner, TypeScript execution mechanism or worker-loading arrangement. “Bounded scheduling” also leaves queue capacity and excess-request behavior unspecified despite requiring tests for it. A fresh implementer must make architectural and tooling decisions.  
  **Proposed action:** Select the development dependencies and commands, define how the `.mjs` worker is located and loaded during tests/runtime, and specify queue capacity plus cancellation/overflow semantics. Enumerate any additional configuration or shared helper files in the write allowlist.

**Completeness:** Read the supplied persona, implementation-readiness standard, entire concepts brief and target lines 249–321; inspected surrounding architecture and workspace contents. The workspace contains documentation only, consistent with line 321; proposed production/test files were not treated as missing-current-code defects. Source/runtime integration and installed-library reuse remain unverified in this review. Explicit verification gates were not interpreted as implementation authorization.

# egm-style

- **9-egm-style-1 — Nit**  
  **Evidence:** `docs/designs/pi-inline-images.md:295`: transient allocations “must be released promptly.”  
  **Rationale:** “Promptly” supplies no observable completion condition, weakening an otherwise measurable cache requirement.  
  **Proposed action:** Replace it with a lifecycle condition, such as releasing owned transient references when processing completes, fails, or is cancelled.

- **9-egm-style-2 — Nit**  
  **Evidence:** `docs/designs/pi-inline-images.md:306`: “Use synthetic fixtures generated by the tests…” followed by “No real generators…are needed.”  
  **Rationale:** “Real generators” is undefined and can appear to contradict test-generated fixtures. The context brief excludes image generation from feature scope, but this sentence does not distinguish image-generation services from local fixture generation.  
  **Proposed action:** Replace “real generators” with “external image-generation services,” if that is the intended exclusion.

**Completeness:** Read the supplied style standard, the complete concepts brief, and design lines 249–321. Review complete for the requested scope. Explicit verification gates were treated as requirements, not implementation authorization.