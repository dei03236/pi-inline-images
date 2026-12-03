# Source verification and remaining authorization gates

## Scope and evidence quality

Synthesis of [privacy](investigation-privacy.md), [rendering](investigation-rendering.md), [lifecycle](investigation-lifecycle.md), and the complete [approved design](designs/pi-inline-images.md). All four were read fully for this synthesis. No installed source was independently re-read here. Citations below are source findings reported in those investigations, not newly reproduced measurements. Their leading `Source s20/s21/s22 ...` retrieval wrappers are not evidence; the supplied artifact bodies appear complete (each wrapper reports its entire byte range), but the investigations themselves explicitly leave coverage gaps.

The original synthesis wrote only this document and ran no probes. Subsequent authorized source checks and temporary Windows probes are recorded in the final follow-up below; they supersede the original no-runtime-evidence status only for the cases explicitly tested. No production implementation or installed-extension changes are authorized.

## Exact environment established by source reports

| Package | Version | Absolute manifest citation |
| --- | --- | --- |
| coding-agent | 1.7.0 | `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/package.json:1–3` |
| pi-ai | 1.7.0 | `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/package.json:1–3` |
| pi-tui | 1.7.0 | `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/package.json:1–3` |
| pi-imgcat | 0.3.6-1 | `C:/TechemTools/Programme/Pi/npm/node_modules/pi-imgcat/package.json:1–3` |

The original reports did not establish runtime versions. Subsequent probes established Node v24.16.0 and Sixel 0.7.1 on Windows, using powershell.exe. Exact Windows build, PowerShell version, terminal version and development-tool versions remain unrecorded. pi-image-tools 1.4.0 remains a source attribution, not a verified installed dependency.

## Prerequisite status

| Design prerequisite | Status and remaining gate |
| --- | --- |
| Serialization, replay and provider boundary | Partial: persistence and matched restored renderer delivery supported; universal metadata exclusion contradicted. Full provider/replay chains and synthetic payload checks outstanding. |
| Native image without content image block | Public root export/signature checked; Image imported in an isolated worker through an explicit installed-file URL. Construction/rendering and installed-extension integration remain untested. No terminal pass. |
| Placement, earliest timing, parallel execution | Tool-result placement selected; earliest delivery, parallel ordering and duplicate prevention not established. |
| Scheduling/cache | Demand-on-render feasible, visible-only loading not established; queue cap, overflow, re-admission and retained-memory accounting require approval. |
| Complete processing boundary | Windows public resize helper passed synthetic PNG/JPEG and unchanged-dimensions cases; nested startup cancellation observed. Bare worker import failed; absolute installed-file import worked. Mid-decode/native cleanup, header/EXIF validation, portability and full conversion boundary remain unresolved. |
| Saved/live-only contract | Conceptual fields selected; exact namespace, version/discriminants, validation and fallback ownership/expiration unresolved. |
| Publication/ignore updates | No qualified cross-platform complete-file/no-overwrite procedure; containment races, filesystem behavior and byte-preserving append conflicts unresolved. |
| Integration/process ownership | Invalidation and showImages available; stale callback protection must be extension-owned. Safe bounded converter protocol and child reaping unqualified. |
| Development toolchain | Candidate no-emit TypeScript and Vitest only; versions, commands, substitutions and additional write-allowlist files not selected/tested. |
| Documentation and provenance | Original cross-lens documentation coverage remains partial. Sixel 0.7.1 observed at runtime; its license and the actual upstream image-helper MIT notice remain unverified. |
| Runtime/release qualification | Not run; regular mode on both terminals remains gated, fullscreen experimental. |

## Verified source findings (reported evidence)

### Privacy, persistence and restoration

- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/messages.js:82–143`, `convertToLlm()`, passes tool results through. `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/pi-messages.js:248–277`, `stream()`, serializes `{model, context, options}` using `JSON.stringify` for `/messages`, subject to `onPayload`. Surviving JSON-compatible `details` can reach that endpoint. Remote model consumption was not inspected. Byte-free metadata avoids image-byte exposure through this property, not path/caption/root confidentiality.
- Examined serializers project content/identifiers rather than `details`: `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/anthropic-messages.js:1134–1141` (`convertToolResult`); `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/bedrock-converse-stream.js:911–937`; `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/google-shared.js:290–340`; `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/openai-completions.js:1003–1050`; `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/openai-responses-shared.js:335–352` (`convertToolResultOutput`). These are branch findings only. Azure/Codex delegation, Mistral toChatMessages, helper chains, mutation hooks and custom providers remain untraced; no all-provider exclusion claim is justified.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/session-manager.js:852–861`, `appendMessage()`, retains messages; JSON persistence at 774/826 and parsing at 98/320 support metadata retention. `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/interactive-mode.js:3471–3477` matches restored results by toolCallId. `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/components/tool-execution.js:257` passes content and details to custom rendering. This does not qualify every migration, compaction or missing-registration case.

### Rendering and processing

- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/dist/components/image.js:36–126` accepts Base64/MIME and optional dimensions directly, without constructing model messages. Missing dimensions trigger synchronous parsing; render caches by width. `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/dist/terminal-image.js:457–476,583–624` parses PNG/JPEG dimensions and implements iTerm2 layout/encoding without raster resize in that branch. Prepared PNG/JPEG plus validated dimensions avoids constructor discovery, not UI-thread layout/string work.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/index.js:50` exports resizeImage; `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/utils/image-resize.d.ts:1–9` declares `(Uint8Array, string, options?) => Promise<ResizedImage | null>`. `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/utils/image-resize.js:14–58,68–89` starts a nested worker and falls back in-process on failure. Calling from an owned worker keeps fallback off UI, but cancellation exposes no handle and outer termination does not prove nested-worker cleanup.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/utils/image-resize-core.js:37–64,75–137` decodes before dimension checks, applies EXIF orientation, can return unchanged original bytes with orientation-adjusted dimensions, may emit PNG or JPEG, measures maxBytes as Base64 length, and may return null. Pre-decode PNG/JPEG header/pixel/APNG checks and orientation agreement are still required; no new decoder is authorized.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/dist/components/image.js:5–23,36–43,52–136` retains Base64/render lines/possible conversion and a 32-entry—not 32 MiB—PNG cache. Kitty non-PNG conversion can be synchronous; selected iTerm2 avoids that branch, but full processing-boundary qualification is incomplete. Evicting only a central map does not free component-owned data.
- `C:/TechemTools/Programme/Pi/npm/node_modules/pi-imgcat/index.ts:198–223`, runPowerShell, uses a 120-second timeout and 128 MiB string-length check without adequate overflow termination, stderr/exit handling or confirmed closure. `convertToSixel():241–306` performs synchronous temporary-file operations and GDI+ decoding/resizing before PowerShell Sixel conversion. `ensureCompleteSixelSequence():161–176` is wrapping, not strict payload validation. None satisfies the selected 15-second/byte-limit/reaping contract unchanged.
- `C:/TechemTools/Programme/Pi/npm/node_modules/pi-imgcat/index.ts:169–189,225–239,433–478` ignores component width and uses immutable prepared Sixel rows, no-op invalidation and stdout-based 120-column/80-row sizing. Width-keyed preparation and stale rejection are necessary; its marker/cursor layout is not scrolling/cropping proof.

### Lifecycle, loading and filesystem

- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/components/tool-execution.js:76–100,156–159,257` exposes invalidation/showImages and custom result rendering. `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/dist/tui.js:112–124`, renderChildLines, and `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/dist/tui-main-screen.js:233` support rendering before viewport handling. First render can start work, including offscreen work; no inspected visibility/disposal hook proves visible-only loading. `expanded` is not visibility.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/docs/extensions.md:432–470,640–651,1508–1590` describes lifecycle hooks; `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/extensions/runner.js:488–496`, invalidate, guards extension context, not necessarily raw renderer callbacks. session_tree requires separate branch invalidation; idle renderer work cannot depend on a possibly absent agent-turn signal.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/docs/packages.md:117–137` documents extension host mapping, not plain .mjs worker resolution. `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/package.json:14–22,30–39,72–80` does not establish worker imports across installed layouts. The exact public helper resolution mechanism remains untested.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/docs/extensions.md:2250–2287` documents withFileMutationQueue; it coordinates participating Pi mutations, not arbitrary writers. No supplied source establishes complete-file plus no-overwrite publication across both OSes. Rename is not inherently no-clobber; exclusive copy is not complete-file atomic visibility.
- `C:/TechemTools/Programme/Pi/npm/node_modules/pi-imgcat/LICENSE:1–21` is MIT, copyright 2026 GelArria. `C:/TechemTools/Programme/Pi/npm/node_modules/pi-imgcat/index.ts:16,153–155` attributes helpers to pi-image-tools 1.4.0, MIT, MasuRii; the actual upstream notice is still required before copying. Project license remains an author decision.

## Source-supported candidate decisions — approval required

1. Keep tool-result placement and strictly byte-free arguments/content/metadata; explicitly describe details as transport-visible metadata, not private. Accept possible root/path/caption transmission, or request a supported integration/scope decision if metadata exclusion is mandatory. Do not silently switch to separate entries or claim all providers exclude details.
2. Use prepared PNG/JPEG plus validated pixel dimensions for direct iTerm2 Image; approve an explicit EXIF policy after tracing unchanged-byte behavior. Retain the selected 20 MiB/25 MP header gates, one job, per-stage 15 seconds and 60×40/available-space bounds. Public helper reuse remains conditional on resolution and cleanup proof.
3. Use a deduplicated image/width-generation queue of lightweight references. Approve an exact pending cap and overflow placeholder policy before implementation. Prefer an explicit admission-denied/evicted state that cannot automatically churn on every offscreen render; define re-admission triggers. Count component strings, previews and live-only fallback within 32 MiB; transient work is additional. No numeric queue cap is established by source.
4. Honor showImages=false with caption/status only and no new preparation; reject obsolete completions. Approve whether hiding releases cached pixels. Use runtime/session/branch/width generations, owned cancellation and idempotent shutdown; check ownership before mutation or invalidation and release old callback references.
5. Package raw worker beside the extension and resolve relative to installed module URL, not cwd. Passing a resolved public host-module URL is a candidate, not a verified portable solution. Require nested-worker/process termination proof before committing to the helper/converter arrangement.
6. Specify exact namespaced version-1 saved/live-only discriminants, generated basename validation and process-local fallback lifetime before implementation. Preserve original-root binding and placeholders; no automatic relocation or identity registry.
7. Investigate exclusive same-directory staging followed by hard-link no-overwrite publication; fail nonfatally on unsupported filesystems rather than weakening guarantees. Use public mutation queue for the entire ignore mutation window, byte-preserving append/create where safe, and warning/manual rule on conflicts. This is a candidate procedure, not a qualified guarantee.
8. Adapt—not copy unchanged—the Sixel process path with safe argument/data passing, numerical stdout/stderr byte bounds, strict output validation and confirmed termination/temporary cleanup. Exact limits/protocol and notices require approval. Select development-only tooling, exact commands and expanded configuration allowlist separately; retain no-new-production-decoder policy.

## Ordered minimal next work — authorization required

1. Author resolves the metadata-exclusion discrepancy and candidate policies above. Obtain permission for further read-only investigation: finish provider/helper/mutation chains, cross-check partial documentation lenses, verify public pi-tui exports and tool-definition/renderShell interfaces, trace timing/parallel delivery/root capture, worker resolution and full raster/cancellation boundaries. Obtain missing upstream notices and actual module/version evidence without installation.
2. Present exact metadata/worker contracts, queue cap/admission rules, orientation policy, output-byte limits, publication procedure and development commands for approval. Report any unsupported invariant rather than introducing a new renderer/decoder or quietly weakening it.
3. Continue separately authorized isolated probes for remaining cases: mid-decode cancellation/native cleanup, EXIF/dimensions, corrupt/header-limit handling, memory-reference release, filesystem publication/link escapes/concurrent ignore replacement and macOS. Initial Windows worker imports, synthetic termination, PowerShell closure and small Sixel/real-helper conversion probes are recorded below; they do not complete this gate.
4. Only after explicit implementation/write-allowlist approval, build and run mocked contract/lifecycle/cache/process tests and fake-transport provider payload assertions, then controlled real conversion. Record tool versions and skipped platform/privilege cases honestly.
5. Separately authorize regular-mode terminal qualification on Windows Terminal and iTerm2: initial PNG/JPEG, tall/multiple images, ordering, scroll away/back, width changes, hide/show, cancellation/reload/tree/session transitions, restart/reopen, missing roots/files, live-only save failure, no duplicate replay/no replay writes and provider image-byte absence. Record exact versions. Fullscreen remains experimental unless independently tested.

