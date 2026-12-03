# Brainstorm Review — Raw Reports and Status

Author: tklu  
Date: 2026-12-02

## Reviewer Status

| Reviewer | Status | Delivery |
| --- | --- | --- |
| egm-design | completed | Initial output truncated; compact retry received |
| egm-codebase-details | completed | Initial output truncated; compact retry received |
| egm-zoom-out | completed | Initial output truncated; compact retry received |
| egm-comprehension | completed | Initial output truncated; compact retry received |
| egm-implementation-readiness | completed | Initial output truncated; compact retry received |
| egm-structural | completed | Initial output truncated; compact retry received |
| egm-inventive-catalyst | completed | Initial output truncated; compact retry received |

All fourteen calls used actual isolated reviewer sessions in two parallel batches. The initial seven tool responses were reduced to excerpts by context-mode, pointing to an unavailable ctx_search tool. Each reviewer was dispatched once more with a compact-report limit; all seven replacement reports were delivered. The full initial reports could not be recovered: preservation of ALL original raw findings is therefore incomplete. Below are the complete delivered replacement reports, without deduplication, followed by the available initial excerpts. Completion means report received, not verified terminal feasibility. No failed reviewer is counted as a clean result. No memory/history retrieval or implementation/installations occurred.

## Raw compact replacement reports

### egm-design

1. **Major — Integration / token economics.** “Display-only” needs an explicit insertion contract: where images originate, who triggers display, and whether insertion during streaming means immediately or after turn completion. `extensions.md:1626–1649` says custom messages enter LLM context and delivery may queue. **Mitigation:** use a supported transcript renderer with UI-only data; avoid accidental model turns or image-token costs. Define ordering and cancellation before implementation.

2. **Major — Native renderer / terminal compatibility.** `tui.md:18–40` prohibits a second terminal renderer and provides `Image`, but does not establish Windows Terminal/iTerm2 protocol parity or scrollback correctness. **Mitigation:** reuse native `Image`; require a feasibility test on both named terminals before committing to scope. Unsupported graphics must produce bounded text feedback, not raw escape output.

3. **Major — Redraw / positioning.** `tui.md:22–30,64` requires width-bounded rendering, cache invalidation and render requests; regular-mode scrollback belongs to the terminal. **Mitigation:** test an image between text entries through streaming, repeated redraw, narrow/wide resize and scrolling away/back. Acceptance: no duplicate, displaced or stale images, overwritten text, or cursor corruption. Decide whether fullscreen mode is supported.

4. **Major — Memory / responsiveness.** Input bytes, decoded pixels and retained image count are unbounded; compressed size alone cannot bound decoded memory. **Mitigation:** cap bytes, dimensions/pixels, rendered height, concurrent loads and cache residency; support cancellation and release on session changes. No decoding or fetching in render callbacks. Files/URLs remain undecided: specify ingress before estimating network costs or security controls.

**Evidence:** inspected brainstorm skill and relevant installed `extensions.md`/`tui.md` sections. No inaccessible requested inputs; runtime behavior remains unverified.

### egm-codebase-details

Evidence: inspected installed `egm-brainstorm/SKILL.md` and relevant Pi 1.7.0 `docs/extensions.md` and `docs/tui.md`. No inaccessible requested inputs; native renderer implementation and terminal behavior remain unverified.

- **Blocker — Integration feasibility.** Lifecycle hooks observe messages; they do not establish an arbitrary assistant-renderer override. `registerMessageRenderer` handles custom messages, which enter LLM context—not purely display-only output. Require a minimal proof using the documented TUI-only `registerEntryRenderer`/`appendEntry` route, verifying exact insertion position, ordering, and no model-context change. Confirm whether an appended entry can meet the intended position requirement.

- **Major — Native renderer/protocol checks.** `tui.md` exposes `Image` and explicitly forbids creating a second terminal renderer. Reuse it, but first verify its supported image formats and terminal protocols against actual Windows Terminal and iTerm2 versions. Assumed model capability says nothing about terminal capability. Require readable fallback and a diagnostic reason when inline rendering is unavailable.

- **Major — Redraw/scroll correctness.** Pi requires width-bounded output, cache invalidation, and `requestRender()` after state changes. Regular mode delegates scrollback to the terminal; fullscreen uses Pi scrolling. Minimum acceptance checks: text before/after image, streaming redraws, repeated redraw without duplicates, scroll off/on screen, narrow/wide resize, and images taller than the viewport, on both target terminals.

