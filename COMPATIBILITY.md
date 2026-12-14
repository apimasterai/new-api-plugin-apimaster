# SDK compatibility on New API rc.52

## White-label release verification, 2026-12-14

The v2.1.0 gateway fixture uses the unmodified rc.52 release and both supported service configurations. It covers discovery, ratio sync preview, synchronous inline images, edits, artifact and account isolation, HTTP and polling errors, video delivery, and settlement. At synthetic rates the test database records USD 0.02 for 1K, USD 0.08 for an upgraded 4K output and USD 0.48 for five output seconds plus two reference seconds. These are fixture values. The earlier live probes below retain their original scope.

## Historical SDK audit

Audit date 2026-12-09. The gateway tests install the 1.2.0 candidate on the released rc.52 binary. Each isolated gateway uses one brand's channel Base URL, a controlled TLS provider, and separate downstream accounts. Live probes marked below use authorized production channels. Results describe the tested model, credential and date. An accepted POST, a discovered model ID or an HTTP 401 does not establish a working SDK operation.

| Customer request | Verified coverage and remaining work |
| --- | --- |
| OpenAI | Chat and Responses creation are separate operations. Both live APIs accepted a GPT Responses request with `store:true`, then returned 404 for that exact ID with the same credential. The rc.52 retrieval handler looks up a host-owned task, while the creation relay returns the provider ID. Durable retrieval, expiration, deletion, ownership and continuation require a storage contract. GET is still unavailable for this workflow. |
| Anthropic | Both live APIs passed Claude Haiku 4.5 Messages SSE (start, delta, stop, usage), a forced tool call and a subsequent tool-result turn. Both returned 404 on count_tokens and Messages Batches. Anthropic Files has no verified upload/use/delete lifecycle. The host's generic Files route does not establish Anthropic Files support. |
| Other text, Gemini and embeddings | See the two live matrices below. Non-Claude Messages success denotes the Messages wire format for that model. Vendor-specific SDK paths require separate coverage. Gemini 3.1 Pro Preview uses its native generation route. Other text models retain the host's Chat converter. Gemini countTokens, native embeddings, Files, Batch and Interactions have no verified plugin contract. On APIMaster, two-input batches returned float and base64 dense vectors for text-embedding-3-small (default 1536, also tested 512) and bge-m3 (1024). Both reported usage. RomaAPI returned 503 model_not_found on the supplied key for both. Sparse/multivector outputs and arbitrary dimension overrides have not been verified. |
| Gemini images | Official non-streaming generateContent for Nano Banana 3 returned decodable JPEG through rc.52 with both production channels. APIMaster calls its native Gemini API. On RomaAPI the plugin translates supported Gemini fields to the synchronous Images API and returns candidates[].content.parts[].inlineData. Direct Roma native generateContent returned model_price_error. Use /v1/images/generations/async for explicit task submission. The host tests cover submission and owner polling. Pro/Preview IDs are registered. No claim of streaming parity or production coverage for every alias. |
| Other images | OpenAI generation and multipart edits passed the rc.52 fixture. GPT Image 2.6 Flare/Sunburst and Seedream 5.5 IDs are registered. Kling Image 4.0 standard and long generation and polling passed the fixture. The platform documents Qwen Image Edit as reference editing through JSON generation, Z-Image as text-to-image, Grok as generation with optional references, Hunyuan as generation/reference/multi-turn editing, and Vidu Image Q2 as a separate task API. The latter two dedicated routes and MiniMax image editing have no verified native plugin contract. Midjourney/Niji use the namespaced asynchronous workflow, with no verified native edit contract. |
| Ark / Seedance | Official create and get on /api/v3/contents/generations/tasks pass rc.52 fixtures. The official doubao-seedance-2-5-flash-261115 ID maps to seedance-2.5-flash. Existing namespaced clients remain supported. |
| Other video | OpenAI submission, polling, content and ownership passed rc.52. Vidu viduq4-preview image/reference and MiniMax task.content.url are adapted. Existing Kling generation, Wan and xAI generation routes are listed in README. Kling V4/V4 Flash Omni, Elements and V4 Custom Voice do not have verified plugin resource lifecycles. xAI edit/extend, native Veo/Omni, HappyWan, PixVerse and MAGI SDK paths have no end-to-end verification. Veo, Gemini Omni and HappyWan document OpenAI-style video paths on APIMaster. A generic video request does not verify each vendor's native SDK, remix or asset library. |
| Audio, music, data | Platform routers include ElevenLabs REST/WebSocket and Suno. APIMaster also exposes Gemini Live/transcription, Jev and data-service routes. Jev /v1/systemone reached authentication on APIMaster and returned 404 on RomaAPI. The plugin has no tested native contracts for those routes, MiniMax TTS or voice management, DataForSEO, Similarweb or WaveInflu. WebSocket sessions, file uploads, billing units and account-scoped assets need their own tests. |

## Live text matrix

Each cell represents one request to the production API directly. Stream requires a nonempty delta and the end marker. Tool checks the requested function name and arguments. Schema parses the response against a single required enum value. Responses checks creation and nonempty output. Messages checks a message and nonempty content. A check mark also requires a usage object with a positive token count. A timeout describes this attempt. Matrix results do not certify every model in a family, previous_response_id, or other vendor-native APIs.

### APIMaster