## Test evidence ledger

- Source evidence: the cited investigation reports only; not an end-to-end pass.
- Mocked tests: none run here; no pass established by the supplied investigations.
- Runtime probes: initial authorized Windows synthetic fixtures passed the cases recorded below. No new-extension integration or terminal qualification exists.
- Historical observation: the design records the user's confirmation that one locally created PNG appeared via installed pi-imgcat's Sixel path in the current terminal. This is initial visibility only, not this extension, iTerm2, resize, scrolling, restoration, process cleanup or supported-version evidence.

**Disposition:** useful source-supported integration candidates, but implementation readiness and runtime compatibility remain unproven. Keep the authorization gates closed pending decisions and explicitly approved next work.


## Follow-up — supported request-context sanitization

See [privacy follow-up](investigation-privacy-followup.md) for the source trace and incomplete-coverage declaration. This qualifies the earlier privacy candidate: accepting transport-visible metadata is not the only source-supported option.

- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/docs/extensions.md:815–844` documents `context` as a non-destructive pre-LLM-call transform. Return `{ messages: sanitizedMessages }`, not a bare array.
- `dist/core/extensions/runner.js:1020–1078` under that same absolute package root starts from `structuredClone(messages)`, invokes handlers sequentially and accepts returned replacement messages. Handler errors are reported and processing continues; this mechanism is not fail-closed confidentiality enforcement.
- That package's `dist/core/sdk.js:252–282` and sibling `pi-agent-core/dist/agent-loop.js:265–282` connect the transform before `convertToLlm` and streaming in the inspected SDK-created agent path. Source supports shaping outgoing context without overwriting original session records used by replay.

**Candidate for author approval:** Store byte-free display metadata under a unique agreed namespace in `details`. Use the supported `context` hook to remove only that namespace from matching tool-result messages in the outgoing projection, preserving content, identifiers, ordering and other extensions' details. Keep original saved results intact for restoration. Verify tool-result identification and exact schema before implementation; do not strip arbitrary objects recursively or erase unrelated metadata.

**Limits:** This is source-supported behavior, not a runtime guarantee or universal privacy boundary. Hook exceptions continue rather than abort the request; later handlers can reintroduce data. Custom transports/providers, nested calls and internal retries are not exhaustively traced. Prior remote continuation state cannot be retroactively erased. Source paths and captions already present in tool arguments or text are outside this proposed metadata sanitizer. Built-in summary serialization was inspected as content-based, but broader compaction/extension flows remain incomplete. Follow-up documentation coverage is partial; no full-doc/all-provider claim is made.

**Decision recorded:** The author approved namespace-only context sanitization as an extra precaution, without guaranteed metadata exclusion. The design records this policy and planned preservation/provider-boundary tests. Exact schema and matching rules remain prerequisites. Mandatory fail-closed exclusion is not promised. That approval covered documentation only; subsequent Windows probe authorization and its narrow results are recorded below. Production implementation and installations remain unauthorized.

## Follow-up — authorized Windows worker and conversion probes

### Scope and reproducibility

The author separately authorized temporary synthetic probes and then this evidence update. No project implementation, installed-source edits, installations or terminal image rendering occurred. Scripts and generated fixtures were created outside the workspace in unique temporary directories. The scripts remain available locally but are not durable repository test assets:

- `C:/Users/DEI03236/AppData/Local/Temp/pi-image-probe-ac794593b3a14601b96aa7ca5ea5bd00/probe.mjs`
- `C:/Users/DEI03236/AppData/Local/Temp/pi-resize-probe-9b959cc4778f4d88a62293d4da8e0c46/resize.mjs`

Environment: Windows, Node v24.16.0, installed Pi release 1.7.0, Sixel 0.7.1. PowerShell was launched as powershell.exe with NoProfile, NonInteractive and EncodedCommand. Timings are single observations, not benchmark percentiles. Exact OS/PowerShell versions were not collected.

### Source cross-checks

Under `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/`:

- `pi-tui/dist/index.js:12` publicly exports Image. `pi-tui/dist/components/image.d.ts:34` declares Base64, MIME, theme, optional options and optional dimensions.
- `pi-coding-agent/dist/utils/image-resize.js:14–59` creates a nested worker and awaits termination in finally; lines 62–85 describe and implement in-process fallback. Its public declaration exposes no cancellation handle.
- `pi-coding-agent/dist/core/extensions/types.d.ts:394,494` includes showImages and renderShell. `dist/modes/interactive/components/tool-execution.js:91,157–166` supplies showImages and updates display/invalidation.
- Installed pi-imgcat `index.ts:201–307` was inspected to identify the PowerShell/System.Drawing/Sixel path. The probe did not invoke or qualify pi-imgcat's complete wrapper.

### Initial worker and PowerShell probes

| Case | Observed result |
| --- | --- |
| Worker import from temporary harness | Bare coding-agent import: ERR_MODULE_NOT_FOUND. Explicit installed-file URLs imported public Image and resizeImage functions; 2,709 ms including imports. This is installation-specific, not a portable module-resolution solution. |
| Synthetic nested heartbeat worker | 13 beats before termination, 14 after a grace period, still 14 later; no continuing heartbeat. Queued delivery is possible. |
| PowerShell deadline | 500 ms timer triggered kill; close observed at 1,053 ms total with SIGTERM. This demonstrates closure latency beyond the requested deadline. |
| PowerShell stdout overflow | 1,024-byte threshold, 100,000 bytes observed; kill and close confirmed at 1,546 ms. Excess chunks were not retained, but delivered bytes exceeded the threshold. This was a stdout test, not stderr-overflow or descendant-process qualification. |
| Synthetic Sixel conversion | System.Drawing-generated 4×4 bitmap converted with Sixel 0.7.1; exit 0, 196 output bytes, 2,805 ms. DCS/ST markers detected; full payload validation and rendering were not tested. Output captured privately, not emitted to terminal. |

### Real public resize helper

Synthetic PNG/JPEG fixtures were generated with System.Drawing. Each case invoked the public coding-agent resizeImage export in an owned outer worker. A test-only Worker subclass retained the underlying implementation while reporting nested creation, online and exit events; syncBuiltinESMExports ran before dynamic host import. This instrumentation is not production code and is not an uninstrumented equivalence proof.

| Fixture and request | Result | Total observed time |
| --- | --- | --- |
| PNG 128×96; max 64×64, maxBytes 100000 | PNG 64×48, wasResized true, Base64 length 380; nested exit 0 before result | 2,086 ms |
| JPEG 128×96; same limits | PNG 64×48, wasResized true, Base64 length 380; nested exit 0 before result | 1,845 ms |
| PNG 128×96; max 256×256, maxBytes 100000 | PNG 128×96, wasResized false, Base64 length 488; nested exit 0 before result | 2,007 ms |
| PNG 2048×2048; cancel on nested online | Outer terminate resolved in 8 ms; outer termination code 1, no result expected | 1,945 ms including startup |

The resize harness exited naturally with code 0 after all cases. Startup/import costs are included. Output MIME can differ from input; consumers must honor the result. Unchanged dimensions do not by themselves prove byte identity.

Cancellation occurred at nested-worker online, not at a verified point during decoding. No direct nested exit event was available after outer termination. Natural process exit supports absence of a process-liveness leak in this case, not exhaustive native resource release, repeated-run memory stability or mid-decode cancellation safety.

### Disposition and remaining decisions

These are narrow Windows runtime passes, not cross-platform release qualification or permission to implement. Still untested: real mid-decode cancellation, fallback-path cleanup, corrupt/header-limit/APNG/EXIF behavior, repeated memory accounting, full converter bounds and descendant reaping, complete Sixel validation, macOS, extension lifecycle integration and actual terminal behavior.

Next design decisions remain subject to author approval: exact versioned metadata and worker protocols; root identity acceptance; queue capacity/admission and deterministic cache accounting; orientation policy; numerical stdout/stderr limits and deadline-versus-cleanup semantics; race-safe publication/ignore updates; development commands and write allowlist. Worker packaging must not assume a bare import works merely because Pi's extension host resolves it. No arbitrary values or new architecture were selected by these probes.

### Bare-package worker import re-probe — 2026-12-03

User-authorized temporary probes on Windows, Node v24.16.0, installed Pi 1.7.0. No dependencies or installed files changed; probe files were removed. Both attempts reproduced the outcomes below.

| Import context | Result |
| --- | --- |
| Project ESM file worker, bare dynamic import | ERR_MODULE_NOT_FOUND |
| Project eval worker, bare dynamic import | ERR_MODULE_NOT_FOUND |
| Eval worker created with cwd at the installed Pi release root | Success; resizeImage exported as a function |
| Project ESM file worker, cwd changed to the installed release root | ERR_MODULE_NOT_FOUND |

The distinction is module resolution location, not a general inability to import packages from workers. Changing cwd does not relocate imports in a file-based ESM worker. These probes used standalone Node, not the actual Pi extension loader; they establish neither loader inheritance nor macOS behavior. The attempted extra URL control did not run: createRequire(...).resolve of the Pi package failed with ERR_PACKAGE_PATH_NOT_EXPORTED because its root is not exported for CommonJS resolution. A future resolver must respect ESM exports rather than assume require.resolve works. No new architecture was selected.

### Real Pi extension-loader probe — 2026-12-03

A temporary extension was explicitly loaded by the installed Pi 1.7.0 CLI in RPC mode with an isolated temporary agent directory, no session persistence and discovery disabled for other extensions, skills and prompt templates. No prompt or model request was sent. The extension's factory ran a project-local ESM worker; both runs gave the same import results:

- Static host import of resizeImage: function.
- import.meta.resolve('@earendil-works/pi-coding-agent') in the loaded extension: resolved to the installed release's public dist/index.js file URL.
- Bare package import in the worker: ERR_MODULE_NOT_FOUND.
- Import of the host-resolved URL in the same worker: success, resizeImage is a function.

This establishes host-side ESM resolution followed by an explicit worker import on this Windows installation, without hard-coding the resolved path into production code. It does not qualify macOS, other installation layouts or actual image processing. Pi redirects extension console output to stderr in RPC mode: the first harness waited for stdout and timed out despite completed probe output on stderr; the repeated harness captured stderr and exited promptly. Child processes, temporary extensions/workers and temporary agent directories were removed. No installed files or dependencies changed.

### Windows converter implementation check — 2026-12-03

The user subsequently authorized implementation. The extension entry point and initial cache/renderer now exist, including a Windows converter with bounded stdout/stderr, cancellation and a 15-second stage deadline. Automated checks currently pass 27 tests plus TypeScript. These tests include synthetic subprocess closure on timeout, cancellation and output overflow; they do not prove descendant reaping or terminal rendering.

A real converter smoke test using an embedded synthetic 1×1 PNG failed with `Image converter timed out.` No image escape output was emitted. The Windows converter is therefore not qualified; investigate the invocation/module behavior before claiming a usable Windows preview. The real-loader entry smoke test predates the Sixel integration. macOS and terminal scrolling/resizing/replay remain untested.

### Converter regression follow-up — 2026-12-03

Diagnosis found that the earlier embedded 1×1 PNG has a corrupt IDAT CRC; the real Sixel module explicitly rejected it. Generated 4×4 BMP and PNG files converted successfully in a diagnostic process. PowerShell startup varied from about 4.5 to 11 seconds, so the initial deadline expiry is not conclusively attributed; the corrupt fixture and startup delay are separate observations.

After author approval, added tests/helpers/png.ts to generate a valid RGBA PNG with zlib-compressed scanlines and calculated chunk CRCs, plus tests/sixel.integration.test.ts exercising the actual production converter and validator. The Windows integration test passed twice without changing the 15-second production deadline; the measured repeat conversion took 564 ms. All 28 tests in seven files, TypeScript checking and diff checks passed. No terminal escapes were displayed. The integration test requires the installed Sixel module on Windows and is explicitly skipped elsewhere; it does not install dependencies or qualify terminal display, macOS, child descendants, cold-start timing or scroll/resize/replay behavior.

### Loaded-extension save/prepare/restore smoke check — 2026-12-03

A temporary wrapper loaded the actual extension with Pi 1.7.0 in an isolated RPC child and registered a temporary slash command. The command directly invoked the registered tool's execute/render handlers with a real command context and a synthetic valid 4×4 PNG in a temporary working folder. No model request was sent. This tests the real loader and production handlers, not model-issued tool dispatch, provider transport or real TUI layout.

Observed: saved-state metadata; one complete saved image equal to the generated fixture; no Base64 fixture in metadata; live rendering produced a Sixel frame; after invoking this extension's shutdown/start handlers to clear cache/fallback state, a JSON-round-tripped result also produced a Sixel frame from the saved file. Both render results had two lines including the caption. Raster output was captured in memory, never emitted to the terminal. The test did not reconstruct a persisted Pi session through its session manager; that remains separate from JSON-result restoration. Temporary probe files, child process and working/configuration folders were removed.

### Bundled-launcher correction and regression — 2026-12-03

The user reported that the documented interactive command failed to load. Reproduction established that earlier probes used dist/cli.js, whereas the installed package's bin entry and pi launcher select dist/bundle/cli.js. Consequently, earlier references to the real CLI/loader above qualify only the unbundled entry; they did not establish user-launcher compatibility.

The bundled CLI does not support the previous import.meta.resolve lookup in this extension. A probe through the actual pi-launcher.js verified that host-loader dynamic imports resolve the SDK, TUI and TypeBox aliases; SDK getPackageDir() locates the installed package, and its manifest's public ESM entry imports successfully in a worker. The extension now uses those host aliases and derives the worker URL from that manifest rather than a hard-coded installation path. No installed Pi files or production dependencies changed.

Added tests/extension.test.ts: when PI_MANAGED_INSTALL_ROOT is available, it resolves the CLI through the installed manifest, loads the actual index.ts with isolated configuration and checks an RPC state response without a model prompt. This regression passed with the bundled entry. It is explicitly skipped without the managed-install environment and does not qualify macOS or interactive display. Also corrected the prepared-cache allocation to 16 MiB alongside the existing 16 MiB live-fallback allocation, keeping the combined retained budget within 32 MiB.

### User-verified Windows terminal test — 2026-12-03

After removing the blanket EXIF JPEG rejection, the user reported that the original JPEG displayed, scrolled with the text, and was restored after quitting and restarting Pi. This is user-reported interactive evidence, not an independently observed automated test. The supplied test procedure used the bundled Pi launcher with this extension explicitly loaded in regular mode. Exact terminal version and the restarted command were not independently captured. Do not retain the earlier blanket claim that genuine restart restoration is untested for this Windows case. Resize, visibility toggling, fullscreen, other images/terminal versions and macOS remain unverified. The image itself was not opened or copied by the assistant for this verification update.

The user additionally confirmed that narrowing and widening the terminal worked well. This qualifies interactive resizing for the tested Windows case. Visibility toggling was not tested: /settings exposed Auto-resize images and Block images, but not Show images. Source inspection confirms Show images is conditional on Pi's native image-capability detection; Block images controls sending images to model providers, not our preview display. Do not treat either option as the missing display toggle. Fullscreen, macOS and other terminal versions remain unverified.
