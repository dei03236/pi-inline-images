Source s22 [label (517 B): invoke_subagent:#call_2d0d2f7860…] in order, bytes 0-8082 of 8082:
Read the complete design and installed `extensions.md`, `tui.md`, `sdk.md`, and `packages.md`. No edits, probes, installs, history access or additional agents.

**Versions:** Pi coding-agent **1.7.0**, pi-tui **1.7.0**; installed pi-imgcat **0.3.6-1**. Coding-agent’s manifest declares pi-ai **1.7.0**.

### 1. Major — demand loading is feasible; visible-only loading is not established

Source:
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/components/tool-execution.js`, `getRenderContext()`, lines **76–100**, and `renderResult` invocation, **257**.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/dist/tui.js`, `renderChildLines()`, **112–124**.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/dist/tui-main-screen.js`, **233**.

`context.invalidate()` invalidates the owning row and requests a UI render. A returned component can start asynchronous preparation on first `render(width)` and invalidate after completion. **Neither render-context visibility information nor an offscreen/disposal notification appears in this inspected interface.** Regular-mode rendering builds transcript lines by rendering children before terminal viewport handling; an offscreen component can therefore request preparation.

**Minimal choice:** one deduplicated request per image/width generation, lightweight queued references, bounded pending requests, explicit failed/cancelled/admission-denied states.

**Decision still needed:** overflow policy and eviction re-admission policy. Plain LRU plus “reload whenever `render()` misses” can repeatedly cycle through a transcript larger than 32 MiB. “Only when components need them” must not be interpreted as “only while visible.” Terminal-owned scrollback also means scrolling alone is not an established extension loading trigger.

### 2. Major — stale renderer callbacks need extension-owned protection

Source:
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/docs/extensions.md`, **432–470**, **640–651**, **1508–1590**.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/extensions/runner.js`, `invalidate()`, **488–496**.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/components/tool-execution.js`, **76–100**.

Shutdown/replacement hooks exist for reload/new/resume/fork. Old extension contexts are invalidated, but renderer `invalidate` is a raw closure over the row/UI—not visibly guarded by the extension runner’s stale-context checks. It is not automatically safe merely because normal `ctx` APIs reject stale use.

**Minimal choice:** idempotent `session_shutdown` cleanup; runtime generation/disposed flag checked before **any** completion mutation or invalidation; terminate and await owned work; release callback references. Combine tool cancellation with an owned controller for renderer work. `ctx.signal` is an agent-turn signal and may be undefined during idle restoration.

Also invalidate branch-owned pending work on `session_tree`; tree navigation does **not** replace the runtime. Resize needs a separate preparation generation. Cancellation is cooperative unless owned workers/processes are actually terminated; source hooks do not prove child-tree reaping on either OS.

### 3. Verified — supported image visibility is available to custom renderers

Source:
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/components/tool-execution.js`, **76–100**, `setShowImages()`, **156–159**.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/interactive-mode.js`, **4296–4299**.

Render context supplies **`showImages`**; settings changes update existing tool rows. Custom result components must honor this themselves—the generic image-block guard does not hide arbitrary returned components.

**Minimal choice:** when false, return caption/text placeholder without starting preparation; discard obsolete completions. Re-enabling permits bounded re-admission. Whether hiding immediately evicts prepared data remains an author policy, not an API guarantee. `expanded` is detail expansion, not viewport visibility.

### 4. Major — native image objects retain data beyond a central preview cache

Source:
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/dist/components/image.js`, **5–23**, constructor **36–43**, `render()`, **52–136**.

`Image` retains its source Base64, rendered lines and possibly converted PNG. Its module-level PNG cache is **32 entries**, not 32 MiB. Non-PNG conversion can execute synchronously during Kitty rendering.

**Minimal choice:** count component-owned Base64/render strings within the extension budget; eviction must detach/release those artifacts, not merely delete a central map entry. Reuse component instances rather than recreate them on every invalidation. Supply validated dimensions to avoid redundant dimension discovery.

For the selected iTerm2 path, the inspected Kitty-only conversion branch is not taken. Nevertheless, native rendering still constructs protocol output on the UI thread; worker preparation does not imply zero UI-thread work. Full terminal-image processing-boundary verification remains incomplete.

### 5. Major — `.mjs` worker imports are not covered by extension import mapping

Source:
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/docs/packages.md`, **117–137**.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/package.json`, **14–22**, **30–39**, **72–80**.
- `C:/TechemTools/Programme/Pi/npm/node_modules/pi-imgcat/package.json`, **21–37**.

Pi documents host module mapping for extensions, not plain Node worker resolution. Managed installs suppress automatic host-peer installation. A worker’s bare package import therefore cannot be assumed to resolve.

**Minimal candidate:** package raw `src/image-worker.mjs` explicitly alongside the TS entry; resolve its URL relative to the installed extension, not cwd; pass a resolved public host-module URL into the worker. Source inspection here does **not** establish that resolution method across Pi’s jiti/bundled layouts—this remains a prerequisite.

Development-only `tsc --noEmit` plus Vitest matches installed Pi conventions; exact project configuration, worker substitutions and versions still need selection and authorized validation. Do not copy Pi’s monorepo build commands.

### 6. Unresolved — filesystem publication guarantees

No inspected Pi API establishes complete-file **and** no-overwrite publication across Windows/macOS filesystems. Do not treat rename as no-clobber, or exclusive copy as atomic complete-file visibility.

A same-directory, exclusively created staging file followed by hard-link publication is a candidate requiring platform/filesystem verification; unsupported linking must produce the approved nonfatal save failure rather than silently weaken guarantees. Durability, link/junction race handling and append-versus-editor-replacement behavior remain unresolved.

For `.gitignore`, reuse documented public `withFileMutationQueue()` for the complete mutation window (`extensions.md`, **2250–2287**). It coordinates participating Pi mutations only—not other processes, concurrent sessions or arbitrary editors.

**Overall:** source supports asynchronous row invalidation and visibility-aware suppression. It does **not** yet support visible-only loading, churn-free LRU, automatically lifecycle-safe callbacks, portable worker imports or qualified filesystem publication. The design correctly leaves these behind approval gates; implementation should remain gated.