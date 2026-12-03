# Pi Inline Images

* **Author:** tklu
* **Status:** Implementation authorized and present; core Windows workflow user-verified; macOS/fullscreen and release qualification pending
* **Date:** 2026-12-02
* **Predecessor:** [Approved concepts brief](../../concepts_brief.md)

## Overview

Build a separate Pi extension that displays model-supplied pictures inside the conversation in Windows Terminal and iTerm2 on macOS. A picture appears at its intended conversation position and scrolls with the surrounding text. The user should not need to open a separate image viewer to see it.

Keep pictures in the project's `__images__` folder and restore them at their recorded positions when the user reopens the saved conversation. Create image storage only when a picture first needs saving. Ordinary conversations without images must not create this folder or change ignore files.

The extension handles display and persistence, not image generation. Assume the model is capable of producing pictures. Showing or restoring a picture must not automatically send its bytes to the model. This does not remove any original generation interaction already in the conversation.

## The Problem

The intended workflow is to ask Pi to generate or show a picture, then see that picture among the conversation's text in the current terminal. Opening pictures elsewhere interrupts that reading flow. Losing pictures when reopening a conversation leaves part of the visible history unavailable.

The installed `pi-imgcat` offers rendering approaches worth reusing, but this design calls for a separate extension with project-local saved images and automatic restoration. The user will disable `pi-imgcat` when this extension is ready; this project must not modify or disable that installation during development.

The remaining uncertainty is whether Pi's supported extension interfaces can receive the supplied image, place it in the intended order, and restore it without duplication or adding image bytes to model input. Initial display alone does not establish that images remain aligned during scrolling and resizing. These requirements need source investigation and later terminal tests; they are not established capabilities.

## Goals

1. Display supplied pictures inline in Windows Terminal and iTerm2 on macOS, with readable text before and after each picture.
2. Keep pictures associated with their conversation positions during scrolling, redraw and terminal resizing, without duplicate images or overwritten text. Exact supported terminal versions and Pi display modes remain design decisions.
3. Save image bytes under `<project>/__images__` and project-relative references with the conversation so reopening it restores the pictures in the recorded order without another generation request.
4. Create no image folder or ignore-file changes for conversations without images.
5. In Git projects, preserve existing `.gitignore` contents and add `/__images__/` when needed, or create `.gitignore` with that rule when absent. Leave non-Git projects untouched. Warn if ignore handling fails without blocking image saving or display; do not untrack already-tracked files.
6. Do not automatically add displayed or restored image bytes to the model's conversation input.
7. Show readable placeholders for unavailable or invalid saved images rather than interrupting the rest of the conversation. Do not regenerate missing pictures automatically.
8. Keep storage and rendering work bounded and tied to the originating project and session. Reopening or switching sessions must not silently rebind images to the current working directory. Replacing a folder at the same path cannot be detected.
9. Keep the extension small by investigating existing Pi rendering and useful `pi-imgcat` parts before creating new machinery. Retain required license notices for copied code.

## Non-Goals

- Image generation, model capability changes, or provider setup.
- Apple Terminal support or additional terminal compatibility targets in this version.
- Automatically sending displayed images back to the model for visual inspection.
- Modifying the installed `pi-imgcat`, automatically disabling it, or supporting simultaneous operation with its tool registrations.
- Cloud synchronization, a database, automatic image cleanup, background repair, or a general-purpose storage framework.
- Automatically finding or regenerating missing images. Restoration requires the saved project images to remain available.
- Git repository management, untracking images, or rewriting repository history. An ignore rule is not a privacy or backup guarantee.
- A detached image overlay or an independent terminal renderer that bypasses Pi's layout ownership.

An agent-callable display tool accepting local file paths only is selected as the image handoff. URL fetching and data URI arguments are excluded from v1. Image creation happens elsewhere and saves a local file; this extension does not automatically capture arbitrary image-generation responses.

## Selected Decisions and Remaining Gates

