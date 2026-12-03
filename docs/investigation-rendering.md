Source s20 [label (517 B): invoke_subagent:#call_2d0d2f7860…] in order, bytes 0-7690 of 7690:
**Source investigation only; incomplete qualification.** Read the design fully (332 lines). No edits, probes, installs, history access or additional agents. Required full readings of `extensions.md`, `tui.md`, and `sdk.md` were not completed, so the observations below are **implementation-source evidence, not a supported-extension API or runtime compatibility determination**.

### 1. Native iTerm2 preparation does not imply main-thread decoding

**Verified source:**
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/dist/components/image.js`, lines 36–126: `Image` accepts Base64, MIME, theme, options, and optional dimensions. Without supplied dimensions, construction synchronously calls `getImageDimensions()`. `render(width)` caches rows by width; `invalidate()` clears that cache.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/dist/terminal-image.js`, lines 457–476: PNG/JPEG dimension readers synchronously allocate decoded Base64 buffers.
- Same absolute file, lines 583–624: `renderImage()` calculates cell layout and, for iTerm2, calls `encodeITerm2()` with the prepared data and cell width. **This branch does not invoke Photon or resize the raster.** Terminal-side display scaling is distinct from extension-side raster resizing.

**Prepared artifact:** Base64 PNG/JPEG plus correct pixel dimensions can cross from preparation into the native component. Supplying dimensions avoids its constructor’s dimension parsing. Main-thread layout and escape-sequence/string construction remain; a requirement for *zero main-thread work* would be impossible with this component, but off-main-thread **raster decoding/resizing** is not contradicted by this path.

**Cache caveat:** `Image` retains its source Base64 and cached rendered lines. The extension’s 32 MiB accounting must include retained component references and sequences, not merely its own preview-map entries. Evicting a map entry alone does not release a component’s data.

### 2. Public resize helper is usable in principle, but termination ownership needs verification

**Verified source and signature:**
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/package.json`, lines 1–22: package **1.7.0**, ESM root export; no public `./utils/...` export.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/index.js`, line 50: exports `resizeImage`.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/utils/image-resize.d.ts`, lines 1–9:
  ```ts
  resizeImage(
    inputBytes: Uint8Array,
    mimeType: string,
    options?: ImageResizeOptions
  ): Promise<ResizedImage | null>
  ```

Candidate import:
```js
import { resizeImage } from "@earendil-works/pi-coding-agent";
```
Actual resolution from an installed extension-owned `.mjs` worker remains untested.

`C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/utils/image-resize.js`, lines 14–58, 68–89: the helper starts **another worker**, copies/transfers input, awaits termination in `finally`, and falls back to in-process execution on worker failure. Calling it inside the extension-owned worker keeps that fallback off Pi’s UI thread.

**Major prerequisite:** The public signature supplies neither cancellation nor a worker handle. Verify what happens to its nested worker when the extension terminates the outer worker; the inspected helper alone does not establish complete timeout cleanup. The implementation explicitly warns about overlapping worker shutdown on macOS/Node 24.

### 3. Resize results need orientation and size semantics handled explicitly

`C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/utils/image-resize-core.js`, lines 37–64, 75–137:

- Photon fully decodes before checking dimensions.
- EXIF orientation is applied before reporting dimensions.
- An already-fitting image returns **original bytes**, even though reported dimensions came from the orientation-adjusted image.
- Resized output may be PNG **or JPEG**, whichever candidate fits.
- `maxBytes` measures **Base64 encoded length**, not raw file bytes.
- Corrupt/unsupported decoding and exhausted encoding attempts can yield `null`.

**Major prerequisite:** Define an EXIF-orientation policy and verify prepared dimensions agree with what the terminal displays, especially for the original-byte return path. Do not equate reported dimensions with guaranteed normalized output bytes. Header validation remains necessary before invoking Photon.

### 4. Windows Sixel reuse requires substantial process hardening

Installed **pi-imgcat 0.3.6-1**:
`C:/TechemTools/Programme/Pi/npm/node_modules/pi-imgcat/package.json`, lines 1–3.

`C:/TechemTools/Programme/Pi/npm/node_modules/pi-imgcat/index.ts`:
- Lines 198–223, `runPowerShell()`: spawns `powershell -NoProfile -EncodedCommand`; 120-second timeout; accumulates stdout with a 128 MiB **string-length check**. It does not terminate on output overflow, drain/report stderr, or check exit status. Timeout resolves before confirmed process closure.
- Lines 241–306, `convertToSixel()`: synchronous temp-file operations surround asynchronous PowerShell work. GDI+ decodes, repeatedly halves large images, bicubic-resizes into 24-bit BMP, then executes:
  ```powershell
  Import-Module Sixel -ErrorAction Stop
  ConvertTo-Sixel -Path $out -Protocol Sixel -Force
  ```
  Cleanup is best effort.
- Lines 161–176: `ensureCompleteSixelSequence()` removes newlines and wraps output; this is **not validation that stdout is exclusively a valid Sixel payload**.

These paths cannot be reused unchanged for the approved 15-second deadline, numerical byte limits, cancellation/reaping and actionable dependency failures. No installed Sixel module version or module-license evidence was established.

### 5. Existing Sixel component is fixed-layout, not resize-aware

`C:/TechemTools/Programme/Pi/npm/node_modules/pi-imgcat/index.ts`, lines 169–189, 225–239, 433–478:

- `SixelImageComponent.render(_width)` ignores component width.
- Prepared rows and sequence are immutable; `invalidate()` does nothing.
- Target sizing uses `process.stdout.columns`, up to 120 columns and 80 rows—not the approved available-component width and 60×40 limit.
- Rendering reserves blank rows and appends cursor-up plus a Kitty-shaped marker and Sixel sequence.

**Major prerequisite:** Adaptation needs width-keyed asynchronous preparation and stale-result rejection. The marker/layout technique is evidence of existing implementation, **not proof** of Pi-owned scrolling, cropping or resize correctness.

### 6. Licensing provenance remains partially unresolved

`C:/TechemTools/Programme/Pi/npm/node_modules/pi-imgcat/LICENSE`, lines 1–21: MIT, copyright **2026 GelArria**, notice retention required.

`C:/TechemTools/Programme/Pi/npm/node_modules/pi-imgcat/index.ts`, lines 16 and 153–155: Sixel helpers attributed to **pi-image-tools 1.4.0, MIT, MasuRii**. Obtain the actual upstream notice before copying; pi-imgcat’s GelArria notice alone does not resolve that additional attribution.

**Remaining qualification:** full required documentation, pi-tui root export/signature verification, worker package-resolution behavior, nested-worker termination, terminal orientation handling, and actual Sixel dependency version/license. No impossible off-UI-thread raster-processing invariant was established; complete process cleanup and cache-budget compliance remain unproven.