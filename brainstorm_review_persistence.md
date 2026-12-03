# Persistence Brainstorm — Reviewer Reports and Traceability

Author: tklu  
Date: 2026-12-02

## Reviewer Status

All seven actual isolated reviewers completed their first dispatch in parallel. No retries were needed. Each reported required document inspection; the coordinator has not independently verified those reads. No runtime tests were performed. Prior `brainstorm_review.md` is preserved unchanged. Reports below are the complete delivered reports, with formatting normalized only. No memory/history retrieval was used.

| Reviewer | Status | Findings mapped to brief |
| --- | --- | --- |
| egm-design | completed | D1→A1; D2→A2; D3→A3; D4→A4; D5→A5; D6→A6 |
| egm-codebase-details | completed | CD-B1→A1,A7; CD-B2→A2; CD-B3→A3,A4,A7; CD-B4→A5,A6,A7 |
| egm-zoom-out | completed | ZO-1→Overview; ZO-2→A1; ZO-3→A2; ZO-4→A3,A4; ZO-5→A6; ZO-6→A5 |
| egm-comprehension | completed | UX-01→Overview,A1; UX-02→A2; UX-03→A3,A7; UX-04→A6; UX-05→A5 |
| egm-implementation-readiness | completed | IR-1→A1; IR-2→A2; IR-3→A3,A4,A7; IR-4→A6; IR-5→A5 |
| egm-structural | completed | S1→Overview; S2→A1,A3; S3→A2,A3; S4→A3,A4; S5→A6; S6→A5 |
| egm-inventive-catalyst | completed | IC-1→A3,A4,Alternatives; IC-2→A2,A3,A6; limitations→A1,A5 |

## Raw delivered reports

### egm-design

**Evidence:** Read both workspace documents, brainstorm skill instructions, and relevant Pi extension/TUI sections. All requested inputs were accessible. The approved hypothesis supersedes the briefs’ live-only exclusions. Runtime receipt, replay and terminal behavior remain unverified.

**D1 — Blocker | Integration / token economics**
Pi documents TUI-only custom entries (`extensions.md:1845–1863`), but that alone proves neither receipt of model image bytes nor correct placement during replay.
**Mitigation requirement:** Establish one supported payload, completion boundary and stable image identity; demonstrate ordered live insertion and restoration without duplicate entries or additional model-context content. Keep generation/providers and URL/file acquisition excluded.

**D2 — Major | Persistence / root stability**
Project-relative references do not identify their project root. Resolving against current cwd can select the wrong image after cwd changes, session switching or reopening elsewhere.
**Mitigation requirement:** Define and retain the originating root association per session/reference. Specify nested projects, worktrees, non-Git roots and relocated projects. Never silently reinterpret references against a different cwd.

**D3 — Major | Storage safety / consistency**
Saved bytes and chat entries are separate writes; crashes can leave dangling references or orphan files. References restored from session data are not inherently trusted.
**Mitigation requirement:** Publish completed image files before durable references, using collision-safe names and atomic publication. Restrict reads/writes to the intended `__images__` location, including symlink/junction checks. Missing, corrupt or inaccessible files need stable placeholders; restoration must not block chat.

**D4 — Major | Disk / memory economics**
Lazy creation does not bound accumulated storage or replay memory. Decoded memory scales with pixels, not compressed bytes.
**Mitigation requirement:** Set byte, pixel, concurrency and cache limits; load lazily outside redraw callbacks. Define a simple disk-full response and explicit retention ownership. Avoid automatic deletion that could break other sessions’ references.

**D5 — Major | Terminal lifecycle**
Pi supplies `Image` and owns rendering; neither establishes Windows Terminal/iTerm2 scrolling fidelity.
**Mitigation requirement:** Test restored and live images through resize, scroll-away/back and tall-image cases in selected modes. No second renderer.

**D6 — Major | Git privacy**
Ignore rules neither untrack files nor guarantee exclusion against later negations.
**Mitigation requirement:** Check effective exclusion, preserve existing content/line endings, append only when needed, handle `.git` files/worktrees, warn non-blockingly on failure, and leave non-Git projects untouched.

### egm-codebase-details

**Evidence:** Read both project artifacts, the complete brainstorm skill, and relevant Pi extension/TUI sections. The approved restoration update overrides the artifacts’ live-only exclusions. No source implementation, runtime, terminal, or Git behavior was tested.

All findings concern **Observability & Operational SRE Debuggability**.