- Timing decision: display each complete image as it becomes available, without waiting for the whole assistant response. Reliable image-ready events, ordering and duplicate prevention still need verification; do not silently substitute end-of-response display. Exact paragraph-level insertion was not selected.
- Placement decision: render images inside the display-tool result, following pi-imgcat. Persist the image reference in tool-result metadata, returning only text content to the model. Verify saved metadata is restored and excluded from model input. Separate image entries are not the selected architecture.
- Project-root decision: for a new session, use Pi's starting folder, even when it is a subfolder of a Git repository. Keep that session association stable when cwd changes. On reopening, use the saved original folder association rather than the current cwd. If that folder is unavailable, show placeholders; do not search for or rebind to a moved project.
- Display-mode decision: target regular and fullscreen modes. Regular mode is the supported v1 target subject to real-terminal testing; fullscreen is explicitly experimental and unverified unless independently tested. The user can manually test regular mode only. Unverified fullscreen behavior does not block v1 release; do not claim fullscreen qualification. Terminal minimum versions remain unresolved.
- Input-limit decision: maximum source size 20 MiB (20 × 1024 × 1024 bytes) and 25 megapixels (25,000,000 pixels); both apply before full decoding. Terminal previews are scaled down without changing saved original bytes. The profile below and Detailed Implementation §§3, 6–7 define the selected limits; exact saved-reference fields, scheduling and publication procedures remain prerequisite deliverables.
- Processing-isolation/profile decision: one active image-processing job, with a 15-second deadline for each decode or Sixel conversion stage; previews at most 60 columns by 40 rows, also constrained by available terminal space; 32 MiB retained preview cache. Use an extension-owned worker that can be terminated; invoke Pi's public image helper there, never falling back to Pi's UI thread. Cache eviction may trigger reload from saved files. These bounds do not cap total disk retention or guarantee a hard process-memory ceiling.
- Storage-failure decision: if saving fails, still display the image in the live session when rendering is possible, with a warning that it cannot be restored. Do not record a reference that claims a successfully saved image.
- Handoff/source decision: provide an agent-callable display tool accepting local file paths only in v1, following the tested pi-imgcat workflow. Image creation happens elsewhere and saves a file; the agent passes its path. No URL fetching, data URI arguments, or automatic capture of arbitrary generation responses. Return text confirmation, not image bytes, to the model. The user confirmed seeing the locally created PNG via installed pi-imgcat's Sixel path; this verifies initial display in the current terminal only, not scrolling, resizing, iTerm2 or restoration.
- Revised format decision: v1 accepts PNG and JPEG only. After inspecting Pi's public resize helper, the author explicitly reduced the earlier five-format target rather than add a decoder dependency or wait for a new Pi API. GIF, WebP and BMP input and first-frame extraction are out of scope for v1. Reject APNG to keep v1 still-image-only, as specified in Detailed Implementation §3. Bounded decoding and malformed-image handling still require verification.

## Technical Plan (Architecture)

This section records the selected architecture. Source-level and real-terminal verification described below remains required; no production code is authorized by this draft.

### Image handoff and conversation position

Register an agent-callable `show_image` tool accepting a local file path and an optional caption. The agent creates or obtains a file elsewhere, then calls this tool as soon as the complete image is available. The tool does not generate pictures, download URLs, accept data URIs or intercept provider responses. It cannot display an image before its producer saves a complete file and calls it.

Render the image inside that tool's result, following the selected pi-imgcat approach. The conversation position is the tool-result position, not an arbitrary position inside an assistant paragraph. Pi owns ordering, transcript layout and scroll handling. In parallel execution, visibility and ordering remain subject to Pi's tool-result delivery behaviour; this must be measured, not bypassed with a second renderer.

The user will disable pi-imgcat before enabling this extension for normal use. Development must not modify the installed package or disable it automatically. Check reuse provenance and preserve required MIT notices before copying its implementation.

### Data flow

```text
Image creation elsewhere -> completed local file
    -> agent calls show_image(path, caption?)
    -> bounded read and image validation
    -> capture originating session and project association
    -> save complete project copy + best-effort Git ignore handling
    -> return text content and byte-free namespaced display metadata
    -> tool-result renderer -> Pi-managed transcript component

Reopened saved tool result
    -> validate metadata and original project association
    -> bounded load from <original-project>/__images__
    -> same tool-result renderer (no tool re-execution)
```

### Responsibilities

- **Tool boundary:** validate arguments, read the supplied file, coordinate saving, and return text-only model content. A source-read or validation failure returns an actionable error. A save failure may still produce a live image with the selected warning.
- **Project image storage:** publish complete files under the captured project root, produce saved references and perform contained reads. Never overwrite unrelated files or delete the source image.
- **Git ignore handling:** detect whether the selected project is in Git, check effective exclusion and preserve existing ignore-file contents. This responsibility does not manage repository configuration or tracked files.
- **Display component and bounded loader:** resolve a saved reference or a live-only fallback, decode outside repeated render callbacks, and expose image rows to Pi's renderer. Reuse this path for live results and restored results rather than saving again during replay.

These are responsibility boundaries, not yet a decision to create four separate modules. Exact files and APIs belong in Detailed Implementation after source verification.

### Project and session association

For a new session, the project root is Pi's starting folder, including when started in a repository subfolder. Capture the root rather than recomputing it from a later working directory. Reopened sessions use their original saved association, not the directory from which they are reopened. Source lookup for tool arguments and project storage are distinct: a source may be outside the project while its persisted copy belongs to the captured project.

