Source s21 [label (517 B): invoke_subagent:#call_2d0d2f7860…] in order, bytes 0-6113 of 6113:
**Critical result: `details` is not universally excluded from wire requests.** Installed `pi-messages` serializes the whole context. Byte-free metadata remains essential.

Versions verified from each absolute package’s `package.json:1–3`: `pi-coding-agent`, `pi-ai`, and `pi-tui` are **1.7.0**.

### Major — Provider-wide metadata exclusion is false

Affected design: `C:/TechemTools/Projekte/personal/pi-inline-images/docs/designs/pi-inline-images.md`, “Saved data and model separation” and Detailed Implementation §1. These correctly describe exclusion as a prerequisite, not an established guarantee; the investigation now identifies an exception.

Evidence:
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/messages.js:82–143`, `convertToLlm()`: tool results return unchanged.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/pi-messages.js:248–277`, `stream()`: constructs `{model, context, options}`, optionally replaces it through `onPayload`, and sends `JSON.stringify(payload)` to `/messages`.

Consequently, a JSON-compatible tool-result `details` property surviving into that context **is serialized to the Pi Messages endpoint** unless an intervening transformation removes it. This proves transport exposure, **not** that a remote model consumes it; server-side forwarding was not inspected.

The approved byte-free metadata policy prevents this path from transmitting **image bytes**, but does not prevent transmitting original-root associations, relative paths, captions, or fallback identifiers. “Private display metadata” must not imply a confidentiality boundary.

### Verified provider conversion branches

The following serializers explicitly build tool outputs from `content` and selected identifiers/status fields; the examined branches do not serialize `details`:

| Absolute source | Verified branch |
|---|---|
| `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/anthropic-messages.js:1134–1141` | `convertToolResult()`: `tool_use_id`, converted content, `is_error`. |
| `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/bedrock-converse-stream.js:911–937` | Builds `toolResult` from call ID, content, status; error images also originate in content. |
| `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/google-shared.js:290–340` | Extracts text/images from content into function responses and optional image turns. |
| `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/openai-completions.js:1003–1050` | Constructs tool text and optional user image blocks from content. |
| `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/openai-responses-shared.js:335–352` | Constructs function/custom-tool output using `convertToolResultOutput(model, msg.content)`. |

**Limit:** These are verified conversion branches, not complete end-to-end proofs for every installed family, transport callback, or custom provider. Azure/Codex delegation, Mistral’s `toChatMessages()`, all content-converter helpers, and request mutation hooks still require complete tracing. `pi-ai/dist/types.d.ts:20–21` explicitly permits custom API strings in addition to the ten built-in chat API families.

### Persistence and restored rendering: supporting source evidence

- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/types.d.ts:447–457`: `ToolResultMessage<TDetails>` separates `(TextContent | ImageContent)[]` content from optional JSON-represented `details`. It is not a render-only transport type.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/session-manager.js:852–861`, `appendMessage()`: stores the supplied message without field projection. Persistence uses `JSON.stringify(entry)` at lines 774 and 826; parsing uses `JSON.parse` at lines 98 and 320.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/interactive-mode.js:3471–3477`: reconstructed tool results match pending components by `toolCallId` and call `component.updateResult(message)`.
- `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/modes/interactive/components/tool-execution.js:257`: custom result renderer receives `{content: this.result.content, details: this.result.details}`.

These support metadata persistence and renderer delivery for matched restored results. They do not prove every replay/migration/compaction path or restoration without the relevant tool registration.

### Direct native image: independent of tool content

`C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-tui/dist/components/image.js:25–42,52–100`:

- `Image` accepts Base64 data, MIME, theme, options, and optional dimensions directly.
- `render()` passes its own data to terminal `renderImage()` and produces component rows.
- This examined path does not construct agent messages, modify tool-result content, or invoke provider requests.

Thus **direct component construction does not inherently require an image block in tool content**. This is source-level separation, not a terminal qualification or a universal proof against extension callbacks copying bytes elsewhere. Keeping image bytes exclusively in process-local renderer state and returning text plus byte-free metadata is compatible with the inspected paths.

**Investigation incomplete:** The design was read fully, but required `extensions.md`/`tui.md` documentation and all provider-family chains were not fully examined. SDK documentation was read fully. No probes, edits, installations, memory/history access, or additional agents were used. A blanket “all providers exclude details” or “end-to-end verified” conclusion is not justified.