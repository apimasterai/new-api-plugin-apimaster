---
translations:
  zh-CN: README.zh-CN.md
---
# APIMaster for New API

Use APIMaster for text, images and video from one New API channel. The plugin handles the protocols listed below using the models your APIMaster key can access.

See the [verified model and protocol matrix](COMPATIBILITY.md) for production results, unsupported operations and SDK limitations.

## Setup

In New API v1.0.0-rc.52 or a compatible later version, sign in as Root, install APIMaster from the Community plugin marketplace with code **80243969**, and enable it. On a test gateway, import this release's plugin.js through **Task Plugins → Upload Plugin**.

Create a Task Plugin channel, choose APIMaster, and save it with an [APIMaster API key](https://apimaster.ai/console/keys) and the desired New API group. Use https://apimaster.ai or https://api.apimaster.ai for APIMaster. For RomaAPI, select https://api.romaapi.com and use its own key. Fetch the model list to enable eligible models in bulk. Model access depends on the key and available upstream routes. Check the protocol table before choosing a manufacturer SDK.

| Client format | Endpoint on your New API gateway |
| --- | --- |
| OpenAI text and embeddings | `/v1/chat/completions`, `/v1/responses`, `/v1/embeddings` |
| Anthropic Messages | `/v1/messages` |
| Google Gemini text | `/v1beta/models/MODEL:generateContent` |
| OpenAI image | `/v1/images/generations`, `/v1/images/edits` |
| APIMaster async image and Midjourney | `/v1/images/generations/async`, `/v1/images/edits/async`, `/v1/midjourney/generations`. Query `GET /v1/images/tasks/TASK_ID`. |
| Gemini native image | `/v1beta/models/MODEL:generateContent` |
| OpenAI video | `POST /v1/videos`, `GET /v1/videos/TASK_ID`, and `GET /v1/videos/TASK_ID/content` |
| APIMaster video | `POST /v1/videos/generations` or `POST /v1/video/generations`. Query `GET /v1/video/generations/TASK_ID`. |
| Volcengine Ark Seedance | `/api/v3/contents/generations/tasks` and its task-ID query |
| Kling text-to-video and image-to-video | `/v1/videos/text2video` or `image2video`, then the corresponding path with the task ID |
| MiniMax-H3 V2 | `/v2/video_generation` and `/v2/query/video_generation/TASK_ID` |
| xAI Grok Imagine Video 1.5 | `/grok/v1/videos/generations` and `GET /grok/v1/videos/REQUEST_ID` |
| Alibaba Wan 3 | `/api/v1/services/aigc/video-generation/video-synthesis` and `/api/v1/tasks/TASK_ID` |
| Kling Image 4.0 | `/v1/kling/kling-image-4.0/image-generation`, `long-image-generation`, then `tasks/TASK_ID` |
| Vidu Q4 | Official `/ent/v2/img2video`, `/ent/v2/reference2video`, then `/ent/v2/tasks/TASK_ID/creations`. Q4 text-only and first/last-frame generation have no verified production result |

## Polling tasks

Use your own New API gateway and its API key. After an asynchronous image submission, read `data[0].task_id` and replace `TASK_ID` in the following paths.

- `GET /v1/tasks/TASK_ID` returns New API task status. On success, the top-level `status` is `SUCCESS`.
- `GET /v1/images/tasks/TASK_ID` returns the image result. When `data.status` is `completed`, read `data.result.images`.
- For OpenAI video, use `GET /v1/videos/TASK_ID` and download from `GET /v1/videos/TASK_ID/content`.

Existing `/apimaster/...` routes remain available. Clients reading the previous image result format can change just the path to `/v1/images/tasks/TASK_ID`. The built-in status endpoint has a different response format.

Point Ark SDKs at `https://gateway.example/api/v3` and Grok video SDKs at `https://gateway.example/grok/v1`. Clients use New API downstream keys for authentication. Supported fields depend on the APIMaster model. Manufacturer-only operations, such as xAI video extension, are outside the listed routes.

    curl --fail-with-body 'https://gateway.example/v1/images/generations' \
      -H 'Authorization: Bearer sk-...' -H 'Content-Type: application/json' \
      -d '{"model":"gpt-image-2","prompt":"A blue paper kite on a white background","size":"1024x1024","n":1}'

OpenAI image editing accepts multipart uploads. See the [APIMaster image API](https://apimaster.ai/docs/en/api/images) and [video API](https://apimaster.ai/docs/en/api/videos) for model-specific options.

## Seedance references

Submit a new review batch to `POST /v1/seedance2/private-avatar/assets`, then check `GET /v1/seedance2/private-avatar/assets/TASK_ID`. Copy the returned reference into a supported video media field. New API verifies that the review task and generation request belong to the same downstream user and pins the upstream channel. Shared asset group browsing and owner verification remain APIMaster account operations.

## Image privacy and pricing

Asynchronous image results use gateway artifacts only. Configure `TaskPublicAddress` or `ServerAddress` to point to your public gateway. Missing artifacts do not fall back to upstream URLs. Keep signed gateway links private.

Synchronous generation and edits return only `b64_json`, even for `url`. A URL-only response fails closed. Use asynchronous tasks for links. Vidu video and cover links use gateway artifacts too. The provider filters HTTP submission errors and the plugin handles polling, relay and stream errors. Preserve the supported origin and privacy header. See [stock gateway verification](https://github.com/apimasterai/new-api-plugin-apimaster/blob/v2.1.0/gateway/README.md) for the optional Nginx alias block.

For image tasks, `image_resolution` is one of `0.5K`, `1K`, `2K`, `4K`, `8K` or `unknown`. `image_resolution_source` is `requested`, `reported` or `unknown`. Explicit tiers take precedence over a matching long edge of 1024, 2048, 4096 or 8192 pixels. Pixel dimensions are available as `image_width` and `image_height` when supplied. New API overlays reported completion facts on the request. Missing facts retain the submitted values. The plugin does not measure image bytes. Mixed output tiers without a single reported tier use `unknown`.

Existing prices remain unchanged. Set a plugin-specific task expression to bill by tier. The following example uses illustrative USD prices per image and a conservative fallback. Replace all rates and choose an unknown-tier policy appropriate for your model.

    tier("image", u("image_count") * (u("image_resolution") == "1K" ? 0.02 : u("image_resolution") == "2K" ? 0.04 : u("image_resolution") == "4K" ? 0.08 : 0.16))

## Billing, retries and credentials

Text and embeddings use native accounting. Media facts include duration, resolution, reference counts, audio, generation mode and video tokens. Reservations use model defaults, including eight seconds for Veo and four for MiniMax-H3. Automatic duration reserves 15 seconds for Seedance 2.0, 45 for HappyWan and 30 otherwise. Reported facts replace estimates at settlement. Some routes retain estimates when measurements are missing. Native Vidu and PixVerse require measured tokens. Reviews count zero work items. The upstream account settles separately.

## Sync public prices

1. Fetch models on the channel and select the models available to that key.
2. Upgrade to v2.1.0, then add `https://api.apimaster.ai` in native ratio sync with endpoint `/api/public/newapi-pricing?version=2.1&multiplier=1.2`. The multiplier defaults to 1 and accepts 1 through 100. A multiplier of 1.2 adds 20% to the highest active public rate per variant. Group multipliers apply separately. Check private discounts and routes, especially on RomaAPI. Installing the plugin leaves existing prices unchanged.
3. Select ordinary models in native sync. For media models shared between plugins, preserve global prices and merge selected [overrides](https://api.apimaster.ai/api/public/newapi-pricing?version=2.1&scope=overrides&multiplier=1.2) into `billing_setting.plugin_billing_expr`. Preserve unrelated entries. The default preview excludes Gemini media. Append `&scope=tasks` for all task rates including two Gemini preview aliases. Append `&models=happywan,grok-imagine-video-1.5` to require coverage of those IDs. Missing rates return HTTP 422. This check leaves the full list intact.

The optional helper uses Python 3 and requests. From the repository root, check coverage and usage fields, then preview selected overrides. Enter your own New API administrator token at the prompt. After reviewing the origin and differences, repeat the second command with `--apply`. The helper sends the token only to your server and uses versioned updates. Preview again after a conflict. The stock plugin runs independently of this tool.

```sh
python3 tools/sync_prices.py --multiplier 1.2
python3 tools/sync_prices.py --server https://gateway.example --multiplier 1.2 --models grok-imagine-video-1.5,kling-v3-motion-control,vidu-video-q4-preview,pixverse-video-v6.0,pixverse-video-c1
```

HappyWan uses `output_seconds` and `input_seconds` separately. Other expressions can use `billable_seconds`, `video_resolution`, `reference_video`, `reference_images`, `with_audio`, `generation_mode` and `video_tokens`. Enable each expression only where the corresponding measurements and rates are available.

Keep the gateway task ID after acceptance and continue polling it. For submission paths and models with APIMaster gateway idempotency, the plugin uses a key scoped to the New API task. Generic video models without this support (including MiniMax-H3, standard Wan, Grok Imagine Video, and Veo) are submitted without the unsupported header. After an uncertain submission, do not automatically create a replacement task; recover or contact support. Submitting a new gateway request can start separate paid work.

The plugin uses fixed APIMaster HTTPS paths for credentialed requests. It keeps caller-selected callbacks, upstream addresses and credentials out of media requests. Result downloads use New API's ownership checks or signed artifact links. Use a dedicated APIMaster channel key with scoped models and spending limits.

## Video settlement

Grok bills at least six seconds and distinguishes 720P, 1024P and 1080P. Kling motion uses std or pro and charged seconds. The output duration can differ. Without a seconds receipt the reservation remains. Vidu Q4 Preview and PixVerse V6.0/C1 settle measured tokens after reservation. Use image-to-video or reference-to-video under `/v1/wand/vidu/` and text-to-video, image-to-video, start-end-to-video or reference-to-video under `/v1/wand/pixverse/`. Poll `tasks/:task_id` under the same prefix. A missing token receipt keeps the task pending. Handle errors generated by an external proxy at that proxy.