Persist sufficient association information with image results to resolve their project-relative image references against the original root. A reference does not grant permission to read arbitrary locations. If the original root disappears after a project move, show placeholders; there is no automatic search or relocation flow. Use the original saved folder and exact generated image filename, subject to containment and image validation. Show a placeholder if the folder or file is missing, invalid or unsafe. Replacing a folder at the same path cannot be detected. Do not add project identity markers, registries or other identity mechanisms.

Capture session ownership for pending reads, saves and conversion. Results finishing after a session change must not be attached to a different session. Establish cancellation and stale-completion handling using supported Pi APIs before implementing asynchronous work.

### Saved data and model separation

A successful result needs versioned, namespaced metadata containing the originating project association, project-relative image path, image type and optional caption. Conceptual fields are selected; exact field names, discriminants and runtime validation remain prerequisite deliverables. Store original image bytes in `__images__`, not Base64 data, Sixel sequences or rendered rows in the transcript. Treat filenames as generated identifiers rather than trusting source basenames.

Tool response content contains a short text confirmation or warning only. Image bytes must not enter that content or saved metadata. Persist byte-free display metadata under a unique agreed namespace in `details` for replay. Use Pi's supported `context` hook to remove only this extension's namespace from matching tool-result messages in the outgoing conversation projection, returning `{ messages: sanitizedMessages }`. Preserve original session records, other metadata, content, identifiers and ordering. This is an extra precaution, not guaranteed metadata exclusion: handler errors need not block a request, later handlers can reintroduce data, and custom transport/retry paths remain unqualified. Metadata is not inherently private. Original tool arguments may retain source paths and captions; the sanitizer does not erase those, prior remote context or an upstream generation tool's output.

The approved metadata-sanitization policy is defense in depth only. Exact namespace/schema and tool-result identification remain implementation prerequisites. See `../verification.md` for source evidence and unqualified paths; policy approval alone did not authorize implementation or probes; the author subsequently authorized both in separate steps.
Restoration reads existing metadata and saved bytes. It never calls the display tool again, appends duplicate results, rewrites ignore files, regenerates images or invokes the model. Unknown metadata versions, unsafe paths and unavailable or invalid images produce readable placeholders within the existing result.

### Storage and failure behaviour

Read and validate the source within limits before publishing a saved copy. Create `__images__` only for an image-bearing operation. Use collision-safe generated names and a complete-file publication procedure so restoration cannot read a partially written image. Publish the bytes before returning a successful persisted reference. A crash between saving and recording the result can leave an orphan file; tolerate it without automatic cleanup.

Restrict restored reads to the intended image directory. Reject traversal, absolute paths and symlink or junction escapes. Reject conflicting files or unsafe linked storage locations rather than overwriting them. Concurrent sessions must not overwrite each other's images.

If saving fails after a valid image was loaded, still render it in the current session when possible and warn that restoration is unavailable. Do not record a reference claiming a successful save. The live-only fallback must use bounded process-local state, not encode image bytes into saved tool metadata. If that state is gone on replay, show a placeholder. Exact fallback lookup and lifetime remain design work.

### Git handling

Before completing the first successful image save, make a best-effort attempt to ensure `/__images__/` is effectively ignored by the selected project's `.gitignore`. Preserve content, encoding and line endings; create the file if absent. Recognize Git worktrees and `.git` files, not only `.git` directories. For a selected root inside a larger repository, its own ignore file anchors the rule to that selected root.

Do not change ignore files in non-Git projects. Do not untrack already-tracked images. On failure, show a concise warning and continue saving/displaying; avoid repeating warnings during redraw or replay. An ignore rule does not provide access control or remove previously committed content.

### Rendering and support claims

Use Pi's native image pipeline for iTerm2 where it satisfies tool-result rendering. Investigate adapting pi-imgcat's Windows Sixel component within Pi's component/layout ownership. Do not write an independent terminal renderer, cursor manager or detached overlay. Verify that the adapted component obeys current Pi APIs; source reuse is not proof of scroll correctness.

Author-selected Windows dependency: reuse Windows PowerShell and its `Sixel` module, adapting the installed pi-imgcat path that displayed the test image. Do not install modules automatically. If the dependency is missing, provide an actionable message rather than silently claiming pixel rendering. Native-module discovery, bounded child output, cancellation, timeout, temporary-file cleanup and safe path passing must be specified in Detailed Implementation. A bundled JavaScript encoder is not selected.

Additional source evidence: installed `tool-execution.js`, `getRenderContext()`, supplies an `invalidate()` callback that invalidates the component and requests a UI render. Installed pi-tui `components/image.d.ts` exposes an `Image` constructor taking image bytes and MIME type, plus width/height options. These provide candidate asynchronous loading and direct native image rendering paths without adding image content to a tool result. They are source evidence, not terminal tests. `core/messages.js`, `convertToLlm()`, passes tool results through, so that function alone does not prove metadata is omitted from provider requests. Keep saved metadata byte-free and verify the provider boundary separately.

