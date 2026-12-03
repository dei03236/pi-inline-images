# Inline Images — Concepts Brief

* **Author:** tklu
* **Date:** 2026-12-02

## Overview

A simple display-only Pi extension shows model-supplied images at the current conversation position, scrolling with surrounding text in Windows Terminal and iTerm2 on macOS. Assume a capable model; image generation and provider setup are not part of this feature.

**User-approved scope change:** automatic restoration replaces the earlier live-session-only decision. On the first image, lazily create `<project>/__images__`, save image bytes there, and store project-relative references in saved chat entries so reopening the conversation restores images. The selected location is the project root, for example `C:/Projects/my-app/__images__`, not a session directory or central cache. Most chats contain no images and should create no image storage or ignore-file changes.

## Implementation direction clarified after review

- Build a separate extension; do not modify the installed `pi-imgcat` package.
- Borrow useful rendering approaches or code from installed `pi-imgcat` 0.3.6-1, retaining required MIT copyright and license notices for copied code.
- The user will disable `pi-imgcat` when this extension is ready. Simultaneous operation and tool-name coexistence are not requirements; do not disable it automatically during development.
- Displaying or restoring an image must not automatically send image bytes into the model conversation. The user accepted that a visible image does not guarantee the model can inspect its visual details. This does not remove any original image-generation interaction already present in the conversation.
- Parent source inspection found a `show_image` tool, native Pi image rendering for iTerm2, and a custom Sixel component for Windows. These are reuse candidates, not verified scroll/resize/restoration guarantees.
- This clarification was added after the persistence review; reviewers have not assessed the installed `pi-imgcat` source as a reuse candidate.

This is an updated brainstorm, not implementation approval or a verified architecture. Historical findings remain in `brainstorm_review.md`; full newly delivered reports, reviewer statuses and finding-to-section traceability are in [brainstorm_review_persistence.md](brainstorm_review_persistence.md).

## Analysis

### A1 — Blocker: prove receipt, placement and replay together

Reviewers report that Pi 1.7.0 `docs/extensions.md`, “registerEntryRenderer” (approximately lines 1840–1863), documents persisted, display-only custom entries using `appendEntry` and `registerEntryRenderer`. This is a candidate integration, not proof that arbitrary assistant image content can be intercepted or inserted at the required position. Custom messages that enter model context are not interchangeable with display-only entries.

Define one structured model-image payload, stable identity, completion boundary and text/image ordering. Demonstrate receipt → save → display entry → reopened display without added model context, new model requests or duplicate records. Replay must render existing entries, not save or append them again. Check cancellation, repeated lifecycle events, reload, session switching and branch navigation. Whether appending an entry satisfies “current position,” rather than inserting inside an assistant message, remains unresolved. Do not silently substitute Markdown link scanning, file input or URL fetching for the missing receipt contract.

### A2 — Major: bind references to a stable project and session

A relative path alone cannot identify its project. Reviewers cite `extensions.md:1179–1181` for `ctx.cwd` as the current directory, not an enduring root identity. Root selection and durable session association therefore need an explicit rule before design approval.

The required invariant is that changing cwd or switching sessions cannot redirect reads or pending writes into another project. Capture originating session/root ownership for asynchronous work and discard stale results. Define behavior for startup in a subdirectory, nested repositories, Git worktrees, non-Git projects, reopened sessions launched elsewhere, and moved projects. Do not search arbitrary directories or silently rebase references against current cwd. A moved project may need explicit rebinding; the mechanism remains undecided. Keep this one association rule, not a workspace discovery framework.

### A3 — Major: make bytes and references consistent without a database

Candidate sequence: validate bounded image data; lazily create the chosen folder; publish a complete file with a collision-safe generated name; then persist a small, namespaced, versioned reference entry. Atomic file publication avoids exposing partial bytes, but does not make file and transcript writes one transaction. A crash can leave an orphan file; tolerate that rather than adding automatic repair or garbage collection now.

Treat restored references as untrusted. Reject absolute paths, traversal and escapes from the intended image directory, including symlink/junction redirection. Define collision/concurrent-writer handling and safe behavior when `__images__` already exists as a file or link. Do not overwrite unrelated user files. Missing, unreadable, corrupt, unsafe or unknown-version images get bounded placeholders at their recorded position; never regenerate or search elsewhere automatically. Extension disable/downgrade must leave chat text usable.

### A4 — Major: bound work, not just compressed bytes

Specify byte, decoded-pixel, display-height, concurrent-load and resident-cache limits before implementation. Load and decode outside redraw callbacks and restore lazily rather than loading an entire image history at startup. Lazy folder creation alone does not bound disk accumulation. Document retained files as user-owned project data, with no silent deletion of files another session may reference. Define a simple disk-full/write-failure response, including whether live display can continue without persistence and an explicit warning that restoration is unavailable. That fallback policy is proposed, not yet selected.

### A5 — Major: native rendering is required, terminal behavior is unproven

Reviewers cite `docs/tui.md:18–44,64`: reuse Pi's native `Image` and renderer ownership; do not build a second renderer or emit raw image escape sequences. These source claims do not establish Windows Terminal/iTerm2 protocol compatibility or scrollback fidelity.

Required future checks cover live and restored text/image/text ordering, repeated redraw, streaming, narrow/wide resize, tall images, multiple images, scroll away/back, unsupported graphics and corrupt images on both named terminals. Preserve reading position and focus; avoid duplicated, displaced or stale images and overwritten text. Decide regular/fullscreen support explicitly, since regular-mode scrollback belongs to the terminal. Native source and runtime behavior have not been verified.