- **Major — Bounds and triage.** Require byte, pixel, rendered-height and retained-memory limits before display. Record content-free stage/reason diagnostics for detection, decoding, protocol selection and rendering; never log image payloads. Test malformed/oversized images and unsupported capability fallback. Keep file/URL acquisition explicitly undecided rather than introducing either implicitly.

### egm-zoom-out

- **Major — Contrarian / YAGNI & Code Minimization:** The image source remains undefined. “Model images” might mean native image blocks or image links embedded in text; these require different hooks. **Alternative:** choose one existing structured image payload for v1. Leave files, URLs, Markdown discovery, generation and provider setup out.

- **Major — Contrarian / YAGNI & Code Minimization:** A second terminal graphics engine would duplicate Pi’s UI layer. `docs/tui.md:36–44` lists native `Image` and explicitly recommends existing components. **Alternative:** first test native image rendering in Windows Terminal and iTerm2. Do not promise scrolling/resize fidelity merely because an image initially appears.

- **Major — Contrarian / YAGNI & Code Minimization:** Appending a separate image after tool completion can change placement: `docs/extensions.md:793–796` distinguishes completion order from final transcript source order. **Alternative:** prefer rendering the original image-bearing entry; verify the available hook before introducing duplicated entries. `registerMessageRenderer` applies to custom messages, not arbitrary existing messages.

- **Major — Contrarian / YAGNI & Code Minimization:** Custom chat messages unnecessarily affect model context. `extensions.md:1629,1685,1845–1847` provides TUI-only custom entries as a reuse option. These persist, however; restoration being excluded does not make them ephemeral.

- **Nit — Contrarian / YAGNI & Code Minimization:** Minimum checks should cover bounded image size, unsupported/error fallback, redraw, narrow/wide resize, scrolling away/back, and regular/fullscreen behavior on both terminals—not a new compatibility framework.

**Evidence/limits:** Inspected brainstorm instructions and relevant extension/TUI sections. Workspace listing was permission-denied; local reuse search remains incomplete. Native protocol support and original-entry hook suitability are unverified.

### egm-comprehension

Evidence: inspected `egm-brainstorm/SKILL.md` and relevant sections of Pi 1.7.0 `docs/extensions.md` and `docs/tui.md`. Inputs accessible; terminal behavior not tested.

1. **Severity: Major**
   **Dimension: UX & Developer Ergonomics**
   **Usability Friction:** “Current conversation position” does not define ordering when images arrive during streaming. Message hooks observe updates; custom-message renderers do not establish replacement of native assistant rendering.
   **Ergonomic Requirement:** Specify supported image-bearing message content, insertion timing, text/image ordering, and duplicate prevention. Confirm a supported inline integration point before promising exact placement. Keep display-only output out of model context.

2. **Severity: Major**
   **Dimension: UX & Developer Ergonomics**
   **Usability Friction:** Direct terminal drawing could leave detached images, overwrite text, or disrupt scrolling.
   **Ergonomic Requirement:** Use Pi’s native `Image` component and renderer lifecycle; no second terminal renderer (`tui.md`, lines 18–44). Define behavior on redraw, resize, and scrolling without stealing focus or changing scroll position.

3. **Severity: Major**
   **Dimension: UX & Developer Ergonomics**
   **Usability Friction:** Naming Windows Terminal and iTerm2 does not establish supported rendering capabilities or usable image sizes.
   **Ergonomic Requirement:** Define minimum terminal checks, aspect-preserving width/height bounds, and payload limits. Unsupported or malformed images need a compact, actionable placeholder—not escape-code debris. Minimum acceptance checks: each terminal, narrow/wide resize, image taller than viewport, mixed text/images, repeated redraw, scroll away/back, cancellation, and corrupt content.

Files/URLs remain undecided; do not silently make either a prerequisite. Generation, provider setup, Apple Terminal, and restoration remain excluded.

### egm-implementation-readiness

Feasibility remains conditional, not disproved.

- **Blocker — Image delivery contract.** An assumed-capable model does not establish which runtime event supplies image bytes, MIME type and identity. Define one supported live payload/hook and its transcript ordering, completion and deduplication rules. Otherwise the extension may have nothing renderable without adding generation/provider work excluded from v1.

- **Major — Native renderer feasibility.** `tui.md` documents `Image`, transcript extension renderers and a prohibition on a second terminal renderer. It does not establish Windows Terminal/iTerm2 image-protocol support or scrollback correctness. Require a minimal native-`Image` probe on both terminals before committing to extension-only delivery; avoid raw terminal writes as a fallback.