Decoder reuse investigation (author requested investigation before adding a dependency): the public `resizeImage()` export delegates to Photon's resize implementation. `image-resize-core.js` decodes with `PhotonImage.new_from_byteslice()` before inspecting decoded dimensions. If the image already fits the configured dimensions/size, it returns the original bytes and MIME unchanged. Public `ImageResizeOptions` provides maxWidth, maxHeight, maxBytes and jpegQuality, but no force-static conversion, frame selection or pre-decode pixel limit. Consequently this helper alone does not establish the earlier five-format/first-frame proposal or the remaining bounded-decoding requirement. Forcing artificial resizing is not an acceptable substitute. Internal Photon conversion helpers were found, but are not public package exports inspected here. No dependency was installed and no decoder runtime tests were run. The author subsequently chose PNG/JPEG-only input, superseding the five-format/first-frame requirement rather than adding a decoder dependency. This resolves that dependency choice, but pre-decode dimension checks and bounded processing still need a concrete implementation plan.

Regular mode is the supported v1 target subject to actual Windows Terminal and iTerm2 testing. Fullscreen is experimental and may ship unverified with that limitation clearly documented. Current evidence is limited to one locally generated PNG, shown through installed pi-imgcat's Sixel path and confirmed visible by the user. It proves neither this extension nor scroll, resize or restoration behaviour. Minimum terminal versions remain undecided pending capability and runtime evidence.

Decode and conversion must be bounded and must not run afresh on every redraw. Preserve aspect ratio, handle width changes, and use readable feedback when graphics are unavailable. Apply the selected limits in Selected Decisions and Remaining Gates and Detailed Implementation §§3, 6–7; concrete scheduling and cache-admission procedures remain prerequisite deliverables. Image files are retained project data; no automatic deletion is planned.

### Verification gates before implementation commitment

1. Inspect Pi's actual tool-result serialization, provider-input conversion and replay rendering, including whether custom renderers receive restored metadata and how asynchronous loading requests a redraw.
2. Confirm how Pi's native iTerm2 path receives an image when the tool content intentionally contains no image block. pi-imgcat's default pipeline cannot be assumed to provide that behaviour unchanged.
3. Establish tool-result placement and earliest supported display timing, including parallel tool execution, cancellation, reload and session changes.
4. Resolve the saved-reference schema, original-path validation, bounded live-only fallback and concrete scheduling/cache procedures within the selected resource limits with author approval.
5. In a separately authorized implementation/probe phase, test initial display, scroll away/back, width changes, tall/multiple images, restart/reopen and missing images. Verify provider payloads contain no display-added image bytes. Test save failures, Git ignore failures, storage escapes and concurrent saves.

If a required hook is absent, report the evidence and request a scope or integration decision. Do not silently add image bytes to model context or replace the selected tool-result placement with another architecture.

## Alternatives Considered

This section draws from the brief's Alternatives Weighed and the author's later drafting decisions. Items described as deferred or unselected are not claimed to have been explicitly rejected by the author.

### Live-session-only images

- **Benefit:** no saved image references or restoration loader.
- **Cost:** pictures disappear from reopened conversations.
- **Disposition:** rejected by author in favour of automatic restoration so saved chats retain their visible pictures. This supersedes the earlier live-only decision.

### Session-local or central image storage

- **Benefit:** avoids adding image files to the project and may simplify association with Pi sessions.
- **Cost:** images are separate from the user's project files and copying the project alone would omit them.
- **Disposition:** not selected; the author chose `<project>/__images__`. Under the later root decision, project means Pi's starting folder. The selected design still depends on Pi's separate saved session records; copying images alone does not copy the chat.

### Image bytes embedded in saved chat entries

- **Benefit:** a saved conversation could carry its image bytes without external image references.
- **Cost:** larger session files, duplicate storage if project copies also exist, and a greater need to keep bytes out of provider input.
- **Disposition:** not selected; the approved direction saves bytes in project files and references in tool-result metadata. Actual metadata persistence and model-input separation require verification.

### Separate display-only entries instead of tool-result rendering

- **Benefit:** Pi documents custom entries that stay out of model context; an image can have its own transcript component independent of a tool's presentation.
- **Cost:** a display-tool call plus an additional entry introduces two records and ordering/replay coordination.
- **Disposition:** the brief identified this as a candidate, not an approved architecture. During drafting, the author selected rendering inside the display-tool result, following pi-imgcat. Do not silently switch to separate entries if a required tool-rendering hook is missing; return for a decision.

### Context-bearing custom messages

