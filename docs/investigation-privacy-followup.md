Source s27 [label (515 B): invoke_subagent:#call_7803203bd3…] in order, bytes 0-6381 of 6381:
**Conclusion: a supported non-destructive request-context transform exists.** For the inspected SDK-created agent path, an extension can remove its own namespaced property from tool-result `details` before provider conversion while leaving original session messages available for persistence/replay. This is **source-supported, not a universal exclusion or runtime guarantee**.

**Coverage incomplete:** I read both project documents fully, but did **not** complete the required full 3,377-line `extensions.md` read. Relevant hook documentation, SDK wiring, runner, agent-loop, pi-messages and the provider-payload example were inspected. Other provider families received hook-location searches, not exhaustive transport/conversion traces. Retry, nested-tool and custom-provider chains remain incomplete.

### Supported API and exact semantics

- `context` is documented as non-destructive, before each LLM call; its messages are a deep copy without system messages. Return **`{ messages: sanitizedMessages }`**, not a bare array. `context_with_system` runs afterward and has broader prompt/tool responsibilities; unnecessary here.  
  Evidence: `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/docs/extensions.md:815–844`.

- Implementation starts with **`structuredClone(messages)`**, then runs handlers sequentially. A returned `.messages` replaces the conversation projection; the runner restores system messages. Later handlers receive the preceding output. Exceptions are reported and processing continues: **this is not fail-closed privacy enforcement**. Returning the explicit replacement is clearer than relying on in-place-change detection.  
  Evidence: `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/extensions/runner.js:1020–1078`.

- SDK wiring supplies `transformContext → runner.emitContext`; agent-core transforms before `convertToLlm`, normalizes the resulting context and calls the stream function. These inspected operations do not assign the sanitized messages back to session state.  
  Evidence: `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/sdk.js:252–282`; `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-agent-core/dist/agent-loop.js:265–282`.

**Recommended candidate:** map conversation messages; for matching `toolResult` objects, copy the message and `details`, deleting **only the agreed namespace property**. Preserve other details, content, identifiers, timestamps and order. The runner already clones, so copy-on-write here is an additional conservative ownership discipline—not a prerequisite for protecting persisted messages. Do not blanket-delete `details` or recursively delete every similarly named key.

### Identification and nesting limits

The approved design selects `show_image` but leaves the namespace/schema unresolved. Match the result’s tool identity **and** the agreed namespace envelope; namespace/version checks distinguish owned metadata from unrelated details. This is identification, not authentication: other extensions/session edits can imitate these fields.

`convertToLlm` passes `toolResult` messages through unchanged, so stripping earlier matters.  
Evidence: `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/messages.js:82–143`.

**Nested results are not qualified.** A top-level result filter does not establish removal from wrapper-tool details, embedded JSON/text, subagents or extension-owned requests. Those need explicit supported contracts; arbitrary recursive stripping risks deleting unrelated data.

### Payload hook versus context hook

SDK maps `before_provider_request` to `onPayload`. Runner passes the **raw replacement payload**, not `{ payload }`: `undefined` preserves the current value; every other return replaces it, including `null`. Handlers chain and exceptions are swallowed/reported. No clone is made at this boundary.  
Evidence: `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/sdk.js:224–229,273`; `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/extensions/runner.js:1080–1108`.

For **pi-messages**, payload contains `{ model, context, options }`; it awaits `onPayload`, accepts a non-undefined replacement, then `JSON.stringify(payload)` sends it. Thus namespaced details surviving context conversion can otherwise cross this boundary.  
Evidence: `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-ai/dist/api/pi-messages.js:240–277`.

Prefer `context` for provider-independent message shaping. Payload-only stripping requires provider-specific structures and cannot assume tool identity survives serialization. Documentation also warns that continuation providers may send only the new portion; prior remote context is not retroactively erased.  
Evidence: `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/docs/extensions.md:864–882`.

### Compaction, retries and remaining risks

Built-in summary serialization emits tool-result **content**, not details, but emits assistant tool-call arguments. Paths/captions in arguments remain eligible for summaries. This is a separate serialization path, not proof the normal `context` hook protects every summary request.  
Evidence: `C:/TechemTools/Programme/Pi/install/releases/1.7.0/node_modules/@earendil-works/pi-coding-agent/dist/core/compaction/utils.js:108–148`.

Retries that rebuild normal agent requests reach the transform shown above; **internal transport retry/reuse semantics were not fully traced**. Custom transports/providers and other extensions can bypass hooks, reintroduce metadata or read session originals.

**Major — contract gap:** adopt this as a candidate integration in the project’s prerequisite decision, not an already-approved implementation. Define namespace, matching/nesting policy, exception behavior and qualified request paths first. It can remove the designated metadata field; it cannot promise universal path/caption confidentiality or exclusion from every provider, summary, nested call and custom transport.