- **Major — Placement and context compatibility.** `extensions.md:1629,1685,1845–1847` distinguishes context-bearing custom messages from persisted, TUI-only custom entries. Choose the transcript integration explicitly. Do not use `sendMessage()` for display-only content; it changes model context. Define whether “current position” permits an appended entry rather than insertion inside an assistant message. Restoration being excluded does not make `appendEntry()` ephemeral.

- **Major — Redraw and bounds gate.** `tui.md` requires width-safe output, invalidation and render requests; regular-mode scrollback belongs to the terminal. Minimum checks: text/image/text ordering, streaming redraw, scrolling away/back, narrow/wide resize, tall images, multiple images and unsupported-terminal fallback. Specify byte/pixel/display-height limits and malformed-image behavior.

- **Nit — Rollback.** Keep session additions optional and namespaced; disabling the extension must leave text usable without schema migration.

Evidence: brainstorm skill and relevant installed extension/TUI sections read. No inaccessible requested files. Native implementation and terminal behavior were not verified.

### egm-structural

Evidence: inspected `egm-brainstorm/SKILL.md` (lines 1–180), relevant `extensions.md` hooks/renderers, and `tui.md` (1–200). No inaccessible requested files. Native image implementation and terminal behavior were not verified.

1. **Major — Long-Term Tech Debt & Maintainability**
**Risk:** Observing assistant updates does not establish a supported way to render inside an existing assistant message. `registerMessageRenderer` targets custom messages, which participate in model context (`extensions.md:1805–1807`). Adding duplicates could change conversation semantics.
**Requirement:** Establish a supported, display-only transcript integration and exact ordering contract before design approval; avoid replacing message content merely to display it.

2. **Major — Long-Term Tech Debt & Maintainability**
**Risk:** A separate image-output path would couple terminal cursor movement, text layout, scrolling and cleanup. `tui.md:18` explicitly forbids a second terminal renderer.
**Requirement:** Use Pi’s native `Image` component and renderer ownership. Isolate payload interpretation from presentation; no direct terminal writes or private-layout patches.

3. **Major — Long-Term Tech Debt & Maintainability**
**Risk:** Streaming updates, redraw and resize can duplicate images or leave stale geometry. Native `Image` availability does not prove Windows Terminal/iTerm2 scrollback correctness.
**Requirement:** Define stable image identity, bounded caching, width-sensitive invalidation and disposal. Minimum checks: interleaved text/images, repeated updates, cancellation, narrow/resize cycles, scrolling away/back, and regular/fullscreen modes on both terminals.

4. **Major — Long-Term Tech Debt & Maintainability**
**Risk:** “Capable model” leaves payload format, completion boundary and resource limits undefined.
**Requirement:** Specify accepted image blocks and render timing; cap bytes, decoded pixels, display dimensions and retained images. Give malformed, oversized or unsupported input a bounded fallback. Keep file/URL acquisition unselected.

### egm-inventive-catalyst

No false compromise detected. The concept does not yet accept a performance/reliability compromise requiring an inventive transform.

**Simplest architecture to test**
Use Pi’s conversation-entry rendering and built-in `Image` component, not direct terminal writes, an overlay, or a second scrolling system. `docs/tui.md` explicitly prohibits a second terminal renderer and assigns custom session-entry rendering to extension renderers.

For display-only additions, `registerEntryRenderer` + `appendEntry` is a candidate: `docs/extensions.md`, “Message and Entry Rendering,” distinguishes TUI-only custom entries from messages that enter LLM context. If existing image-bearing tool results already render natively, first test whether any additional display layer is needed.

**Conditional patterns—not findings**
- **Extraction:** Keep image acquisition separate from display. Accept decoded image data through one narrow boundary; leave files versus URLs undecided. **Trade-off:** another interface and explicit ownership/error contracts.
- **Preliminary Action:** Decode and validate once rather than during redraw; bound bytes, decoded pixels, and displayed dimensions. **Trade-off:** cached memory and invalidation bookkeeping.

**Minimum feasibility checks**
Verify actual image delivery hooks and ordering; whether appended entries appear immediately; built-in image protocol support on Windows Terminal and iTerm2; interleaved streaming text, redraw, scroll off/on screen, resize, and oversized/malformed images. Regular mode delegates scrollback to the terminal, so native rendering alone does not prove image scrolling works.

**IFR:** One bounded image component at the intended conversation position, with Pi owning layout and redraw.

**Evidence limits:** Read brainstorm instructions and relevant extension/TUI sections. No runtime, implementation, or terminal-protocol verification performed; support remains unproven.