- **CD-B1 — Blocker: Replay integration remains unproven.**
  **Evidence:** `docs/extensions.md`, “registerEntryRenderer,” documents TUI-only custom entries via `appendEntry`; it does not establish exact image insertion, immediate visibility, or asynchronous replay loading behavior.
  **Risk:** A saved reference can exist while restoration silently fails or changes ordering.
  **Requirement:** Before design commitment, demonstrate one documented path from received model bytes through saved entry to restored native `Image`, preserving order and unchanged model context. Distinguish receipt, persistence, resolution, decode, and rendering failures with short content-free reasons.
- **CD-B2 — Major: Root identity needs a deterministic contract.**
  **Evidence:** The approved update requires project-relative references; neither artifact defines their root binding.
  **Risk:** Launching from a subdirectory, changing cwd, switching sessions, or using a worktree resolves another image directory.
  **Requirement:** Define project-root selection and when it is captured/rebound. Test those transitions; show a concise “root unavailable/reference unresolved” placeholder instead of searching arbitrary directories.
- **CD-B3 — Major: Storage failures need safe, distinguishable outcomes.**
  **Evidence:** Brief A4 covers input bounds but not durable storage.
  **Risk:** Interrupted writes, missing/deleted bytes, malformed references, traversal, or symlink escapes cause broken replay or unintended reads.
  **Requirement:** Validate references and filesystem containment, bound reads/decoding, publish complete bytes before references, and provide bounded placeholders for missing/corrupt/unsupported images. Keep loading outside redraw callbacks; avoid logging bytes or sensitive paths. No storage framework is needed.
- **CD-B4 — Major: Git and terminal failures must remain independent.**
  **Evidence:** `tui.md` requires Pi-owned rendering and distinguishes terminal-owned regular-mode scrollback; compatibility is untested.
  **Requirement:** Test both named terminals, resize, scrolling and replay. Separately test Git worktrees, existing ignore rules, and unwritable `.gitignore`: preserve content, append `/__images__/` only when needed, warn without blocking display, never untrack files, and leave non-Git projects unchanged. Git-ignore failure must not be reported as image-rendering failure.

### egm-zoom-out

- **ZO-1 — Major | Contrarian / YAGNI & Code Minimization.** Restoration is approved, but the brief still explicitly excludes it (Overview, Non-goals, Staging). Treat those statements as superseded, not reasons to build live-only first. **Alternative:** one persisted image-reference path serving live display and replay; avoid separate restoration architecture.
- **ZO-2 — Blocker | Contrarian / YAGNI & Code Minimization.** Persisting references does not establish correct receipt, positioning, or replay. `docs/extensions.md`, “registerEntryRenderer,” documents model-context-free custom entries, but not an override for original assistant images. **Alternative:** prove one structured model-image payload through receipt, ordered entry insertion, and reopened-session rendering before expanding storage work. Do not rediscover images and append duplicates during replay.
- **ZO-3 — Major | Contrarian / YAGNI & Code Minimization.** Project-relative references become ambiguous if resolved against whichever cwd happens to be active after session switching. **Alternative:** define one stable project-root association per session and resolve against it; never silently rebase old references onto another project. Reject escaping references. Do not add a workspace-discovery framework.
- **ZO-4 — Major | Contrarian / YAGNI & Code Minimization.** Automatic restoration makes local bytes a durability dependency. A saved reference can outlive a failed write, deleted image, or moved project. **Alternative:** persist bytes before publishing the entry; show a concise placeholder for unavailable bytes. Create `__images__` only on first actual save. Bound ingestion and resident decoded images; defer garbage collectors, deduplication services, and background repair.
- **ZO-5 — Major | Contrarian / YAGNI & Code Minimization.** Ignore maintenance must not become repository management. **Alternative:** append `/__images__/` while preserving existing ignore content, creating the file only when necessary in Git projects. Warn nonblockingly on failure; never untrack existing files. Leave non-Git projects untouched.
- **ZO-6 — Major | Contrarian / YAGNI & Code Minimization.** Reuse native `Image` and entry rendering (`tui.md`, “Compose built-in components”); no independent graphics engine. Verify both terminals through scroll, resize, and replay before promising fidelity.

**Evidence/limitations:** Read both supplied artifacts and brainstorm instructions; inspected relevant extension/TUI sections. Local TypeScript reuse search found no matches; directory listing was denied. No runtime, terminal, native-source, history, or memory verification.

### egm-comprehension

All findings: **Dimension — UX & Developer Ergonomics**. Approved restoration scope overrides the documents’ live-only language.

**UX-01 — Major: Replay expectations contradict the brief.**
**Evidence:** `concepts_brief.md`, Overview, A2, Non-Goals and staging item 6 exclude restoration; `brainstorm_review.md` repeats that exclusion.
**Friction:** A reader cannot tell whether reopening a conversation restores images or leaves empty records.
**Requirement:** State that received bytes are saved lazily under project-root `__images__`, with project-relative references in saved chat entries. Reopening restores their original positions without new model requests, duplicate entries or model-context changes. Distinguish restoration from ordinary redraw.