### A6 — Major: approved Git policy is additive and best-effort

Only in Git projects, preserve existing `.gitignore` and append `/__images__/` if needed; create `.gitignore` containing that rule if absent. Leave Git configuration and ignore files untouched in non-Git projects. Ignore update failure warns but must not prevent image saving or display. Ignoring does not untrack already-tracked files, guarantee privacy or replace backups.

Define “needed” using effective exclusion rather than only an exact string search, accounting for existing broader rules and negations. Preserve existing content, encoding and line endings, handling an absent final newline and concurrent edits without destructive rewrites. Recognize `.git` files/worktrees rather than assuming `.git` is a directory. Clarify project-root versus repository-root rule placement for nested projects; `/__images__/` is anchored to its ignore-file directory. Test existing ignore rules, already-tracked images, unwritable/missing ignore files and linked ignore paths. Do not untrack files, rewrite repository history or manage repository settings.

### A7 — Major: distinguish failures without noisy diagnostics

Use compact, actionable placeholders and warnings distinguishing receipt, storage, root resolution, decode and terminal capability failures. Git warnings must not masquerade as rendering failure. Warn once per relevant failure rather than on every redraw. Never log image bytes or unnecessary sensitive paths. Missing saved bytes must not resemble lost conversation text; storage failures must say when later restoration cannot work.

### Evidence and inventive synthesis

All seven isolated reviewers returned complete delivered reports and reported reading the required artifacts, brainstorm skill and relevant installed Pi extension/TUI sections. The coordinator has not independently verified those reads. One lens could not list the workspace; its documentation review completed, but local reuse discovery is limited. No terminal tests, implementation-source verification, Git experiments or filesystem behavior tests were performed. Documentation evidence establishes candidate APIs and ownership boundaries; the proposed storage sequence, root contract and runtime outcomes remain design hypotheses.

No unavoidable contradiction was identified. The inventive suggestion is to separate immutable local bytes from the small transcript reference, publish bytes before references, and reuse one bounded loader for live display and restoration. This trades a small schema and possible orphan files for avoiding a storage framework. Bind asynchronous work to session/root ownership rather than adding global directory discovery. The desired result is one local image and one display record at the intended position, with Pi owning layout and no model-context change.

## Goals vs Non-Goals

**In-scope goals**

- Display model-supplied images inline in Windows Terminal and iTerm2/macOS, scrolling with conversation text.
- Automatic restoration from lazy project-root `__images__` storage and project-relative saved chat-entry references.
- Stable session/project association, bounded loading and safe missing-image behavior.
- Approved additive Git-ignore handling, with nonblocking warnings on failure.
- No storage or ignore mutation for image-free chats.

**Out-of-scope non-goals**

- Image generation, provider configuration or changes to model capability.
- URL or local-file input interfaces: these remain **unselected**, not implied by internal saved-file reads.
- A second graphics engine, detached overlays, raw terminal writes or private-layout patches.
- Cloud synchronization, a database, storage services, automatic garbage collection, deduplication services, background repair or repository management.
- Regenerating missing images or promising restoration when project image bytes were deleted, omitted from transfer or never saved.

Restoration is explicitly **not** a non-goal. Earlier live-only exclusions are historical and superseded.

## Alternatives Weighed

- **Live-only display:** superseded by the user's explicit selection of automatic restoration; not the current delivery target.
- **Session-local or central image cache:** not selected; the user selected project-root `__images__`.
- **Inline image bytes in every saved chat entry:** not selected; approved direction stores bytes separately with project-relative references. Actual Pi serialization behavior still needs checking.
- **Context-bearing custom messages:** unsuitable for display-only additions if they alter model context; test the documented TUI-only custom-entry route instead.
- **Independent terminal renderer:** rejected as a design direction because Pi owns rendering and its TUI guidance prohibits a second renderer.
- **Separate live and replay implementations:** avoid if one reference renderer/loader can serve both; the shared path still needs proof.
- **Database, automatic cleanup or background recovery:** deferred as unnecessary complexity; tolerate bounded failure feedback and possible orphan files first.
- **URL fetching, local-file commands or Markdown image discovery:** not selected; do not use them to bypass the unresolved model-image receipt contract.

## Key Decisions & Staging for Next Steps

1. Carry forward the approved restoration scope, project-root location and Git policy, replacing all live-only requirements. Preserve historical reports without treating them as current scope.
2. Before design approval, specify the supported payload and exact placement semantics, root selection/session binding, move/rebinding behavior, reference schema, bounds and write-failure fallback. These remain open, not tacit approvals.
3. As a separately authorized feasibility step, prove the smallest documented receipt/save/entry/reopen path with unchanged model context, stable ordering and no replay duplication. Test session changes and stale asynchronous completion.
4. Separately qualify native `Image` behavior on both terminals using A5's resize/scroll/replay cases. Unsupported capability must degrade to readable feedback, not another renderer.
5. Then test storage containment, partial writes, missing/corrupt files, concurrency, Git worktrees, effective ignore rules and nonblocking ignore failures. Do not add a storage framework to avoid deciding these boundaries.
6. Obtain user alignment before formal design or implementation. This brainstorm created only Markdown artifacts: no implementation, installs, project `.gitignore` modifications or actual `__images__` creation.