## Available initial-delivery excerpts

### egm-design
## Raw architectural findings
### 5. Major — Image handling must not become an escape-sequence passthrough

Read the required brainstorm skill and relevant sections of both supplied Pi documentation files. No required input was inaccessible. These documents establish available integration categories, not a verified image receipt schema or terminal image lifecycle guarantee. Source-level image API behavior and actual terminal behavior remain unverified; no implementation, installation, execution, memory/history retrieval, or file writes were performed.

### egm-codebase-details
## Findings
**Requirement:** Reuse Pi’s transcript/component infrastructure. Do not write image escape sequences directly to stdout or substitute an editor widget for inline conversation content. Investigate `registerEntryRenderer`/`appendEntry` as an alternative to custom messages; the extensions example inventory explicitly identifies that pair as “TUI-only custom entry rendering” (`docs/extensions.md:3367`). Its exact persistence, ordering, and live-only semantics still need inspection.
- Both Windows Terminal and iTerm2.

### egm-zoom-out
### 3. Major — Transcript integration must not change model behavior

### 5. Major — Live-only does not eliminate resource bounds

### Scope recommendation

**Inspection limits:** Required brainstorm instructions and relevant extension/TUI sections were examined. A repository content search returned no matches for `Image|image|render`; directory listing and installed implementation discovery were permission-blocked. No claim that equivalent project code is absent, or that terminal compatibility is proven, follows from these results.

### egm-comprehension
### Findings
   **Ergonomic requirement:** Demonstrate scrolling an image fully offscreen and back, with text immediately above and below, on both target terminals. State which Pi display modes v1 supports rather than implying identical behavior without evidence.
- On Windows Terminal and iTerm2, display a received image at the agreed transcript position.

- The inspected documentation establishes that `Image` exists, **not** its terminal protocol support, image-byte interface, resize guarantees, or scrollback behavior on either target terminal.

### egm-implementation-readiness
2. **Major — Display-only rendering must not inadvertently change model context or persistent schemas.**

4. **Major — Live-only must distinguish restoration from ordinary redraw.**

**Inspection limits:** Required brainstorm instructions and relevant extension/TUI sections were accessible. Runtime receipt shapes, built-in image implementation, and real terminal behavior were not verified. These are feasibility unknowns, not demonstrated failures. No changes, installations, or execution were performed.

### egm-structural
### Findings
   **Maintainability requirement:** Keep display records separate from model-facing content. Define only a small handoff contract for already-received image bytes, media type, and identity/order. Files, URLs, provider setup, and generation need not enter that contract.

5. **Severity: Nit — Long-Term Tech Debt & Maintainability**

### Evidence and remaining uncertainty
Inspected the required `egm-brainstorm/SKILL.md` and relevant portions of installed Pi 1.7.0 `docs/extensions.md` and `docs/tui.md`. All requested inputs were accessible.

### egm-inventive-catalyst
**No false compromise detected** in the stated concept. Live-only display with no restoration or generation responsibilities is a legitimate scope boundary, not a contradiction requiring a new architecture. Two conditional pitfalls deserve attention before choosing an integration.
**Inputs:** Required brainstorm skill and relevant portions of both Pi documents were accessible and inspected. No implementation or terminal behavior was tested; protocol support, precise insertion semantics, and existing assistant-image rendering remain unverified.

## Traceability to synthesis

| Raw finding family | Brief section | Lenses |
| --- | --- | --- |
| Receipt, completion, identity, placement | A1 | All seven |
| Native reuse, context isolation, persistence | A2 | All seven |
| Terminal protocols, redraw, scroll, resize | A3 | All seven |
| Limits, malformed content, disposal | A4 | Design, codebase-details, comprehension, readiness, structural, inventive-catalyst; zoom-out minimum checks |
| Prefer no extension if native output suffices | Alternatives | Inventive-catalyst, zoom-out |
| Avoid compatibility/diagnostic overengineering | A4, staging | Zoom-out; synthesis moderates codebase-details diagnostics recommendation |
| Rollback without migration | Staging / smallest supported path | Implementation-readiness |
| Initial escape-sequence passthrough concern | A2, A4 | Design |

Reviewer severity labels above are retained raw. Consolidation: one architecture/receipt feasibility gate (blocker for implementation commitment), three major areas (native integration/context/persistence, terminal lifecycle, bounded handling), and minor maintenance/rollback advice. No terminal defect was demonstrated. Raw suggestions to leave unselected sources out are recommendations, not user exclusions.