**UX-02 — Major: “Project root” needs a predictable association rule.**
**Evidence:** Approved scope names project-root storage but supplies no root-selection or session-resolution rule.
**Friction:** Starting in a subdirectory, changing cwd, reopening elsewhere or switching sessions could show missing—or wrong-project—images.
**Requirement:** Define root selection, when association becomes fixed, and how saved references resolve after reopening or moving a project. Never silently reinterpret an old reference against an unrelated current cwd. Keep this one documented rule, not a configuration subsystem.

**UX-03 — Major: Missing bytes must not resemble lost conversation content.**
**Evidence:** Brief A4 covers generic failure feedback, not restoration/storage failures.
**Requirement:** Preserve text and image position using a compact placeholder that distinguishes missing/unreadable saved bytes from unsupported terminal graphics. Storage failure must explain that later restoration is unavailable; avoid repeated redraw notifications or automatic regeneration.

**UX-04 — Major: Git warnings must communicate limited protection.**
**Evidence:** Approved ignore policy.
**Requirement:** Preserve existing ignore content; append `/__images__/` only if needed or create the ignore file. Failure warns without blocking display. Never untrack files or modify non-Git projects. Do not imply ignored means private, especially for already-tracked images.

**UX-05 — Major: Restoration must preserve reading position.**
**Evidence:** `tui.md` anchors `rizmm`, `cyfly`; `extensions.md` `ragmf` documents context-free custom entries.
**Requirement:** Use Pi-owned rendering; test live/restored ordering, duplicate prevention, tall images, scroll-away/back and resize on both terminals without focus theft or unsolicited scrolling.

**Limitations:** Required documents inspected; no runtime, native implementation, writes, memory or history access. Terminal feasibility and root/replay APIs remain unverified.

### egm-implementation-readiness

**Evidence:** Read both project artifacts, the complete brainstorm skill, and relevant Pi 1.7.0 extension/TUI documentation. No required input was inaccessible. Findings below concern the approved restoration update; existing live-only statements are superseded. No runtime, terminal, Git, or filesystem behavior was tested.

All findings have dimension **Migration & Backward Compatibility**.

**IR-1 — Blocker: Replay feasibility is not established.**
**Hazard:** `extensions.md:1683–1685,1840–1863` documents persistent, context-free custom entries and their renderer—not proof of immediate insertion, restored placement, or asynchronous image loading.
**Requirement:** Gate architecture commitment on a minimal supported `appendEntry`/`registerEntryRenderer` probe covering live placement, restart, reload, and branch navigation without duplicate entries or model-context changes. Do not invent a separate replay subsystem unless evidence requires it.

**IR-2 — Major: Project-relative references need a stable root.**
**Hazard:** `extensions.md:1179–1181` defines `ctx.cwd` only as the current directory. Resolving saved references against a later cwd can load another project's bytes or lose images.
**Requirement:** Define project-root selection and session binding, including nested directories, worktrees, moved projects, and sessions opened elsewhere. Capture destination ownership before asynchronous work; session changes must not redirect pending writes.

**IR-3 — Major: Durable records introduce partial-write and version-skew risks.**
**Hazard:** A saved reference can outlive missing, corrupt, incomplete, or incompatible bytes. Replay can also encounter malicious paths.
**Requirement:** Specify a small versioned, namespaced entry schema; confined project-relative paths; lazy directory creation; atomic byte publication before reference persistence; bounded decoding; and readable missing/unknown-version placeholders. Disabling or downgrading the extension must leave chat text usable. No destructive migration or automatic image deletion is justified yet.

**IR-4 — Major: Git handling must remain additive and best-effort.**
**Hazard:** Ignore edits can damage existing rules or be mistaken for protection of already-tracked images.
**Requirement:** Preserve existing ignore content; append `/__images__/` only when needed, create an absent ignore file, warn nonblockingly on failure, never untrack files, and make no non-Git ignore changes.

**IR-5 — Major: Restored rendering still needs terminal qualification.**
**Requirement:** Test native `Image` live/restored scrolling and resize on both terminals; `tui.md:18,36,64` establishes renderer ownership and components, not compatibility guarantees.

### egm-structural

All findings concern **Long-Term Tech Debt & Maintainability**.