- **Benefit:** a documented custom-message renderer can add visible conversation content.
- **Cost:** these messages participate in model context, while image display is intended to be separate from model image input.
- **Disposition:** not selected because the display-only requirement should not require context-bearing image messages.

### URL downloads and data URI tool arguments

- **Benefit:** directly accepts remote images or encoded bytes without requiring another producer to save a file.
- **Cost:** URLs add network access, tracking, redirects and bounded-download handling; data URIs enlarge tool arguments and may retain image bytes in session/model history. Both still require image validation and resource limits.
- **Disposition:** rejected by author for v1 in favour of the demonstrated local-file workflow. Image creation or retrieval elsewhere must provide a local file; our tool does not fetch or generate it.

### Automatic capture of provider-generated images or a producer integration hook

- **Benefit:** could avoid a separate display-tool call when a cooperating producer exposes completed image bytes.
- **Cost:** automatic capture depends on a provider/event payload not established in the inspected Pi interfaces; a producer hook needs a cooperating integration.
- **Disposition:** the author selected a display tool instead. This does not deny model generation capability; it defines the handoff the extension actually supports.

### Independent renderer or detached image overlay

- **Benefit:** apparent direct control over graphics protocol output and placement.
- **Cost:** competes with Pi's cursor, transcript, redraw and scrolling ownership, adding another rendering system.
- **Disposition:** excluded by the approved architecture. Reusing a Sixel component within Pi's renderer is distinct from bypassing Pi and writing an independent terminal UI.

### Separate live and restored rendering implementations

- **Benefit:** live rendering can use bytes already in memory, while restoration can be implemented independently later.
- **Cost:** duplicated layout, error and terminal behaviour makes the two paths diverge.
- **Disposition:** avoid in favour of a shared display component/loader with saved-file and bounded live-only inputs. The exact supported loading/redraw mechanism still requires source verification.

### Database, automatic cleanup and background repair

- **Benefit:** could manage retention, orphan files and recovery automatically.
- **Cost:** introduces state, deletion hazards and additional lifecycle work for a feature used by only some chats.
- **Disposition:** deferred as unnecessary complexity. Keep project files, tolerate possible orphan files and report failures. No automated deletion is authorized.

### Automatic relocation of moved projects

- **Benefit:** images might restore after moving a project without recreating its original path.
- **Cost:** searching or rebinding could resolve references against unrelated files and requires a relocation flow.
- **Disposition:** the author chose placeholders when the original project folder is unavailable. Neither searching nor rebinding is part of v1.

### Fullscreen qualification as a release requirement

- **Benefit:** both Pi display modes would have verified terminal behaviour before release.
- **Cost:** the user can manually test regular mode only, so this could block release without a fullscreen tester.
- **Disposition:** the author chose an experimental fullscreen target, with regular mode as the supported target subject to tests. Experimental is not a claim of verified fullscreen behaviour.

## Critical User Journeys

### CUJ 1: Show an image

- **Given:** a supported terminal, enabled extension, and a complete local PNG or JPEG.
- **When:** the agent calls `show_image` with the file path.
- **Then:** the tool result contains the image, the original is copied into the starting project's `__images__`, and the model receives only text confirmation. Scrolling and resizing preserve readable conversation order.

### CUJ 2: Reopen the conversation

- **Given:** a saved tool result and its original project image copy.
- **When:** Pi restores that result.
- **Then:** the renderer loads the saved file without invoking the tool or model again. Missing, invalid or unsafe references show placeholders. A moved project is not automatically rebound.

### CUJ 3: Saving fails

- **Given:** a valid, renderable image but an unwritable image directory.
- **When:** the display tool attempts to save it.
- **Then:** it still displays the image using bounded live-only state and warns that restoration is unavailable. Reopening after that state is gone shows a placeholder, not a false saved reference.

## Detailed Implementation Plan

The author subsequently authorized implementation. The sequence below records the design outline, not proof that every planned behavior is qualified. Resolve an unsupported required capability by returning evidence to the author; do not silently substitute architecture. No installed Pi or pi-imgcat files are to be changed.

### 1. Verify the supported integration before building the feature

Inspect the installed tool-definition types, tool-result/session serializer, restored tool component construction and provider serializers. Confirm that `details` survives session replay and custom `renderResult` receives it, that a direct native `Image` component works without image blocks in tool content, and that renderer context invalidation is safe across reload/session replacement. Confirm the public package import works from an extension-owned worker on both operating systems. Record evidence in `./docs/verification.md` rather than claiming source inspection proves runtime behaviour.