| Model | Chat SSE | Tool call | JSON schema | Responses POST | Messages POST |
| --- | --- | --- | --- | --- | --- |
| MiniMax-M3.1-Flash | ✓ | ✓ | ✓ | ✓ | ✓ |
| deepseek-v4-flash | ✓ | ✓ | ✓ | ✓ | ✓ |
| doubao-seed-2-1-turbo-260628 | ✓ | ✓ | ✓ | ✓ | ✓ |
| glm-5.3-flash | ✓ | ✓ | ✓ | ✓ | ✓ |
| gpt-6.2-sol | ✓ | ✓ | ✓ | ✓ | ✓ |
| grok-4.7 | ✓ | ReadTimeout | ✓ | ReadTimeout | ReadTimeout |
| hy4 | ✓ | ✓ | ✓ | ✓ | ✓ |
| kimi-k3 | ✓ | ✓ | JSONDecodeError | ✓ | ✓ |
| mimo-v2.6-flash | ✓ | ✓ | ✓ | ✓ | ✓ |
| muse-spark-1.3 | ✓ | ✓ | ✓ | empty_response | ✓ |
| qwen3.8-flash | ✓ | ReadTimeout | ✓ | ✓ | ✓ |

### RomaAPI

| Model | Chat SSE | Tool call | JSON schema | Responses POST | Messages POST |
| --- | --- | --- | --- | --- | --- |
| MiniMax-M3.1-Flash | ✓ | ✓ | ✓ | ✓ | ✓ |
| deepseek-v4-flash | ✓ | ✓ | ✓ | ✓ | ✓ |
| doubao-seed-2-1-turbo-260628 | ✓ | ✓ | ✓ | ✓ | ✓ |
| glm-5.3-flash | ✓ | ✓ | ✓ | ✓ | ✓ |
| gpt-6.2-sol | ✓ | ✓ | ✓ | ✓ | ✓ |
| grok-4.7 | ✓ | ReadTimeout | ReadTimeout | ReadTimeout | ReadTimeout |
| hy4 | ✓ | ✓ | ✓ | ✓ | ✓ |
| kimi-k3 | ✓ | ✓ | JSONDecodeError | ✓ | ✓ |
| mimo-v2.6-flash | ✓ | ✓ | ✓ | ✓ | ✓ |
| muse-spark-1.3 | model_not_found | model_not_found | model_not_found | model_not_found | model_not_found |
| qwen3.8-flash | ✓ | ✓ | ✓ | ✓ | ✓ |

## Additional live checks

- With both production channels behind an isolated rc.52 gateway, the same Nano Banana 3 Gemini request returned a decodable JPEG. A second request with an inline PNG reference returned a JPEG on each. For that 1K reference request, the test gateway's balance fell by 12,700 units on each brand at the configured fixed price of $0.0254. Other sizes and production-wallet reconciliation were outside this check.
- With both platforms directly, GPT Responses SSE included a text delta and response.completed, forced function calling returned the expected arguments, and strict JSON output parsed correctly. Each returned usage. Gemini 3.1 Pro native generation and SSE returned content and usage on both. Both countTokens probes returned HTTP 200 without the required totalTokens field.
- On RomaAPI, using an explicit b64_json delivery format on the synchronous Nano Banana 3 Images endpoint failed on the tested image channel. Its provider accepts URL output for asynchronous tasks. The candidate plugin uses the endpoint's default base64 delivery. A separate RomaAPI backend patch sends the provider its URL format while preserving the customer's delivery format.
- Through rc.52, Gemini 3.1 Pro Preview returned content and usage on both non-streaming and SSE requests for both brands. The streaming checks required actual data events. RomaAPI needs the streamGenerateContent upstream path with alt=sse; HTTP 200 on the non-streaming path can otherwise produce an empty downstream event stream.
- Both live channels also passed the GPT Responses streaming, function and schema checks and Claude Messages SSE, tool-use and tool-result checks through the candidate rc.52 plugin.
- Kling Image 4.0 accepts public preset elements. Private upstream resource handles cannot be resolved to a downstream user by this image route. The adapter rejects those handles.

The RomaAPI Doubao Turbo and MiMo Flash rows reflect a same-day retest after seven missing model pricing entries were restored. All ten requests passed with usage on the same VIP key. The enabled route for both embedding models and Muse is assigned to default on both platforms. The original APIMaster and RomaAPI probes used different key groups.

## Public pricing coverage on 2026-12-14

New API can fetch the model list and preview the APIMaster public prices. Pricing is a separate administrator action. A private route, key discount or group multiplier can produce a different charge. Use the override feed for a model shared between relay and task channels. Do not copy the whole override map over an existing installation.

- The versioned task feed resolves both Gemini preview aliases. Check all declared models with tools/sync_prices.py before applying any prices.
- On December 14 the stock engine evaluated 49 published task expressions across 8,820 combinations with positive finite results. A disposable gateway imported all 42 media overrides declared by the plugin and preserved global model prices. The remaining four declared models use native accounting.
- In the 30 days ending December 14, 2026, 36 Grok, two Kling motion, six PixVerse C1 and one PixVerse V6.0 successful APIMaster tasks matched their frozen billing rules. No successful Vidu Q4 Preview sample was available. These counts describe the provider audit only.
- Stock gateway fixtures use controlled receipts for all five models. They check reserved and billed usage at a 1.2 multiplier, both Kling modes, signed PixVerse playback and plugin-specific writes through the stock pricing API. They do not measure live RomaAPI prices or verify the vendor SDKs.
- Use native Vidu image and reference paths for Q4 Preview. Generic text and frame aliases have no verified live receipt. Grok and Kling keep the reservation if the channel omits charged seconds.
- The plugin cannot change New API installation settings, suppress errors created by an independent proxy, or create a missing measurement. For exact duration settlement use routes that return measured usage.