- **S1 — Major: Conflicting scope becomes implementation debt.**
  **Evidence:** `concepts_brief.md`, Overview, A2, Non-Goals and staging still prescribe live-only behavior; `brainstorm_review.md` repeats restoration exclusions. The supplied approved scope supersedes these.
  **Requirement:** Reconcile the brief around lazy project-root storage and automatic restoration; retain prior reports as historical evidence, not current requirements.
- **S2 — Major: “Simple replay” can duplicate persistent records.**
  **Evidence:** `extensions.md:1843–1862` documents display-only custom-entry rendering, but does not establish arbitrary insertion inside assistant content.
  **Requirement:** Separate receipt/persistence from rendering. Give records stable identity and a minimal versioned reference format. Restoration must render existing records without saving or appending again; specify text/image order, streaming completion, cancellation and repeated lifecycle handling.
- **S3 — Major: Relative references can silently resolve against another project.**
  **Evidence:** Approved scope requires project-relative references; the brief defines no root-binding contract.
  **Requirement:** Bind storage resolution to an explicit project root associated with the session, not whichever working directory happens to be active. Define nested repositories, worktrees, non-Git directories, root changes and moved sessions. Reject paths escaping the resolved image directory, including link-based escapes.
- **S4 — Major: File/reference consistency creates recovery obligations.**
  **Evidence:** A4 bounds memory but does not address persistent storage.
  **Requirement:** Validate and bound bytes/pixels before publishing; finalize files before committing references. Define collision/concurrent-write handling, disk-full behavior and missing/corrupt-file placeholders. Bound restoration I/O and memory; avoid decoding during redraw. Do not silently delete files potentially referenced by another session.
- **S5 — Major: Git housekeeping risks becoming repository management.**
  **Evidence:** Approved scope permits only necessary ignore creation/append.
  **Requirement:** Isolate this best-effort operation; preserve existing content and CRLF, avoid duplicate additions, never untrack files, and leave non-Git ignore files untouched. Failures warn without blocking display.
- **S6 — Major: Persistence does not prove display lifecycle correctness.**
  **Evidence:** `tui.md:18–44,64` assigns rendering/scroll ownership to Pi.
  **Requirement:** Reuse native `Image`; test restored and live images through resize and scroll-away/back on both terminals.

**Limitations:** Required documents and relevant API/TUI sections inspected; no runtime, source-implementation verification, writes, memory or history access.

### egm-inventive-catalyst

**No false compromise detected.** The approved persistence scope need not require a storage framework. The brief’s live-only exclusions are superseded, not architectural constraints.

**IC-1 — Conditional safeguard: persistence simplicity versus replay reliability**
**Severity:** Major
**Dimension:** Contradiction Elimination & Inventive Transforms
**Evidence:** Brief A2 flags persisted display entries; `extensions.md`, “registerEntryRenderer,” documents custom entries excluded from model context.
**Hypothesis:** Saving bytes and transcript references independently creates a failure window, not a reason to abandon restoration.
**Patterns:** **Extraction + Preliminary Action:** keep immutable bytes in lazily created project-root `__images__`; persist a small, versioned project-relative reference only after successful byte publication. Restore through the same bounded validation/loading path used for live display; never decode during redraw. Use generated filenames, reject absolute/traversing references, and enforce resolved-path containment, including symlinks/junctions.
**Secondary trade-offs:** Interrupted publication can leave orphan files; containment checks and schema compatibility require maintenance. Do not introduce automatic garbage collection without a demonstrated need.
**IFR:** One display record and one local image, replayable without model-context changes.

**IC-2 — Conditional safeguard: stable replay versus changing execution context**
**Severity:** Major
**Dimension:** Contradiction Elimination & Inventive Transforms
**Evidence:** Approved scope requires project-relative references; the brief does not define project-root/session-cwd ownership.
**Hypothesis:** Resolving against whichever cwd is current can display the wrong file or write into another project.
**Patterns:** **Segmentation + Beforehand Cushioning:** define one project-root binding per active session; capture it for asynchronous work and discard stale session results. Missing, unsafe, corrupt, or unsupported images become bounded placeholders, not searches elsewhere. Keep Git handling separate: preserve existing ignore content; append `/__images__/` only when needed, create the ignore file when absent, warn nonblockingly on failure, and never untrack files or modify non-Git projects.
**Secondary trade-offs:** Moved projects need a clear root-rebinding rule; ignored or deleted bytes cannot be reconstructed.
**IFR:** Restoration stays local and predictable despite cwd changes.

**Limitations:** Documentation-only inspection; no runtime/source verification. Native `Image` and Pi-owned rendering remain mandatory candidates, not proven Windows Terminal/iTerm2 compatibility. Receipt, ordering, and terminal lifecycle feasibility remain gates. URL/file ingress and generation/provider design remain unselected/excluded respectively.