Provider metadata exclusion is not proven by `convertToLlm()`, which passes tool results through. Installed Pi 1.7.0's `pi-messages` transport can serialize `details` with the context. Source inspection supports a non-destructive `context` transform before provider conversion in the inspected SDK-created agent path; adopt namespace-only sanitization as an extra precaution, not a fail-closed confidentiality boundary. Verify preservation of original replay metadata and inspect relevant provider/retry/custom-transport paths; later capture synthetic outgoing requests in tests. No image bytes may appear in tool arguments, content or metadata. If supported APIs cannot meet the selected image-byte contract, stop before production implementation and seek a decision.

### Approved simple decisions and remaining verification

Keep the extension small. The completed investigations and Windows probes are recorded in [verification](../verification.md); do not repeat them merely because an earlier review requested investigation. Their results are narrow evidence, not full terminal or cross-platform qualification. The decisions below clarify the existing outline; the author subsequently authorized implementation separately.

- **Metadata:** Use one namespaced, versioned record containing either the saved reference or a process-local fallback key. Keep the existing root, generated relative path, MIME, dimensions and optional caption fields. Never include image bytes. Invalid records, unknown versions and lost fallback state show readable placeholders. Do not introduce a separate metadata framework.
- **Restoration:** Use the recorded original folder and exact generated filename, with the existing containment and link checks. No registry, identity marker, relocation or search. Replacing a folder at the same path cannot be detected under this policy.
- **Processing and cache:** Run one preparation job at a time with a small, fixed, bounded queue of lightweight references, not source buffers. Deduplicate pending work; when full, show a placeholder rather than growing the queue. Retain the agreed 20 MiB input, 25-megapixel, 15-second stage, 60×40-cell and 32 MiB retained-data limits. Use simple LRU eviction and release component-owned data as well as cache entries. Eviction must not itself trigger reloads or repeated redraw-driven retry loops. Cancel or discard obsolete work after resize, reload or session replacement. No configurable scheduler or general-purpose cache framework.
- **Saving:** Preserve source bytes. Use the simplest complete-file, no-overwrite publication procedure that passes platform tests; do not assume rename is safe. If safe saving is unavailable or fails, warn and display without saving when possible. Keep ignore updates best-effort and byte-preserving; on unsafe handling, warn with the manual rule and continue. No locking service or background cleanup system.
- **Integration:** Reuse the public Pi image API and the existing inspected Windows conversion approach, with bounded output and owned cleanup. Keep bytes out of tool content and saved metadata. Preserve the existing namespace-only outgoing-context sanitization precaution without claiming universal metadata confidentiality. Do not add a production decoder, independent renderer or generic worker framework.
- **Development:** Use development-only TypeScript checking and focused Vitest tests with `npm run typecheck` and `npm test`. Record actual versions during authorized setup. In addition to the files listed below, allow `vitest.config.ts`, test helpers under `tests/helpers/`, and `package-lock.json`. Do not modify installed Pi or pi-imgcat files.

**JPEG simplicity decision:** Accept JPEGs containing EXIF without interpreting that metadata or adding rotation/mirroring logic. Orientation correctness is not a v1 requirement. The reused Pi helper may apply its own orientation behavior; do not promise a particular orientation. Use dimensions read from prepared bytes for rendering and retain image validity, input/pixel and preview-size limits.
**Current evidence and remaining work:** Windows bundled-loader resolution, real Sixel conversion and focused automated checks pass. The user verified display, scrolling, narrowing/widening the terminal and restoration after quitting and restarting. The Show images control is unavailable in this Windows configuration, so visibility toggling was not tested. macOS/iTerm2, fullscreen, repeated-run memory/resource behavior and exhaustive cancellation/descendant cleanup remain unqualified. The checks are not a security-sandbox or universal provider-confidentiality guarantee. See [verification](../verification.md) for precise evidence and limits; unsupported required capabilities still return to the author rather than silently changing the architecture.

### 2. Package and registration — create `./package.json`, `./tsconfig.json`, `./index.ts`

- `package.json`: declare the Pi extension entry point and tested Pi peer dependencies; add type-check and test scripts. Reuse the public Pi image API, with no new production decoder dependency. Development tooling and its generated `./package-lock.json` must be included when dependencies are installed in an authorized implementation phase. Record exact versions then, not fabricated version pins.
- `tsconfig.json`: configure TypeScript checks for extension and test sources without requiring a production bundle.
- `index.ts`: register only the local-file `show_image` tool with required `source` and optional caption; no URL/data URI branches or manual command in v1. Reject non-file source schemes. Relative paths resolve against the tool call's cwd; storage uses the session's captured starting folder. Capture session ownership before asynchronous work. Show bounded loading feedback, then return text content and byte-free metadata. Register lifecycle cleanup without retaining stale UI context. Use the custom tool-result renderer, not separate appended image entries.

### 3. Shared contract and input validation — create `./src/image-contract.ts`

