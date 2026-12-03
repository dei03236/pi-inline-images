# pi-inline-images

Experimental Pi extension for showing local PNG/JPEG images inline, with project-local copies for restoration.

**Not release-qualified.** Automated tests and Windows loader/converter checks pass. The user verified image display, scrolling, narrowing/widening the terminal, and restoration after quitting and restarting in their Windows test. Pi hides its Show images setting in this Windows configuration, so visibility toggling was not tested. Fullscreen and macOS remain unverified. See [verification](docs/verification.md) for evidence and limitations.

## Requirements

- Pi 1.7.0 is the tested host version; other versions are not qualified.
- Windows Terminal plus the already-installed PowerShell Sixel module, or iTerm2 on macOS (untested).
- No additional production npm package or image decoder is bundled. Pi provides its public image helper and TUI APIs.
- TypeScript, Vitest and Node types are development-only.

The extension does not install Sixel, change PowerShell execution policy, or modify Pi/pi-imgcat.

## Temporary interactive test

Start a **separate Windows Terminal tab**, then run from this project:

```powershell
pi --no-extensions -e .\index.ts --tui-mode regular
```

This loads the local extension for that process and disables automatic loading of other extensions, avoiding a competing image tool. It does not uninstall or change their configuration. It is not complete isolation: your normal settings, model configuration and other resources may still apply.

Ask Pi:

> Use show_image to display the local file C:/path/to/a/test-picture.png with caption "Inline image test".

Replace the path with an existing non-sensitive still PNG or JPEG. The local tool does not send image bytes as tool-result content. The surrounding Pi conversation may still make model requests, and paths/captions may remain in history. JPEG EXIF metadata is accepted; rotation and mirroring are not managed by this extension.

Check the following:

1. One image appears next to its caption, without a duplicate or an external viewer.
2. Scroll away and back: image placement remains aligned with surrounding text.
3. Narrow and widen the terminal: the preview remains bounded and does not overwrite text.
4. Toggle Pi's image visibility: pixels hide and return without stale callbacks or repeated work.
5. Exit Pi, then reopen the same saved conversation:
   ```powershell
   pi --no-extensions -e .\index.ts --tui-mode regular --continue
   ```
   Confirm restoration without asking the model to regenerate or show the image again.
6. In a separate disposable conversation, remove its saved test copy and reopen it: expect an unavailable placeholder, not a crash or regeneration.

Use regular mode first. Fullscreen is experimental. Do not treat successful conversion tests as proof of terminal rendering or macOS support.

For macOS, the equivalent temporary load command is:

```sh
pi --no-extensions -e ./index.ts --tui-mode regular
```

Use iTerm2. This command is a test procedure, not a claim that macOS has passed.

## Storage and privacy

- Only local files are supported; no URL or data-URI downloads.
- Still PNG/JPEG only, at most 20 MiB and 25 megapixels. APNG is rejected. JPEG EXIF metadata is not interpreted; orientation is not guaranteed.
- The first saved image creates `__images__` beneath the conversation's original starting folder. Original source bytes are retained unchanged; source files are never intentionally deleted.
- Saved references use generated filenames. Replay uses the original folder, not the current working directory. There is no relocation, folder registry or identity marker; replacing a folder at the same path cannot be detected.
- Missing, invalid or unsafe references show placeholders. Untrusted edited sessions require trust review; containment checks are not a security sandbox.
- Git ignore handling is best-effort. If automatic handling fails, add `/__images__/` to that starting folder's `.gitignore` manually. Already-tracked images remain tracked. An ignored directory is not confidential storage.
- Save failures may permit process-local display only. Such images cannot be restored after shutdown and can become unavailable after eviction.
- Image metadata contains no encoded image bytes. Outgoing context sanitization removes this extension's namespace from matching tool results, but is not a universal confidentiality boundary for all hooks/transports.

## Development

```powershell
npm run typecheck
npm test
```

On Windows, the test suite includes a real PowerShell/Sixel conversion test requiring the module above. That test is skipped on other operating systems; a skip is not a platform pass. Synthetic subprocess tests cover output bounds, timeout and cancellation separately.

No project publication license has been selected. Do not publish until licensing and the remaining upstream notice in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) are resolved.
