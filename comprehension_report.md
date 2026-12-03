## What this proposes

Create a separate Pi extension whose agent-callable `show_image` tool accepts a completed local PNG/JPEG and optional caption, displaying it inside the tool result rather than inside an arbitrary assistant paragraph. Save original bytes in the session’s starting folder under `__images__`, retain byte-free references in saved results, and restore pictures without rerunning tools, generating images, or adding display image bytes to model input. Use shared live/replay rendering, bounded validation and worker processing, best-effort Git exclusion, and placeholders or explicitly nonpersistent live display when necessary. Reuse Pi’s native iTerm2 rendering and adapt PowerShell/Sixel rendering for Windows under Pi’s layout ownership; regular-mode support requires actual tests on both terminals, while fullscreen may remain experimental. The detailed sequence covers integration verification, packaging, validation, storage, Git handling, processing, rendering, tests, documentation and release gates, but does not authorize implementation.

## How the existing system works, per this document

Pi owns tool-result ordering, conversation layout and scrolling, and exposes candidate image components and asynchronous redraw hooks. The installed `pi-imgcat` has displayed one locally generated PNG through its Windows Sixel path, but that observation does not establish this extension’s scrolling, resizing, restoration or iTerm2 behavior. Pi’s public resize helper decodes before checking decoded dimensions and may return unchanged input, so it alone cannot establish pre-decode limits or still-image enforcement. Tool-result metadata replay and exclusion from provider requests remain prerequisites to verify; no production implementation exists, and the installed extension must remain unchanged.

## Findings

1. **Severity: Major**  
   **Affected scope:** Open Questions; Rendering and support claims; Saved data and model separation; Detailed Implementation §§3, 6–7.  
   **Discrepancy:** The feature-level text repeatedly describes decisions as unresolved that the detailed plan subsequently specifies: preview/cache/concurrency limits, metadata fields and APNG rejection. For example, “Concrete source-byte, pixel, display-height, concurrency and cache limits remain to be chosen” conflicts with explicit limits elsewhere. The reader cannot reliably distinguish outstanding decisions from stale drafting notes. Reconcile these passages or explicitly identify which later decisions supersede them.

2. **Severity: Major**  
   **Affected scope:** Project and session association; Detailed Implementation §§4, 8, 10.  
   **Discrepancy:** The architecture explicitly recognizes that an existing original path might now contain unrelated data and says an identity-validation rule must be resolved. The detailed plan specifies path containment and generated filenames, but does not explain how project identity is established; nevertheless, release testing includes “saved-root mismatch.” A fresh implementer cannot determine what constitutes a mismatch, how to detect it, or what evidence is sufficient to accept a root. This is an acknowledged unresolved prerequisite, not a defined restoration contract.

3. **Severity: Nit**  
   **Affected scope:** Detailed Implementation §7, “Honour Pi’s image visibility controls.”  
   **Discrepancy:** These Pi-specific controls are neither described nor linked anywhere in the document. Their effect on loading, displayed placeholders and image visibility is consequently unclear. Identify the relevant control/API and expected behavior, or explicitly include its discovery in the integration-verification step.

**Completeness:** Read both supplied files in full, including FeatureRange 1–248 and DetailedRange 249–321. No additional standards or baseline context were supplied or consulted. All sections were paraphrasable; no comprehension Blocker found. No edits, history or memory access.