Define a namespaced version-1 result contract with the original absolute project root, a project-relative generated image path, PNG/JPEG MIME type, source dimensions, optional caption, and persistence state. Successful saved results contain no encoded image bytes, Sixel output or original source buffers. Live-only results identify process-local fallback state and explicitly mark restoration unavailable. Keep unknown-version handling fail-closed with a readable placeholder.

Validate exact PNG/JPEG signatures and bounded header structure before calling a decoder. Enforce 20 MiB and 25,000,000 pixels before full decode; reject zero, invalid or overflowing dimensions. Read at most the byte limit plus one, rather than relying only on a prior stat. Treat headers as limits, not proof of a valid image; decoding must still succeed. Keep v1 still-image-only: detect and reject APNG rather than passing animation through inadvertently. Reject GIF, WebP and BMP with a conversion-to-PNG/JPEG message.

### 4. File persistence and restoration — create `./src/image-store.ts`

Resolve and capture the starting root for new sessions; retain the originating association in saved result metadata for replay. Generate UUID filenames with a validated extension. Never use a source basename as the destination identifier. Retain original source bytes unchanged and never delete the source file.

Reject linked `__images__` directories and unsafe relative references. On restoration require the expected generated basename/path shape, resolve beneath the recorded image directory, reject symlink/junction escape and validate the opened file and limits again. Do not follow arbitrary stored paths or search other roots. Project/session records are not a security sandbox: loading an untrusted edited session still requires trust review. If containment cannot be established, show a placeholder.

Create the directory only for an accepted image. Publish a complete copy with exclusive creation under a temporary generated name followed by a no-overwrite publication strategy; test platform semantics rather than assuming rename never replaces a destination. Record the reference only after publication succeeds. Clean up this operation's temporary files on failure, never unrelated images. Tolerate orphan complete files after transcript failure; do not add cleanup services. Warn and continue live rendering after a save failure. Replay never writes files.

### 5. Git ignore handling — create `./src/git-ignore.ts`

Use bounded Git subprocesses to detect membership and effective exclusion from the selected root, including worktrees and nested starting folders. Do not assume `.git` is a directory. Update the selected root's `.gitignore`, not a guessed repository-global file. Append `/__images__/` only if needed; preserve existing bytes, line endings and an absent final newline correctly. Create a missing ignore file exclusively. Reject linked ignore targets rather than following them. Investigate byte-preserving append rather than replacing an existing file. Detect conflicts where possible; if an update cannot be made safely, avoid the write and warn with the rule for manual addition. This is best-effort handling, not a guarantee against arbitrary concurrent writers: an editor replacing the file may remove an appended rule. Do not introduce complex locking or claim that a pre-write recheck eliminates races. A warning must not prevent image saving/display. Do not alter Git config, tracked files or history. Do no ignore work during replay or image-free conversations.

### 6. Isolated preparation and Windows conversion — create `./src/image-processing.ts`, `./src/image-worker.mjs`

- `image-processing.ts`: own one active processing job and bounded scheduling; do not retain an unbounded queue of source buffers. Apply a 15-second deadline separately to decode and Sixel stages. Propagate cancellation and terminate owned work on timeout, reload or session replacement. Use safe argument/data passing, not path interpolation into executable script text. Temporary conversion files must be unique and cleaned in all outcomes. Bound subprocess output and keep image bytes out of diagnostic messages.
- `image-worker.mjs`: import the public Pi image helper and perform decode/resize off the UI thread after header validation. Bound the prepared raster by the selected preview size and actual cell dimensions, preserving aspect ratio. Its public-helper fallback may run synchronously inside this owned worker, never on Pi's main thread. Verify corrupt-image handling and output dimensions/MIME. Return only prepared display data to the extension, not to session storage.
- For iTerm2, use the direct Pi `Image` component with prepared PNG/JPEG data. For Windows, adapt the inspected PowerShell/Sixel path to convert the bounded preview. Require the module already installed; do not install it or relax execution policy automatically. Kill and reap the owned converter on timeout/cancellation. If the Sixel module is missing, show actionable setup feedback, not a pixel-rendering success claim. No new block-art fallback is required.

An owned worker provides interruption and responsiveness, not OS-level security containment or a hard native-memory ceiling. Pre-decode input/pixel limits remain mandatory.

### 7. Tool rendering and cache — create `./src/image-renderer.ts`

Build a Pi-owned component containing caption/status and the native or Sixel preview. Use `renderShell: self` only as supported by the verified tool component. Apply the image-visibility behavior established and approved by the prerequisite investigation; do not assume an unverified setting or API. Use the verified render-context invalidation callback after asynchronous loading; never reuse it after its owning runtime/session is replaced.

