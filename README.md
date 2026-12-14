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

## Billing, retries and credentials

Text billing uses the host's protocol accounting. For media prices in New API, `requests` counts work items, `image_count` counts requested or delivered images, `requested_seconds` records a positive explicit request duration, and `billable_seconds` is available only when APIMaster returns it on completion. Review submissions report zero work items. Configure the local models' prices or expressions to match your tariff. The channel credential's APIMaster wallet is billed independently.

Keep the gateway task ID after acceptance and continue polling it. For submission paths and models with APIMaster gateway idempotency, the plugin uses a key scoped to the New API task. Generic video models without this support (including MiniMax-H3, standard Wan, Grok Imagine Video, and Veo) are submitted without the unsupported header. After an uncertain submission, do not automatically create a replacement task; recover or contact support. Submitting a new gateway request can start separate paid work.

The plugin uses fixed APIMaster HTTPS paths for credentialed requests. It keeps caller-selected callbacks, upstream addresses and credentials out of media requests. Result downloads use New API's ownership checks or signed artifact links. Use a dedicated APIMaster channel key with scoped models and spending limits.