Limit previews to the available width and at most 60 columns by 40 rows. Cache keys include file identity and width-sensitive preparation inputs. Invalidate width-sensitive results on resize and cancel/discard stale preparations. Use the same loader/component for live display and replay. Enforce a 32 MiB retained preview/fallback-data budget, accounting for buffers and encoded strings rather than counting cache entries alone. Evict saved previews so they can reload later. If an unsaved live-only fallback is evicted, show a clear unavailable placeholder rather than silently persisting image bytes in the transcript. Active processing/transient allocations are additional to the retained-cache budget and must have their owned references released when processing completes, fails or is cancelled.

### 8. Tests — create `./tests/image-contract.test.ts`, `./tests/image-store.test.ts`, `./tests/git-ignore.test.ts`, `./tests/image-processing.test.ts`, `./tests/image-renderer.test.ts`, `./tests/extension.test.ts`

- `image-contract.test.ts`: valid PNG/JPEG, malformed headers, truncation, APNG rejection, unsupported formats, byte/pixel boundaries and arithmetic overflow.
- `image-store.test.ts`: first-image creation, no writes for image-free/replay paths, no overwrite/source deletion, concurrent saves, partial publication failure, disk/write failures, missing root/file, path traversal and link escapes. Use isolated temporary directories and record unavailable privilege-dependent link cases as skipped, not passed.
- `git-ignore.test.ts`: temporary Git repositories only; missing/existing ignore files, no final newline, CRLF/encoding preservation, broader rules/negations, nested roots, worktrees, tracked-image limitations, concurrent edits and nonblocking failures. Never change the user's repository during tests.
- `image-processing.test.ts`: one active job, bounded scheduling, timeout/cancellation, worker fallback isolation, module absence, converter output limits and temporary-file/child cleanup. Use controlled synthetic workers/processes where appropriate; separately test real conversion.
- `image-renderer.test.ts`: asynchronous load/invalidate, same live/replay reference, width changes, cache budget/eviction, placeholders, image visibility, stale completion and no writes from rendering.
- `extension.test.ts`: text-only tool content, byte-free metadata/arguments, successful serialization/replay, save-failure live fallback and original-root association. Test that the `context` transform removes only this extension's agreed namespace from matching outgoing tool results while original saved/replayed metadata, unrelated details, content and message order remain intact. Include fake-transport provider-boundary assertions, including the inspected pi-messages path, and document hook-error/later-handler limitations rather than claiming fail-closed exclusion. Do not rely solely on extension return-object tests.

Use synthetic fixtures generated by the tests rather than committing private pictures. No external image-generation services, network requests or provider credentials are needed for these tests.

### 9. Documentation and licensing — create `./README.md`, `./LICENSE`, `./THIRD_PARTY_NOTICES.md`, `./docs/verification.md`

- `README.md`: installation, local-file workflow, disabling pi-imgcat manually, starting-folder storage rule, restoration limits, original-file retention, Git policy, supported formats/limits, PowerShell/Sixel prerequisite, regular-mode testing and experimental fullscreen. Document that paths/captions may remain in chat history and an ignored directory is not confidential storage. Do not claim untested terminal versions.
- `LICENSE`: select and record this project's own license before publication; copying MIT code requires retaining its notice regardless of the new project's license. This is a publication decision, not a reason to guess the author's license.
- `THIRD_PARTY_NOTICES.md`: preserve notices for the exact pi-imgcat portions copied and inspect its comments for additional upstream attribution before copying. Keep installed packages unchanged.
- `docs/verification.md`: record tested Pi/terminal/PowerShell/module versions and distinguish source evidence, mocked tests and real-terminal observations. No untested fullscreen or iTerm2 pass claims.

### 10. Verification and release gates

Run type checks and the complete isolated test suite. Demonstrate the existing local RGB PNG workflow through the new extension. In regular mode on both terminals test PNG/JPEG, multiple/tall images, text before/after, scroll fully away/back, resize, reload, restart/reopen, missing images, original-root absence and current-cwd non-rebinding, unsupported graphics and module absence. Verify the save-failure warning and a placeholder after reopening that unsaved result. Capture synthetic provider requests to confirm no display-added image bytes. Test that reopening does not rewrite files or append duplicate results.

Fullscreen may remain experimental with untested cases explicitly listed. Regular-mode claims require actual corresponding terminal evidence; missing iTerm2 access is an incomplete qualification, not an automatic pass. No automatic changes to installed extensions are allowed. Disabling this extension must leave saved text readable and must not delete project images. New files are added only in an explicitly authorized implementation phase.

The author approved Overview and Goals, Technical Plan, Alternatives Considered and Detailed Implementation during drafting. This design is finalized for independent review, not production implementation. The publication-license choice remains open, and source/runtime prerequisites and exact low-level schema/publication details must be resolved before claiming implementation readiness. No production code has been written.
