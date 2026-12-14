export const meta = {
  "apiVersion": 1,
  "key": "apimasterai_apimaster",
  "name": {
    "en": "APIMaster",
    "zh-CN": "APIMaster"
  },
  "description": {
    "en": "Chat, image and video generation through APIMaster",
    "zh-CN": "通过 APIMaster 接入聊天、图片和视频生成"
  },
  "version": "2.1.0",
  "author": {
    "name": "APIMaster",
    "url": "https://github.com/apimasterai"
  },
  "website": "https://apimaster.ai",
  "baseUrl": "https://apimaster.ai",
  "allowedHosts": [
    "api.apimaster.ai"
  ],
  "models": [
    "happywan",
    "gpt-6.2-astra",
    "gpt-6.2-sol",
    "gpt-image-2",
    "gpt-image-2.5-sunburst",
    "gpt-image-2.5-flare",
    "gemini-3.1-flash-image-preview",
    "gemini-nano-banana-2.1",
    "grok-imagine-image-2.0",
    "doubao-seedream-5-0-pro-260628",
    "midjourney-v8.2",
    "midjourney-niji-7",
    "seedance-2.0",
    "seedance-2.0-fast",
    "seedance-2.0-mini",
    "seedance-2.5",
    "kling-v3-motion-control",
    "kling-v4",
    "kling-v4-flash",
    "MiniMax-H3",
    "grok-imagine-video-1.5",
    "magi-2",
    "vidu-video-q4-preview",
    "pixverse-video-v6.0",
    "pixverse-video-c1",
    "wan3.0-video",
    "wan3.0-video-prime",
    "veo-3.1-generate-preview",
    "veo-3.1-fast-generate-preview",
    "veo-3.1-lite-generate-preview",
    "gpt-image-2.6-flare",
    "gpt-image-2.6-sunburst",
    "doubao-seedream-5-5-261028",
    "gemini-3-pro-image",
    "gemini-3-pro-image-preview",
    "gemini-nano-banana-3",
    "seedance-2.5-flash",
    "kling-image-4.0",
    "text-embedding-3-small",
    "bge-m3",
    "happywan-prime",
    "seedance-2.0-intl",
    "seedance-2.0-fast-intl",
    "seedance-2.0-mini-intl",
    "seedance-2.5-intl",
    "wan3.0-video-prime-intl"
  ],
  "fetchMode": "per_task",
  "auth": "api_key",
  "protocols": [
    "openai_image",
    "openai_video"
  ],
  "relay": [
    {
      "incoming_path": "/v1/models",
      "upstream_path": "/v1/models"
    },
    {
      "incoming_path": "/v1/chat/completions",
      "upstream_path": "/v1/chat/completions",
      "converter": "plugin"
    },
    {
      "incoming_path": "/v1/responses",
      "upstream_path": "/v1/responses",
      "converter": "plugin"
    },
    {
      "incoming_path": "/v1/messages",
      "upstream_path": "/v1/messages",
      "converter": "plugin"
    },
    {
      "incoming_path": "/v1/embeddings",
      "upstream_path": "/v1/embeddings",
      "converter": "plugin"
    },
    {
      "incoming_path": "/v1beta/models/{model}:generateContent",
      "upstream_path": "/v1beta/models/{model}:generateContent",
      "models": [
        "gemini-nano-banana-3"
      ],
      "converter": "plugin"
    },
    {
      "incoming_path": "/v1beta/models/{model}:generateContent",
      "upstream_path": "/v1beta/models/{model}:generateContent",
      "models": [
        "gemini-3.1-pro-preview",
        "gemini-nano-banana-2.1",
        "gemini-3.1-flash-image",
        "gemini-3.1-flash-image-preview",
        "gemini-3-pro-image",
        "gemini-3-pro-image-preview"
      ],
      "converter": "plugin"
    },
    {
      "incoming_path": "/v1beta/models/{model}:generateContent",
      "upstream_path": "/v1/chat/completions",
      "converter": "gemini_generate_content_to_openai_chat_completions+plugin"
    }
  ],
  "routes": [
    {
      "method": "GET",
      "path": "/v1/images/tasks/:task_id",
      "type": "query",
      "render": "queryTask"
    },
    {
      "method": "POST",
      "path": "/v1/videos/text2video",
      "type": "submit",
      "decode": "klingText",
      "render": "submitKling"
    },
    {
      "method": "POST",
      "path": "/v1/videos/image2video",
      "type": "submit",
      "decode": "klingImage",
      "render": "submitKling"
    },
    {
      "method": "GET",
      "path": "/v1/videos/text2video/:task_id",
      "type": "query",
      "render": "queryKling"
    },
    {
      "method": "GET",
      "path": "/v1/videos/image2video/:task_id",
      "type": "query",
      "render": "queryKling"
    },
    {
      "method": "GET",
      "path": "/v1/seedance2/private-avatar/assets/:task_id",
      "type": "query",
      "render": "queryReview"
    },
    {
      "method": "POST",
      "path": "/v2/video_generation",
      "type": "submit",
      "decode": "minimaxVideo",
      "render": "submitMiniMax"
    },
    {
      "method": "GET",
      "path": "/v2/query/video_generation/:task_id",
      "type": "query",
      "render": "queryMiniMax"
    },
    {
      "method": "POST",
      "path": "/grok/v1/videos/generations",
      "type": "submit",
      "decode": "xaiVideo",
      "render": "submitXAI"
    },
    {
      "method": "GET",
      "path": "/grok/v1/videos/:task_id",
      "type": "query",
      "render": "queryXAI"
    },
    {
      "method": "POST",
      "path": "/ent/v2/text2video",
      "type": "submit",
      "decode": "viduText",
      "render": "submitVidu"
    },
    {
      "method": "POST",
      "path": "/ent/v2/start-end2video",
      "type": "submit",
      "decode": "viduFrames",
      "render": "submitVidu"
    },
    {
      "method": "POST",
      "path": "/api/v1/services/aigc/video-generation/video-synthesis",
      "type": "submit",
      "decode": "wanVideo",
      "render": "submitWan"
    },
    {
      "method": "GET",
      "path": "/api/v1/tasks/:task_id",
      "type": "query",
      "render": "queryWan"
    },
    {
      "method": "POST",
      "path": "/v1/images/generations/async",
      "type": "submit",
      "decode": "generateImage",
      "render": "submitted"
    },
    {
      "method": "POST",
      "path": "/v1/images/edits/async",
      "type": "submit",
      "decode": "editImage",
      "render": "submitted"
    },
    {
      "method": "POST",
      "path": "/v1/midjourney/generations",
      "type": "submit",
      "decode": "midjourney",
      "render": "submitted"
    },
    {
      "method": "POST",
      "path": "/v1/videos/generations",
      "type": "submit",
      "decode": "generateVideo",
      "render": "submitted"
    },
    {
      "method": "POST",
      "path": "/v1/video/generations",
      "type": "submit",
      "decode": "generateVideo",
      "render": "submitted"
    },
    {
      "method": "GET",
      "path": "/v1/video/generations/:task_id",
      "type": "query",
      "render": "queryVideo"
    },
    {
      "method": "GET",
      "path": "/apimaster/tasks/:task_id",
      "type": "query",
      "render": "queryTask"
    },
    {
      "method": "POST",
      "path": "/apimaster/ark/contents/generations/tasks",
      "type": "submit",
      "decode": "arkVideo",
      "render": "submitArk"
    },
    {
      "method": "GET",
      "path": "/apimaster/ark/contents/generations/tasks/:task_id",
      "type": "query",
      "render": "queryArk"
    },
    {
      "method": "POST",
      "path": "/apimaster/kling/v1/videos/text2video",
      "type": "submit",
      "decode": "klingText",
      "render": "submitKling"
    },
    {
      "method": "POST",
      "path": "/apimaster/kling/v1/videos/image2video",
      "type": "submit",
      "decode": "klingImage",
      "render": "submitKling"
    },
    {
      "method": "GET",
      "path": "/apimaster/kling/v1/videos/text2video/:task_id",
      "type": "query",
      "render": "queryKling"
    },
    {
      "method": "GET",
      "path": "/apimaster/kling/v1/videos/image2video/:task_id",
      "type": "query",
      "render": "queryKling"
    },
    {
      "method": "POST",
      "path": "/v1/seedance2/private-avatar/assets",
      "type": "submit",
      "decode": "reviewAssets",
      "render": "submitReview"
    },
    {
      "method": "GET",
      "path": "/apimaster/assets/reviews/:task_id",
      "type": "query",
      "render": "queryReview"
    },
    {
      "method": "POST",
      "path": "/apimaster/minimax/v2/video_generation",
      "type": "submit",
      "decode": "minimaxVideo",
      "render": "submitMiniMax"
    },
    {
      "method": "GET",
      "path": "/apimaster/minimax/v2/query/video_generation/:task_id",
      "type": "query",
      "render": "queryMiniMax"
    },
    {
      "method": "POST",
      "path": "/apimaster/xai/v1/videos/generations",
      "type": "submit",
      "decode": "xaiVideo",
      "render": "submitXAI"
    },
    {
      "method": "GET",
      "path": "/apimaster/xai/v1/videos/:task_id",
      "type": "query",
      "render": "queryXAI"
    },
    {
      "method": "POST",
      "path": "/apimaster/vidu/ent/v2/text2video",
      "type": "submit",
      "decode": "viduText",
      "render": "submitVidu"
    },
    {
      "method": "POST",
      "path": "/apimaster/vidu/ent/v2/img2video",
      "type": "submit",
      "decode": "viduImage",
      "render": "submitVidu"
    },
    {
      "method": "POST",
      "path": "/apimaster/vidu/ent/v2/start-end2video",
      "type": "submit",
      "decode": "viduFrames",
      "render": "submitVidu"
    },
    {
      "method": "POST",
      "path": "/apimaster/vidu/ent/v2/reference2video",
      "type": "submit",
      "decode": "viduReference",
      "render": "submitVidu"
    },
    {
      "method": "GET",
      "path": "/apimaster/vidu/ent/v2/tasks/:task_id/creations",
      "type": "query",
      "render": "queryVidu"
    },
    {
      "method": "POST",
      "path": "/apimaster/gemini/v1beta/models/:operation",
      "type": "submit",
      "decode": "geminiImage",
      "render": "geminiImageResult",
      "retainResult": false
    },
    {
      "method": "POST",
      "path": "/apimaster/wan/api/v1/services/aigc/video-generation/video-synthesis",
      "type": "submit",
      "decode": "wanVideo",
      "render": "submitWan"
    },
    {
      "method": "GET",
      "path": "/apimaster/wan/api/v1/tasks/:task_id",
      "type": "query",
      "render": "queryWan"
    },
    {
      "method": "POST",
      "path": "/api/v3/contents/generations/tasks",
      "type": "submit",
      "decode": "arkVideo",
      "render": "submitArk"
    },
    {
      "method": "GET",
      "path": "/api/v3/contents/generations/tasks/:task_id",
      "type": "query",
      "render": "queryArk"
    },
    {
      "method": "POST",
      "path": "/ent/v2/img2video",
      "type": "submit",
      "decode": "viduImage",
      "render": "submitVidu"
    },
    {
      "method": "POST",
      "path": "/ent/v2/reference2video",
      "type": "submit",
      "decode": "viduReference",
      "render": "submitVidu"
    },
    {
      "method": "GET",
      "path": "/ent/v2/tasks/:task_id/creations",
      "type": "query",
      "render": "queryVidu"
    },
    {
      "method": "POST",
      "path": "/v1/kling/kling-image-4.0/image-generation",
      "type": "submit",
      "decode": "klingImageJob",
      "render": "submitKlingImage"
    },
    {
      "method": "POST",
      "path": "/v1/kling/kling-image-4.0/long-image-generation",
      "type": "submit",
      "decode": "klingLong",
      "render": "submitKlingImage"
    },
    {
      "method": "GET",
      "path": "/v1/kling/kling-image-4.0/tasks/:task_id",
      "type": "query",
      "render": "queryKlingImage"
    },
    {
      "method": "POST",
      "path": "/v1/wand/pixverse/text-to-video",
      "type": "submit",
      "decode": "pix_text",
      "render": "submitPix"
    },
    {
      "method": "POST",
      "path": "/v1/wand/pixverse/image-to-video",
      "type": "submit",
      "decode": "pix_image",
      "render": "submitPix"
    },
    {
      "method": "POST",
      "path": "/v1/wand/pixverse/start-end-to-video",
      "type": "submit",
      "decode": "pix_frames",
      "render": "submitPix"
    },
    {
      "method": "POST",
      "path": "/v1/wand/pixverse/reference-to-video",
      "type": "submit",
      "decode": "pix_ref",
      "render": "submitPix"
    },
    {
      "method": "GET",
      "path": "/v1/wand/pixverse/tasks/:task_id",
      "type": "query",
      "render": "queryPix"
    },
    {
      "method": "POST",
      "path": "/v1/wand/vidu/image-to-video",
      "type": "submit",
      "decode": "viduImage",
      "render": "submitVidu"
    },
    {
      "method": "POST",
      "path": "/v1/wand/vidu/reference-to-video",
      "type": "submit",
      "decode": "viduReference",
      "render": "submitVidu"
    },
    {
      "method": "GET",
      "path": "/v1/wand/vidu/tasks/:task_id",
      "type": "query",
      "render": "queryVidu"
    }
  ],
  "usageSchema": {
    "requests": {
      "type": "number",
      "unit": "count",
      "unitLabel": "request"
    },
    "image_resolution": {
      "enum": [
        "0.5K",
        "1K",
        "2K",
        "4K",
        "8K",
        "unknown"
      ],
      "description": "Reported output tier, or requested tier when the result omits it"
    },
    "image_resolution_source": {
      "enum": [
        "requested",
        "reported",
        "unknown"
      ],
      "description": "Origin of the current image tier"
    },
    "image_width": {
      "type": "number",
      "unit": "credit",
      "description": "Pixels"
    },
    "image_height": {
      "type": "number",
      "unit": "credit",
      "description": "Pixels"
    },
    "image_count": {
      "type": "number",
      "unit": "count",
      "unitLabel": "image"
    },
    "requested_seconds": {
      "type": "number",
      "unit": "second"
    },
    "billable_seconds": {
      "type": "number",
      "unit": "second"
    },
    "reference_images": {
      "type": "number",
      "unit": "count"
    },
    "reference_videos": {
      "type": "number",
      "unit": "count"
    },
    "reference_audio": {
      "type": "number",
      "unit": "count"
    },
    "input_seconds": {
      "type": "number",
      "unit": "second"
    },
    "output_seconds": {
      "type": "number",
      "unit": "second"
    },
    "video_tokens": {
      "type": "number",
      "unit": "token"
    },
    "reference_video": {
      "type": "boolean"
    },
    "layered": {
      "type": "boolean"
    },
    "with_audio": {
      "type": "boolean"
    },
    "quality": {
      "enum": [
        "unknown",
        "low",
        "medium",
        "high",
        "standard",
        "hd"
      ]
    },
    "generation_mode": {
      "enum": [
        "text",
        "image",
        "frames",
        "reference",
        "pro",
        "std",
        "master",
        "normal",
        "fast",
        "turbo",
        "relax",
        "edit",
        "extend",
        "webpage",
        "ecommerce_short",
        "ecommerce_medium",
        "ecommerce_long",
        "omni"
      ]
    },
    "video_resolution": {
      "enum": [
        "unknown",
        "360P",
        "480P",
        "540P",
        "720P",
        "1024P",
        "768P",
        "1080P",
        "2K",
        "4K"
      ]
    }
  },
  "usageExamples": [
    {
      "label": "720P · 5s",
      "facts": {
        "requests": 1,
        "image_resolution": "unknown",
        "image_resolution_source": "unknown",
        "image_width": 0,
        "image_height": 0,
        "image_count": 0,
        "requested_seconds": 5,
        "billable_seconds": 5,
        "reference_images": 0,
        "reference_videos": 0,
        "reference_audio": 0,
        "input_seconds": 0,
        "output_seconds": 0,
        "video_tokens": 0,
        "reference_video": false,
        "layered": false,
        "with_audio": false,
        "quality": "unknown",
        "generation_mode": "text",
        "video_resolution": "720P"
      }
    }
  ]
};

function apiOrigin(ctx) {
  const base = (ctx.baseUrl || "https://apimaster.ai").replace(/\/$/, "");
  if (!["https://apimaster.ai", "https://api.apimaster.ai", "https://api.romaapi.com"].includes(base)) throw new Error("Unsupported channel Base URL");
  return base;
}

// Older APIMaster channels use the website hostname, which serves /v1 only.
export function prepareRequest(ctx, request) {
  const origin = apiOrigin(ctx);
  if (/:(?:generateContent|streamGenerateContent)(?:[?]|$)/.test(request.upstreamPath)) {
    const operation = request.stream ? ":streamGenerateContent?alt=sse" : ":generateContent";
    const path = "/v1beta/models/" + identifier(request.model) + operation;
    if (origin === "https://apimaster.ai") return { url: "https://api.apimaster.ai" + path };
    if (request.stream) return { path };
  }
  return null;
}

export function convertRequest(ctx, request) {
  if (apiOrigin(ctx) !== "https://api.romaapi.com" || request.model !== "gemini-nano-banana-3" || !request.body?.contents) {
    return { body: request.body, stream: !!request.stream };
  }
  if (request.stream) throw new Error("This model supports non-streaming image generation");
  const contents = request.body?.contents;
  if (!Array.isArray(contents) || contents.length !== 1 || (contents[0]?.role && contents[0].role !== "user")) {
    throw new Error("Image generation requires one user turn with optional references");
  }
  const intent = geminiImage({
    params: { operation: request.model + ":generateContent" },
    body: { kind: "json", value: request.body },
  });
  const data = { ...intent.requestBody.data, model: intent.model };
  // Roma delivers base64 by default. An explicit format is forwarded to the image provider.
  delete data.response_format;
  return { path: "/v1/images/generations", body: data, stream: false, state: { geminiImage: true } };
}

export function convertResponse(ctx, response) {
  if (response.status < 200 || response.status >= 300) {
    let details;
    try { details = JSON.parse(response.body); } catch { details = {}; }
    return { error: { status: response.status, message: safeReason(details), code: "generation_failed" } };
  }
  let body;
  try { body = JSON.parse(response.body); } catch { return relayFailure(); }
  if (relayError(body)) return relayFailure();
  return { body: ctx.state?.geminiImage ? native.geminiImageResult(ctx, { data: body }) : body };
}

function relayError(body) {
  if (Array.isArray(body?.candidates) && body.candidates.some(candidate =>
      Array.isArray(candidate?.content?.parts) && candidate.content.parts.some(part => part?.fileData?.fileUri || part?.file_data?.file_uri))) return true;
  return !body || typeof body !== "object" || body.error || body.type === "error" ||
    body.type === "response.failed" || body.response?.error || body.status === "failed" ||
    body.success === false || Number(body.code) >= 400 || body.data?.error ||
    (Array.isArray(body.choices) && body.choices.some(choice => choice?.error || choice?.finish_reason === "error")) ||
    (body.message && !body.type && !body.choices && !body.candidates);
}

function relayFailure() {
  return { error: { status: 502, message: "Generation failed", code: "generation_failed" } };
}

export function convertStreamEvent(ctx, input) {
  if (input.done) return {};
  if (input.event === "error" || input.event === "response.failed") return relayFailure();
  if (input.data === "[DONE]") return { events: [{ data: input.data }] };
  if (!input.data) return {};
  let data;
  try { data = JSON.parse(input.data); } catch { return relayFailure(); }
  if (relayError(data)) return relayFailure();
  return { events: [{ event: input.event, data }] };
}

const paths = {
  pix_text: "/v1/wand/pixverse/text-to-video",
  pix_image: "/v1/wand/pixverse/image-to-video",
  pix_frames: "/v1/wand/pixverse/start-end-to-video",
  pix_ref: "/v1/wand/pixverse/reference-to-video",

  image: "/v1/images/generations",
  image_edit: "/v1/images/edits",
  image_async: "/v1/images/generations/async",
  image_edit_async: "/v1/images/edits/async",
  midjourney: "/v1/midjourney/generations",
  video: "/v1/videos/generations",
  video_compat: "/v1/video/generations",
  video_openai: "/v1/videos",
  vidu_image: "/v1/wand/vidu/image-to-video",
  vidu_ref: "/v1/wand/vidu/reference-to-video",
  kling_image_gen: "/v1/kling/kling-image-4.0/image-generation",
  kling_image_long: "/v1/kling/kling-image-4.0/long-image-generation",
  kling_text: "/kling/v1/videos/text2video",
  kling_image: "/kling/v1/videos/image2video",
  review: "/v1/seedance2/private-avatar/assets",
};
const pixActions = ["pix_text", "pix_image", "pix_frames", "pix_ref"];
const videoActions = [...pixActions, "video", "video_compat", "video_openai", "kling_text", "kling_image", "vidu_image", "vidu_ref"];
const blockedFields = ["__proto__", "prototype", "constructor", "__fileref", "callback_url", "webhook_url", "notify_url", "webhook", "callback", "base_url", "upstream_url", "api_key", "authorization", "headers", "channel_id"];
const privateAsset = /^asset:\/\/(task_[A-Za-z0-9_-]+)\/([0-9]{1,2})$/;
const mediaFields = /^(url|image_url|video_url|audio_url|image_urls|video_urls|audio_urls|input_reference|first_frame_url|last_frame_url|first_frame_image|last_frame_image)$/i;

function requireObject(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("A JSON object is required");
  return value;
}

function identifier(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9][A-Za-z0-9_.-]{0,127}$/.test(value) || value.includes("..")) {
    throw new Error("A valid model or task ID is required");
  }
  return value;
}

function clean(value, depth = 0) {
  if (depth > 24) throw new Error("The request is nested too deeply");
  if (Array.isArray(value)) return value.map(item => clean(item, depth + 1));
  if (value && typeof value === "object") {
    const out = {};
    for (const key of Object.keys(value)) {
      if (blockedFields.includes(key.toLowerCase())) {
        throw new Error("Callback destinations and file references are controlled by the gateway");
      }
      const next = clean(value[key], depth + 1);
      if (mediaFields.test(key)) validateMedia(next);
      out[key] = next;
    }
    return out;
  }
  if (typeof value === "string" && /^asset:\/\//i.test(value.trim()) && !privateAsset.test(value)) {
    throw new Error("Use an asset reference from a review task owned by this New API account");
  }
  return value;
}

function outputURL(value) {
  if (typeof value !== "string" || value.length > 8192) return "";
  return /^https:\/\/[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?(?::443)?(?:[/?#]|$)/i.test(value) &&
    !/[\u0000-\u0020\u007f\\]/.test(value) ? value : "";
}

function validateMedia(value) {
  if (Array.isArray(value)) {
    for (const item of value) validateMedia(item);
    return;
  }
  if (typeof value !== "string" || value === "") return;
  if (privateAsset.test(value) || /^data:(?:image|video|audio)\/[a-z0-9.+-]+;base64,/i.test(value)) return;
  const url = outputURL(value);
  if (!url || /^https:\/\/(?:localhost|[^/?#]*\.(?:localhost|local|internal|test))(?::443)?(?:[/?#]|$)/i.test(url) ||
      /^https:\/\/[0-9.]+(?::443)?(?:[/?#]|$)/.test(url)) {
    throw new Error("Media references must use a public HTTPS hostname or a supported inline media format");
  }
}

function collectOriginTasks(value, found) {
  if (typeof value === "string") {
    const match = privateAsset.exec(value);
    if (match) found.add(identifier(match[1]));
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectOriginTasks(item, found);
  }
}

function translateAssets(value, originTasks) {
  if (typeof value === "string") {
    const match = privateAsset.exec(value);
    if (!match) return value;
    const origin = originTasks.find(task => task.taskId === match[1] && task.action === "review");
    if (!origin || !["SUCCESS", "FAILURE"].includes(origin.status)) throw new Error("Complete the owned material review before using this asset");
    const approved = approvedAssets(origin.data);
    const asset = approved[Number(match[2])];
    if (!asset || !asset.id) throw new Error("This material was not approved");
    return "asset://" + identifier(asset.id);
  }
  if (Array.isArray(value)) return value.map(item => translateAssets(item, originTasks));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, translateAssets(item, originTasks)]));
  }
  return value;
}

function approvedAssets(body) {
  const data = taskInfo(body);
  const items = data.result && (data.result.usable_assets || data.result.assets);
  if (!Array.isArray(items)) return [];
  return items.filter(asset => asset && asset.status === "Active" && typeof (asset.asset_id || asset.id) === "string")
    .map(asset => ({ id: identifier(asset.asset_id || asset.id), type: asset.asset_type }));
}

function credentials(ctx, json) {
  const value = typeof ctx.apiKey === "string" && ctx.apiKey ? "Bearer " + ctx.apiKey : ctx.authHeader;
  if (typeof value !== "string" || !/^Bearer [^\s]+$/.test(value)) throw new Error("A channel API key is required");
  const headers = { Authorization: value, "X-Task-Privacy": "neutral-v2" };
  if (json) headers["Content-Type"] = "application/json";
  return headers;
}

// The generic video API has strict model-scoped gateway idempotency.
// Keep this explicit capability list aligned with the documented backend contract;
// never send the header for an unverified model on these routes.
const genericVideoActions = new Set(["video", "video_compat", "video_openai"]);
const durableGenericVideoModels = new Set([
  "seedance-2.0", "seedance-2.0-fast", "seedance-2.0-mini", "seedance-2.5",
  "seedance-2.0-intl", "seedance-2.0-fast-intl", "seedance-2.0-mini-intl", "seedance-2.5-intl",
  "seedance-2.0-nsfw", "seedance-2.0-fast-nsfw", "seedance-2.0-mini-nsfw", "seedance-2.5-nsfw",
  "seedance-2.5-flash", "seedance-2-5-flash", "doubao-seedance-2.0",
  "kling-v4", "kling-v4-flash", "kling-image-4.0", "magi-2", "gemini-omni-1.2-flash",
  "vidu-image-q2", "vidu-video-q4-preview", "pixverse-video-v6.0", "pixverse-video-c1",
  "wan3.0-video-prime-intl", "wan3.0-video-prime-nsfw",
]);

function taskHeaders(ctx, json, upstreamModel) {
  const headers = credentials(ctx, json);
  const supplied = (ctx.requestHeaders || {})["Idempotency-Key"];
  if (supplied !== undefined && supplied !== "" && !/^[A-Za-z0-9_.:-]{1,128}$/.test(supplied)) {
    throw new Error("Invalid Idempotency-Key");
  }
  // The host's public task ID namespaces the upstream request to this submission.
  // Never send a caller-controlled idempotency key directly to a shared account.
  // Image, material review and other existing paths keep their established
  // behavior. Generic video submissions only use the header for supported IDs.
  if (ctx.publicTaskId && (!genericVideoActions.has(ctx.action) || durableGenericVideoModels.has(upstreamModel))) {
    headers["Idempotency-Key"] = "newapi-" + identifier(ctx.publicTaskId);
  }
  return headers;
}

function decode(ctx, action) {
  const body = ctx.body || {};
  let data;
  let files = [];
  if (body.kind === "json") {
    data = clean(requireObject(body.value));
  } else if (body.kind === "multipart") {
    data = {};
    for (const name of Object.keys(body.fields || {})) {
      const values = body.fields[name];
      if (blockedFields.includes(name.toLowerCase())) throw new Error("Unsupported multipart field");
      if (values.length !== 1) throw new Error("Multipart text fields must appear once");
      data[name] = clean(values[0]);
    }
    files = (body.files || []).map(file => {
      if (!/^(image(?:\[\d*\])?|mask|input_reference)$/.test(file.field)) throw new Error("Unsupported media upload field");
      if (!Number.isSafeInteger(file.size) || file.size <= 0) throw new Error("Empty media file");
      return { name: file.field, fileRef: file.ref };
    });
  } else {
    throw new Error("Use a JSON or multipart request");
  }
  const model = identifier(ctx.model || data.model);
  delete data.model;
  if (genericVideoActions.has(action) && isPix(model)) {
    if (files.length) throw new Error("Use JSON for this video model");
    action = data.image_references ? "pix_ref" : data.first_frame_img || data.last_frame_img ? "pix_frames" :
      data.img_id || data.img_ids ? "pix_image" : "pix_text";
  }
  if (pixActions.includes(action)) {
    if (!isPix(model)) throw new Error("Unsupported video model");
    for (const field of ["img_id","first_frame_img","last_frame_img"]) {
      if (typeof data[field] === "string" && data[field].includes("://")) validateMedia(data[field]);
    }
    for (const ref of data.image_references || []) {
      if (typeof ref?.img_id === "string" && ref.img_id.includes("://")) validateMedia(ref.img_id);
    }
  }
  if (action === "video_compat" && data.content !== undefined && !Array.isArray(data.content)) {
    throw new Error("Video content must be an array");
  }
  if ((action === "image_edit" || action === "image_edit_async") && files.length === 0) {
    throw new Error("Upload the reference images as multipart files");
  }
  if (!["image_edit", "image_edit_async", "video_openai"].includes(action) && files.length) {
    throw new Error("This endpoint does not accept file uploads");
  }
  if (action === "video_openai" && files.some(file => file.name !== "input_reference")) {
    throw new Error("Upload the video reference using input_reference");
  }
  if ((action === "image_edit" || action === "image_edit_async") && files.some(file => file.name === "input_reference")) {
    throw new Error("Upload the image reference using image or image[]");
  }
  if (data.response_format !== undefined && !["url", "b64_json"].includes(data.response_format)) {
    throw new Error("response_format must be url or b64_json");
  }
  const originTaskIds = new Set();
  collectOriginTasks(data, originTaskIds);
  if (originTaskIds.size && !videoActions.includes(action)) throw new Error("Reviewed materials can only be used as video references");
  const intent = { kind: "submit", model, action, requestBody: { data, files } };
  if (originTaskIds.size) intent.originTaskIds = [...originTaskIds];
  return intent;
}

function readQuery(ctx) {
  return { kind: "query", taskIds: [identifier(ctx.params.task_id)] };
}

function checkHTTP(response) {
  const code = response.statusCode || response.status;
  return code >= 200 && code < 300;
}

function videoInfo(body) {
  return body && body.data && !Array.isArray(body.data) ? body.data : body || {};
}

function taskInfo(body) {
  if (body && Array.isArray(body.data)) return body.data[0] || {};
  return videoInfo(body);
}

// Do not forward upstream text or arbitrary provider codes to clients.
function safeReason(data) {
  const err = data?.error || data?.fail_reason || data?.message;
  const code = err?.code || data?.code;
  if (["content_policy_violation", "content_filter", "unsafe_content"].includes(code) ||
      err === "Content policy violation") return "Content policy violation";
  if (["invalid_request", "invalid_parameter", "invalid_argument"].includes(code) ||
      err === "Invalid request parameters") return "Invalid request parameters";
  return "Generation failed";
}

function klingOutputs(body) {
  const entries = taskInfo(body).outputs;
  return Array.isArray(entries) ? entries.filter(item => item && outputURL(item.url)).map(item => ({
    type: "image", url: item.url, watermark_url: outputURL(item.watermark_url) || undefined, group_id: item.group_id
  })) : [];
}

function imageEntries(body) {
  const data = taskInfo(body);
  const images = (body && Array.isArray(body.data) && !data.task_id ? body.data : null) ||
    (data.result && data.result.images) || data.images || (data.url ? [data.url] : []);
  if (!Array.isArray(images)) return [];
  const result = [];
  for (const image of images) {
    if (!image) continue;
    const url = typeof image === "string" ? image : image.url;
    for (const address of (Array.isArray(url) ? url : [url])) {
      const validated = outputURL(address);
      if (validated) result.push({ url: validated });
    }
    if (!url && typeof image.b64_json === "string" && image.b64_json) result.push({ b64_json: image.b64_json });
    if (url && !Array.isArray(url) && result.length && result[result.length - 1].url === url && image.b64_json) {
      result[result.length - 1].b64_json = image.b64_json;
    }
  }
  return result;
}

const statuses = {
  pending: "SUBMITTED", created: "SUBMITTED", submitted: "SUBMITTED",
  queueing: "QUEUED", queued: "QUEUED", running: "IN_PROGRESS", processing: "IN_PROGRESS", in_progress: "IN_PROGRESS",
  succeeded: "SUCCESS", success: "SUCCESS", completed: "SUCCESS",
  failed: "FAILURE", error: "FAILURE", canceled: "FAILURE", cancelled: "FAILURE", expired: "FAILURE",
};

function normalizeStatus(value) {
  const name = typeof value === "string" ? value.toLowerCase() : "";
  return Object.prototype.hasOwnProperty.call(statuses, name) ? statuses[name] : "UNKNOWN";
}

function progress(value) {
  const n = typeof value === "number" ? value : typeof value === "string" && /^\d{1,3}%?$/.test(value) ? Number(value.replace("%", "")) : NaN;
  return Number.isFinite(n) && n >= 0 && n <= 100 ? Math.floor(n) + "%" : undefined;
}

export function buildSubmitRequest(ctx) {
  const path = Object.prototype.hasOwnProperty.call(paths, ctx.action) && paths[ctx.action];
  if (!path) throw new Error("Unsupported operation");
  const payload = requireObject(ctx.requestBody);
  const data = translateAssets(clean(requireObject(payload.data)), ctx.originTasks || []);
  if (ctx.action.startsWith("kling_image_") && Array.isArray(data.contents)) {
    for (const item of data.contents) {
      if (item?.type === "element" && !(typeof item.element_id === "string" && item.element_id.startsWith("preset:"))) {
        throw new Error("Use a public Kling preset for an image element");
      }
    }
  }
  if (ctx.action === "review" && (!Array.isArray(data.assets) || !data.assets.length || data.assets.length > 20 ||
      data.assets.some(asset => !asset || !outputURL(asset.url)))) {
    throw new Error("Submit 1 to 20 public HTTPS media URLs for review");
  }
  if (ctx.action === "review" && Object.prototype.hasOwnProperty.call(data, "group_id")) {
    throw new Error("Use a new private review group for this New API account");
  }
  if (ctx.action === "image" || ctx.action === "image_edit") data.response_format = "b64_json";
  if (ctx.action === "image" && apiOrigin(ctx) === "https://api.romaapi.com" &&
      (ctx.upstreamModel || ctx.model) === "gemini-nano-banana-3") delete data.response_format;
  const uploads = ctx.files || [];
  if (!Array.isArray(payload.files)) throw new Error("Invalid media references");
  const files = payload.files.map(part => {
    const upload = uploads.find(file => file.ref === part.fileRef && file.field === part.name);
    if (!upload) throw new Error("Invalid media reference");
    if (ctx.action === "video_openai" && upload.field === "input_reference") {
      return { name: upload.field, fileRef: upload.ref };
    }
    if (["image_edit", "image_edit_async"].includes(ctx.action) && /^(image(?:\[\d*\])?|mask)$/.test(upload.field)) {
      return { name: upload.field, fileRef: upload.ref };
    }
    throw new Error("Unsupported media upload field");
  });
  const model = identifier(ctx.upstreamModel || ctx.model);
  if (files.length || ctx.action === "image_edit" || ctx.action === "image_edit_async") {
    const parts = [{ name: "model", value: model }];
    for (const name of Object.keys(data)) parts.push({ name, value: data[name] });
    return { url: apiOrigin(ctx) + path, method: "POST", headers: taskHeaders(ctx, false, model), bodyType: "multipart", parts: parts.concat(files) };
  }
  return { url: apiOrigin(ctx) + path, method: "POST", headers: taskHeaders(ctx, true, model), body: { ...data, model } };
}

function inlineImages(body) {
  return imageEntries(body).map(({ b64_json }) => {
    if (typeof b64_json !== "string" || !geminiImageMime(b64_json) || /[^A-Za-z0-9+/=]/.test(b64_json)) {
      throw new Error("Image unavailable");
    }
    return { b64_json };
  });
}

export function parseSubmitResponse(ctx, response) {
  if (!checkHTTP(response)) throw new Error(safeReason(response.body || {}));
  const body = response.body || {};
  const data = taskInfo(body);
  if (body.error || data.error) throw new Error(safeReason(body.error ? body : data));
  if (pixActions.includes(ctx.action)) {
    if (Number(body.ErrCode || 0) !== 0) throw new Error("Generation failed");
    return { taskId: identifier(body.Resp?.video_id || body.task_id || data.task_id), taskData: {status:"SUBMITTED"} };
  }
  if (ctx.action === "midjourney") {
    return { taskId: identifier(body.id || data.task_id || data.id), taskData: { status: normalizeStatus(body.status || data.status) } };
  }
  if (videoActions.includes(ctx.action) || ["image_async", "image_edit_async", "review", "kling_image_gen", "kling_image_long"].includes(ctx.action)) {
    return { taskId: identifier(data.task_id || body.task_id || data.id), taskData: { status: normalizeStatus(data.status || data.state || body.status) } };
  }
  const entries = inlineImages(body);
  if (!entries.length) throw new Error("Generation returned no images");
  return {
    taskId: identifier(ctx.publicTaskId),
    taskData: { data: entries, ...storedImageSpec(body) },
    immediate: { status: "SUCCESS", progress: "100%" },
  };
}

export function buildQueryRequest(ctx) {
  const id = identifier(ctx.taskId);
  const model = identifier(ctx.upstreamModel || ctx.model);
  const path = pixActions.includes(ctx.action) ? "/v1/wand/pixverse/tasks/" + id :
    ctx.action.startsWith("kling_image_") ? "/v1/kling/kling-image-4.0/tasks/" + id :
    ["vidu_image", "vidu_ref"].includes(ctx.action) ? "/v1/wand/vidu/tasks/" + id :
    videoActions.includes(ctx.action) ? "/v1/videos/" + id :
    "/v1/tasks/" + id + (["review", "midjourney"].includes(ctx.action) ? "" : "?model=" + encodeURIComponent(model));
  return { url: apiOrigin(ctx) + path, method: "GET", headers: credentials(ctx, false) };
}

export function parseTaskResult(ctx, body, response) {
  if (!checkHTTP(response)) return { status: "UNKNOWN" };
  const data = ctx.action === "midjourney" && body && body.status ? body : taskInfo(body);
  const pix = pixActions.includes(ctx.action);
  if (pix && Number(body.ErrCode || 0) !== 0) return { status: "UNKNOWN" };
  const status = pix ? ({1:"SUCCESS",5:"IN_PROGRESS",6:"FAILURE",7:"FAILURE",8:"FAILURE"})[Number(body.Resp?.status)] || "UNKNOWN" :
    normalizeStatus(data.status || data.state);
  if (status === "FAILURE") return { status, reason: safeReason(data) };
  if (status === "SUCCESS") {
    if ((ctx.upstreamModel || ctx.model) === "vidu-video-q4-preview" && !billingTokens(body)) return { status: "UNKNOWN" };
    if (pix || ["vidu_image","vidu_ref"].includes(ctx.action)) {
      const delivery = pix ? body.Resp?.url : data.creations?.[0]?.url;
      if (!billingTokens(body) || !outputURL(delivery)) return { status: "UNKNOWN" };
    }
    if (ctx.action !== "review" && !videoActions.includes(ctx.action) && !(ctx.action.startsWith("kling_image_") ? klingOutputs(body) : imageEntries(body)).length) return { status: "FAILURE", reason: "Generation returned no images" };
    return { status, progress: "100%" };
  }
  const percent = progress(data.progress);
  return percent ? { status, progress: percent } : { status };
}

// An explicit price tier wins over geometry. Never infer a tier by rounding
// an arbitrary aspect ratio or by inspecting a reference image.
function imageSpec(record) {
  if (!record || typeof record !== "object") return {};
  const raw = record.image_resolution ?? record.resolution ?? record.output_image_type ??
    record.image_size ?? record.imageSize ?? record.variant ?? record.size;
  const text = typeof raw === "string" ? raw.trim().toUpperCase() : "";
  const pair = /^(\d{1,5})\s*X\s*(\d{1,5})$/.exec(String(record.size || raw || "").trim().toUpperCase());
  const width = Number(pair ? pair[1] : record.width);
  const height = Number(pair ? pair[2] : record.height);
  const facts = {};
  if ([width, height].every(n => Number.isSafeInteger(n) && n > 0 && n <= 65535)) {
    facts.image_width = width;
    facts.image_height = height;
    const edge = Math.max(width, height);
    if ([1024, 2048, 4096, 8192].includes(edge)) facts.image_resolution = edge / 1024 + "K";
  }
  if (text === "0.5K" || /^[1248]K$/.test(text)) facts.image_resolution = text;
  if (text === "UNKNOWN") facts.image_resolution = "unknown";
  return facts;
}

function requestSpec(data) {
  const facts = { ...imageSpec(data.settings), ...imageSpec(data.parameters),
    ...imageSpec(data.generationConfig?.imageConfig), ...imageSpec(data) };
  return { image_resolution: "unknown", ...facts,
    image_resolution_source: facts.image_resolution ? "requested" : "unknown" };
}

function outputSpec(body) {
  const data = taskInfo(body);
  const outputs = Array.isArray(body?.data) ? body.data : (data.result?.images || data.outputs || data.images || []);
  const specs = Array.isArray(outputs) ? outputs.map(imageSpec) : [];
  const common = {};
  for (const key of ["image_width", "image_height", "image_resolution"]) {
    if (specs.length && specs[0][key] && specs.every(item => item[key] === specs[0][key])) common[key] = specs[0][key];
  }
  const envelope = Array.isArray(body?.data) ? {} : data;
  const facts = { ...common, ...imageSpec(body), ...imageSpec(envelope), ...imageSpec(envelope.result),
    ...imageSpec(envelope.usage), ...imageSpec(body?.usage), ...imageSpec(envelope.billing), ...imageSpec(body?.billing) };
  if (!facts.image_resolution && specs.some(item => item.image_resolution)) facts.image_resolution = "unknown";
  if (facts.image_resolution) facts.image_resolution_source = facts.image_resolution === "unknown" ? "unknown" : "reported";
  return facts;
}

function storedImageSpec(body) {
  const facts = outputSpec(body);
  return { resolution: facts.image_resolution, width: facts.image_width, height: facts.image_height };
}

function mediaFacts(ctx) {
  const d = ctx.requestBody.data;
  const meta = d.metadata || {};
  const records = [d, meta, meta.input, meta.parameters, d.input, d.parameters, d.settings].filter(v => v && typeof v === "object");
  let images = (ctx.requestBody.files || []).filter(file => file.name !== "mask").length;
  let videos = 0, audio = 0;
  const count = v => Array.isArray(v) ? v.length : v ? 1 : 0;
  for (const obj of records) {
    for (const [key, value] of Object.entries(obj)) {
      if (/^(images?|image_urls?|reference_images?|first_frame(_image|_url)?|last_frame(_image|_url)?|input_reference|start_image|end_image|image_list|image_with_roles|image_tail)$/.test(key)) images += count(value);
      if (/^(videos?|video_urls?|reference_videos?|input_video|video_with_roles|video_list)$/.test(key)) videos += count(value);
      if (/^(audio_urls?|reference_audios?|audio_with_roles|audio_list)$/.test(key)) audio += count(value);
      if (["content","contents","media","subjects"].includes(key) && Array.isArray(value)) {
        for (const item of value) {
          if (item?.images) images += count(item.images);
          else if (item?.image_url || ["image","reference_image","first_frame","last_frame","refer_image","style_refer_image","subject_refer_image"].includes(item?.type)) images++;
          else if (item?.video_url || ["video","reference_video"].includes(item?.type)) videos++;
          else if (item?.audio_url || ["audio","reference_audio"].includes(item?.type)) audio++;
        }
      }
    }
  }
  const value = (...keys) => {
    for (const record of records) for (const key of keys) if (record[key] != null) return record[key];
  };
  const quality = String(value("quality") || "").toLowerCase();
  const mode = String(value("mode","generation_mode","speed","action") || "").toLowerCase();
  const skill = d.settings?.skill;
  const length = ["short","long"].includes(d.settings?.length) ? d.settings.length : "medium";
  const video = videoActions.includes(ctx.action);
  const automatic = videos ? "reference" : images > 1 ? "frames" : images ? "image" : "text";
  return {
    reference_images: images, reference_videos: videos, reference_audio: audio, reference_video: videos > 0,
    generation_mode: ctx.action === "kling_image_long" ? (skill === "webpage" ? "webpage" : "ecommerce_" + length) :
      ctx.action === "midjourney" ? (["fast","turbo"].includes(d.speed) ? d.speed : "relax") :
      ["pro","std","master","normal","fast","turbo","relax","edit","extend","omni"].includes(mode) ? mode :
      (mode === "referencegenerate" || ctx.action === "vidu_ref" ? "reference" : automatic),
    quality: ["low","medium","high","standard","hd"].includes(quality) ? quality : "unknown",
    layered: !!value("layers","layered","layer_count"),
    with_audio: video && !["false","off","0","silent","disabled"].includes(String(value("generate_audio","generateAudio","sound","audio","enable_audio") ?? true).toLowerCase()),
  };
}

function videoTier(value) {
  let text = String(value || "").trim().toUpperCase().split("-")[0];
  const dims = /^(\d+)X(\d+)$/.exec(text);
  if (dims) text = Math.min(Number(dims[1]), Number(dims[2])) + "P";
  if (text === "2160P") text = "4K";
  if (text === "1440P") text = "2K";
  return ["360P","480P","540P","720P","768P","1024P","1080P","2K","4K"].includes(text) ? text : undefined;
}

function measured(value) {
  if (!["string","number"].includes(typeof value) || String(value).trim() === "") return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 3600 ? n : undefined;
}

function isPix(name) {
  return name === "pixverse-video-v6.0" || name === "pixverse-video-c1";
}

function billingTokens(body) {
  const tokens = body?.tokenhub_usage?.total_tokens;
  if (typeof tokens !== "number" && !(typeof tokens === "string" && /^[0-9]+$/.test(tokens))) return undefined;
  const n = Number(tokens);
  return Number.isSafeInteger(n) && n > 0 && n <= 2147483647 ? n : undefined;
}

// Mirror the provider reservation bounds. Only a terminal receipt can
// replace the estimate. Never take token counts from caller metadata.
function reserveVideoTokens(model, data) {
  const duration = Number(data.duration);
  if (model === "vidu-video-q4-preview") {
    const rate = {"540P":28125,"720P":59375,"1080P":75000,"2K":118750,"4K":243750}[videoTier(data.resolution)] || 243750;
    return Math.ceil(rate * (duration > 0 && duration <= 16 ? duration : 16) * 1.25);
  }
  const rates = model === "pixverse-video-c1" ?
    {"360P":16666.67,"540P":22222.22,"720P":27777.78,"1080P":61111.12} :
    {"360P":13888.89,"540P":19444.44,"720P":27777.78,"1080P":58333.34};
  const rate = rates[videoTier(data.quality)] || 66666.67;
  const audio = data.generate_audio_switch === false ? 0 : 5555.56;
  return Math.ceil((rate + audio) * (duration > 0 && duration <= 15 ? duration : 15) * 1.25);
}

function videoSettlement(ctx, body) {
  const data = taskInfo(body);
  const name = ctx.upstreamModel || ctx.model;
  if (name === "vidu-video-q4-preview" || pixActions.includes(ctx.action) || ["vidu_image","vidu_ref"].includes(ctx.action)) {
    const tokens = billingTokens(body);
    if (!tokens) throw new Error("Incomplete billing receipt");
    return { requests: 1, video_tokens: tokens };
  }
  const bill = data.billing || body.billing || {};
  const meter = data.video_meter || body.video_meter || {};
  if (name === "kling-v3-motion-control" || name === "grok-imagine-video-1.5") {
    const charged = measured(meter.billable_seconds ?? bill.billable_seconds);
    return charged > 0 ? {requests:1, billable_seconds:charged} : {requests:1};
  }
  const facts = { requests: 1 };
  const resolution = videoTier(bill.resolution || bill.tariff_variant || data.resolution || data.size || data.metadata?.resolution);
  if (resolution) facts.video_resolution = resolution;
  const input = measured(meter.input_video_seconds ?? bill.billable_input_video_seconds ?? bill.input_video_seconds);
  const output = measured(meter.output_video_seconds ?? bill.output?.billable_seconds ?? data.seconds ?? data.duration ?? data.usage?.duration);
  const seconds = measured(bill.billable_seconds ?? meter.billable_seconds ?? data.billable_seconds);
  if (input !== undefined) facts.input_seconds = input;
  if (input > 0 || /-input$/i.test(bill.tariff_variant || "")) facts.reference_video = true;
  if (output !== undefined) facts.output_seconds = output;
  if (seconds !== undefined) facts.billable_seconds = seconds;
  else if (output > 0) facts.billable_seconds = output;
  const tokens = Number(bill.actual_video_tokens ?? data.usage?.completion_tokens ?? data.usage?.video_tokens);
  if (Number.isSafeInteger(tokens) && tokens > 0 && tokens <= 2147483647) facts.video_tokens = tokens;
  return facts;
}

// Legacy hosts multiply every numeric ratio. A duration, pixel size or
// reference count must never become an extra multiplier on a fixed price.
export function extractUsage(ctx) {
  const facts = requestFacts(ctx);
  if (ctx.usagePurpose !== "billing_ratios") return facts;
  if (videoActions.includes(ctx.action)) {
    const data = ctx.requestBody.data;
    const duration = measured(data.duration ?? data.seconds);
    return duration ? { requests: 1, requested_seconds: duration } : { requests: 1 };
  }
  if (ctx.action === "midjourney" || ctx.action === "review") return { requests: facts.requests };
  return { requests: 1, image_count: facts.image_count };
}

function requestFacts(ctx) {
  if (ctx.action === "review") return { requests: 0, billable_seconds: 0, video_tokens: 0, reference_video: false, video_resolution: "unknown" };
  const data = ctx.requestBody.data;
  const facts = mediaFacts(ctx);
  if (videoActions.includes(ctx.action)) {
    const params = data.metadata?.parameters || data.parameters || {};
    const model = String(ctx.upstreamModel || ctx.model).toLowerCase();
    const veo = model.startsWith("veo-");
    const happy = model === "happywan" || model === "happywan-prime";
    const fallback = veo ? 8 : model === "minimax-h3" ? 4 : 5;
    const auto = happy ? 45 : model.startsWith("seedance-2.0") ? 15 : 30;
    const raw = (veo ? data.metadata?.durationSeconds : undefined) ??
      data.duration ?? data.seconds ?? data.metadata?.duration ?? params.duration;
    const seconds = Number(raw) === -1 ? auto : measured(raw ?? fallback);
    if (!seconds) throw new Error("Invalid duration");
    const target = (veo ? data.metadata?.resolution : undefined) ??
      data.resolution ?? data.size ?? data.metadata?.resolution ?? params.resolution ?? data.settings?.resolution;
    let resolution = videoTier(target);
    if (!target) {
      if (happy) resolution = data.content && !data.metadata?.parameters ? "720P" : "1080P";
      else if (model === "wan3.0-video" || model === "magi-2") resolution = "1080P";
      else if (model === "minimax-h3") resolution = "768P";
      else if (veo || /^(seedance-|kling-v4|wan3.0-video-prime)/.test(model)) resolution = "720P";
    }
    resolution = resolution || "unknown";
    const result = { ...facts, input_seconds: 0, output_seconds: 0, requests: 1, requested_seconds: seconds, billable_seconds: seconds, video_resolution: resolution };
    if (isPix(model) || model === "vidu-video-q4-preview") {
      result.video_tokens = reserveVideoTokens(model, data);
      if (isPix(model)) {
        result.video_resolution = videoTier(data.quality) || "unknown";
        result.with_audio = data.generate_audio_switch === true;
        result.reference_images = data.image_references?.length || data.img_ids?.length ||
          [data.img_id,data.first_frame_img,data.last_frame_img].filter(Boolean).length;
        result.generation_mode = ({pix_text:"text",pix_image:"image",pix_frames:"frames",pix_ref:"reference"})[ctx.action] || "text";
      } else {
        result.video_resolution = videoTier(data.resolution) || "720P";
        result.with_audio = data.audio ?? (ctx.action !== "vidu_ref");
      }
    }
    if (model === "grok-imagine-video-1.5") {
      result.billable_seconds = Math.max(6,seconds);
      result.video_resolution = videoTier(data.resolution || data.size) || "720P";
    }
    if (model === "kling-v3-motion-control") {
      if (!["std","pro"].includes(data.mode) || !["image","video"].includes(data.character_orientation)) throw new Error("Invalid motion parameters");
      result.generation_mode = data.mode;
      const limit = data.character_orientation === "video" ? 30 : 10;
      result.billable_seconds = raw == null ? limit : Math.max(3,Math.min(seconds,limit));
    }
    if (/^seedance-.*-intl$/i.test(ctx.upstreamModel || ctx.model)) {
      const pixels = ({"480P":450000,"720P":983040,"1080P":2200000,"4K":9000000})[resolution] || 9000000;
      result.video_tokens = Math.ceil(pixels * (24 * seconds + 1) / 1024);
    }
    return result;
  }
  if (ctx.action === "midjourney") {
    const count = data.repeat === undefined ? 1 : Number(data.repeat);
    if (!Number.isSafeInteger(count) || count < 1 || count > 40) throw new Error("repeat must be 1 to 40");
    return { requests: count, ...requestSpec(data), ...facts };
  }
  if (ctx.action.startsWith("kling_image_")) {
    const settings = data.settings || {};
    const spec = requestSpec(data);
    if (spec.image_resolution === "unknown") spec.image_resolution = ctx.action === "kling_image_long" ? "1K" : "2K";
    const count = ctx.action === "kling_image_long" ? 1 : settings.result_type === "series" ? (settings.series_amount === "auto" ? 10 : settings.series_amount ?? 4) : settings.n ?? 1;
    if (!Number.isSafeInteger(count) || count < 1 || count > 10) throw new Error("Invalid Kling image count");
    return { requests: 1, image_count: count, ...spec, ...facts };
  }
  const count = data.n === undefined ? 1 : Number(data.n);
  if (!Number.isSafeInteger(count) || count < 1) throw new Error("n must be a positive whole number");
  return { requests: 1, image_count: count, ...requestSpec(data), ...facts };
}

export function extractUsageOnComplete(ctx, result, body) {
  if (result.status !== "SUCCESS") return null;
  if (ctx.action === "review") return { requests: 0, billable_seconds: 0, video_tokens: 0, reference_video: false, video_resolution: "unknown" };
  if (ctx.action === "midjourney") {
    const tasks = body && body.tasks;
    const count = Array.isArray(tasks) ? tasks.filter(task => normalizeStatus(task.status) === "SUCCESS").length : 1;
    return { requests: count, image_count: imageEntries(body).length, ...outputSpec(body) };
  }
  if (!videoActions.includes(ctx.action)) return { requests: 1, image_count: ctx.action.startsWith("kling_image_") ? klingOutputs(body).length : imageEntries(body).length, ...outputSpec(body) };
  return videoSettlement(ctx, body);
}

export function extractUsageOnSubmit(ctx, body) {
  if (ctx.action === "image" || ctx.action === "image_edit") {
    return { requests: 1, image_count: imageEntries(body).length };
  }
  return null;
}

// Source URLs are private. Only the host can mint a usable public URL.
function imageSources(task) {
  const kling = (task.action || "").startsWith("kling_image_");
  const entries = kling ? klingOutputs(task.data) : imageEntries(task.data);
  const sources = [];
  entries.forEach((item, index) => {
    if (item.url) sources.push({ key: "image-" + index, url: item.url });
    if (item.watermark_url) sources.push({ key: "watermark-" + index, url: item.watermark_url });
  });
  return sources;
}

function projectedImages(ctx, task, kling = false) {
  const entries = kling ? klingOutputs(task.data) : imageEntries(task.data);
  const projected = [];
  for (let i = 0; i < entries.length; i++) {
    const artifact = ctx.artifacts?.["image-" + i];
    if (artifact?.type !== "image" || !artifact.url) throw new Error("artifact_not_found");
    const item = { url: artifact.url };
    if (kling) {
      item.type = "image";
      if (/^[a-zA-Z0-9_-]{1,128}$/.test(String(entries[i].group_id ?? ""))) item.group_id = entries[i].group_id;
      const watermark = ctx.artifacts?.["watermark-" + i];
      if (watermark?.type === "image" && watermark.url) item.watermark_url = watermark.url;
    }
    projected.push(item);
  }
  if (!projected.length) throw new Error("artifact_not_found");
  return projected;
}

export function listArtifacts(task) {

  if (task.status !== "SUCCESS" || task.action === "review") return [];
  if (!videoActions.includes(task.action)) {
    return imageSources(task).map(item => ({ key: item.key, type: "image" }));
  }
  if (["vidu_image", "vidu_ref"].includes(task.action)) return viduFiles(task).map(({key, type}) => ({key, type}));
  const data = taskInfo(task.data);
  const files = [{ key: "video", type: "video" }];
  if (typeof data.last_frame_url === "string" && data.last_frame_url) files.push({ key: "last-frame", type: "image" });
  return files;
}

function viduFiles(task) {
  const files = [];
  const creations = taskInfo(task.data).creations;
  if (Array.isArray(creations)) creations.forEach((item, index) => {
    if (outputURL(item?.url)) files.push({ key: "clip-" + index, type: "video", url: item.url });
    if (outputURL(item?.cover_url)) files.push({ key: "cover-" + index, type: "image", url: item.cover_url });
  });
  return files;
}

export function buildContentRequest(ctx) {
  if (pixActions.includes(ctx.action)) {
    const url = outputURL(ctx.data?.Resp?.url);
    if (ctx.artifactKey !== "video" || !url) throw new Error("artifact_not_found");
    return { url, method:"GET", credentialless:true };
  }
  if (["vidu_image", "vidu_ref"].includes(ctx.action)) {
    const file = viduFiles(ctx).find(item => item.key === ctx.artifactKey);
    if (!file) throw new Error("artifact_not_found");
    return { url: file.url, method: "GET", credentialless: true };
  }
  const action = ctx.artifactKey;
  if (/^(image|watermark)-[0-9]+$/.test(action)) {
    const item = imageSources(ctx).find(entry => entry.key === action);
    if (!item) throw new Error("artifact_not_found");
    return { url: item.url, method: "GET", credentialless: true };
  }
  if (action !== "video" && action !== "last-frame") throw new Error("Unknown artifact");
  const suffix = action === "video" ? "content" : "last-frame";
  return { url: apiOrigin(ctx) + "/v1/videos/" + identifier(ctx.upstreamTaskId) + "/" + suffix, method: "GET", headers: credentials(ctx, false) };
}

function statusForClient(status) {
  return { NOT_START: "queued", SUBMITTED: "submitted", QUEUED: "queued", IN_PROGRESS: "in_progress", SUCCESS: "completed", FAILURE: "failed" }[status] || "unknown";
}

function clientVideo(ctx, task) {
  const artifacts = ctx.artifacts || {};
  const result = {};
  if (artifacts.video) result.url = artifacts.video.url;
  if (artifacts["last-frame"]) result.last_frame_url = artifacts["last-frame"].url;
  if (task.status === "FAILURE") result.error = { message: safeReason({ fail_reason: task.fail_reason }), code: "generation_failed" };
  const data = taskInfo(task.data);
  if (data.usage && typeof data.usage.completion_tokens === "number") result.usage = { completion_tokens: data.usage.completion_tokens };
  return result;
}

function arkPayload(ctx) {
  const body = clean(requireObject(ctx.body && ctx.body.value));
  const input = body.content;
  if (!Array.isArray(input) || !input.length) throw new Error("Ark content is required");
  const texts = [];
  const media = { image_url: "image_with_roles", video_url: "video_with_roles", audio_url: "audio_with_roles" };
  const aliases = {
    "doubao-seedance-2-0-260128": "seedance-2.0",
    "doubao-seedance-2-0-fast-260128": "seedance-2.0-fast",
    "doubao-seedance-2-5-260628": "seedance-2.5",
    "doubao-seedance-2-5-flash-261115": "seedance-2.5-flash",
  };
  const declaredModel = identifier(body.model);
  const model = Object.prototype.hasOwnProperty.call(aliases, declaredModel) ? aliases[declaredModel] : declaredModel;
  if (!/^seedance-2\.(0(?:-fast|-mini)?|5(?:-flash)?)$/.test(model)) throw new Error("This Ark model does not have a supported mapping");
  const fields = { ...body, model, aspect_ratio: body.ratio };
  delete fields.content;
  delete fields.ratio;
  for (const part of input) {
    if (part.type === "text" && typeof part.text === "string") {
      texts.push(part.text);
    } else if (Object.prototype.hasOwnProperty.call(media, part.type) && part[part.type] && typeof part[part.type].url === "string") {
      const key = media[part.type];
      const role = part.role || { image_url: "reference_image", video_url: "reference_video", audio_url: "reference_audio" }[part.type];
      if (!fields[key]) fields[key] = [];
      fields[key].push({ url: part[part.type].url, role });
    } else {
      throw new Error("Unsupported Ark content type");
    }
  }
  if (texts.length) fields.prompt = texts.join("\n");
  if (fields.aspect_ratio === undefined) delete fields.aspect_ratio;
  return decode({ ...ctx, body: { kind: "json", value: fields } }, "video");
}

function klingPayload(ctx, action) {
  const body = requireObject(ctx.body && ctx.body.value);
  const model = identifier(body.model_name || body.model);
  return decode({ ...ctx, model }, action);
}

function xaiPayload(ctx) {
  const body = clean(requireObject(ctx.body && ctx.body.value));
  if (body.model !== "grok-imagine-video-1.5") throw new Error("This xAI model does not have a supported mapping");
  const { model, prompt, duration, resolution, aspect_ratio, image, ...options } = body;
  if (Object.keys(options).length) throw new Error("This xAI video option is not supported by this endpoint");
  const fields = { model, prompt, duration, resolution, aspect_ratio };
  if (image) {
    if (!outputURL(requireObject(image).url)) throw new Error("The xAI reference image requires a public HTTPS URL");
    fields.image_urls = [image.url];
  }
  return decode({ ...ctx, body: { kind: "json", value: fields } }, "video");
}

function viduPayload(ctx, action) {
  const body = clean(requireObject(ctx.body && ctx.body.value));
  if (typeof body.model !== "string") throw new Error("A Vidu model is required");
  if (["viduq4", "viduq4-preview"].includes(body.model)) body.model = "vidu-video-q4-preview";
  if (body.images !== undefined) validateMedia(body.images);
  if (body.model !== "vidu-video-q4-preview") throw new Error("This Vidu model does not have a supported mapping");
  if (action === "generate" || action === "referenceGenerate") {
    if (action === "generate" && (!Array.isArray(body.images) || body.images.length !== 1)) throw new Error("Image-to-video requires one starting image");
    if (action === "referenceGenerate" && !body.images?.length && !body.subjects?.length) throw new Error("Reference-to-video requires images or subjects");
    return decode({ ...ctx, body: {kind: "json", value: body} }, action === "generate" ? "vidu_image" : "vidu_ref");
  }
  if (action !== "textGenerate" && (!Array.isArray(body.images) || !body.images.length)) {
    throw new Error("This Vidu task requires image references");
  }
  const { model, prompt, duration, aspect_ratio, resolution, images, ...options } = body;
  const fields = { model, prompt, duration, aspect_ratio, resolution, images, metadata: { ...options, action } };
  return decode({ ...ctx, body: { kind: "json", value: fields } }, "video");
}

function wanPayload(ctx) {
  const body = clean(requireObject(ctx.body && ctx.body.value));
  const { model, input, parameters = {}, ...options } = body;
  if (!["wan3.0-video", "wan3.0-video-prime"].includes(model) || Object.keys(options).length) {
    throw new Error("Send a supported Wan 3 model with input and parameters");
  }
  const inputObject = requireObject(input);
  const params = requireObject(parameters);
  if (typeof inputObject.prompt !== "string" || !inputObject.prompt.trim()) throw new Error("Wan input.prompt is required");
  const fields = { model, prompt: inputObject.prompt, metadata: { input: inputObject, parameters: params } };
  if (params.duration !== undefined) fields.duration = params.duration;
  if (params.resolution !== undefined) fields.resolution = params.resolution;
  return decode({ ...ctx, body: { kind: "json", value: fields } }, "video");
}

function geminiImage(ctx) {
  const operation = ctx.params && ctx.params.operation;
  const match = typeof operation === "string" && /^([^:]+):generateContent$/.exec(operation);
  if (!match) throw new Error("Use Gemini generateContent for image requests");
  const aliases = {
    "gemini-3.1-flash-image-preview": "gemini-3.1-flash-image-preview",
    "gemini-3.1-flash-image": "gemini-3.1-flash-image-preview",
    "gemini-3-pro-image-preview": "gemini-3-pro-image",
    "gemini-3-pro-image": "gemini-3-pro-image",
    "gemini-nano-banana-3": "gemini-nano-banana-3",
    "gemini-nano-banana-2.1": "gemini-nano-banana-2.1",
  };
  if (!Object.prototype.hasOwnProperty.call(aliases, match[1])) throw new Error("This Gemini image model does not have a supported mapping");
  const body = clean(requireObject(ctx.body && ctx.body.value));
  const { contents, generationConfig = {}, ...options } = body;
  if (Object.keys(options).length || !Array.isArray(contents) || !contents.length) {
    throw new Error("Send Gemini image contents and generationConfig");
  }
  const { imageConfig = {}, responseModalities, candidateCount, ...config } = requireObject(generationConfig);
  const { aspectRatio, imageSize, ...imageOptions } = requireObject(imageConfig);
  if (Object.keys(config).length || Object.keys(imageOptions).length ||
      (responseModalities !== undefined && (!Array.isArray(responseModalities) || !responseModalities.includes("IMAGE") ||
       responseModalities.some(value => value !== "IMAGE" && value !== "TEXT")))) {
    throw new Error("Unsupported Gemini image generation configuration");
  }
  const texts = [];
  const images = [];
  for (const turn of contents) {
    if (!turn || !Array.isArray(turn.parts)) throw new Error("Gemini contents must contain parts");
    for (const part of turn.parts) {
      if (part && typeof part.text === "string") texts.push(part.text);
      else if (part && (part.inlineData || part.inline_data)) {
        const image = requireObject(part.inlineData || part.inline_data);
        const mime = image.mimeType || image.mime_type;
        if (typeof image.data !== "string" || !/^image\/(?:png|jpeg|webp)$/.test(mime)) {
          throw new Error("Gemini inline images must be PNG, JPEG or WebP");
        }
        images.push("data:" + mime + ";base64," + image.data);
      } else if (part && (part.fileData || part.file_data)) {
        const image = requireObject(part.fileData || part.file_data);
        const uri = image.fileUri || image.file_uri;
        if (!outputURL(uri)) throw new Error("Gemini file data requires a public HTTPS image URL");
        images.push(uri);
      } else throw new Error("Unsupported Gemini image part");
    }
  }
  const data = { model: aliases[match[1]], prompt: texts.join("\n"), response_format: "b64_json" };
  if (images.length) data.image_urls = images;
  if (aspectRatio !== undefined) data.size = aspectRatio;
  if (imageSize !== undefined) data.resolution = imageSize;
  if (candidateCount !== undefined) data.n = candidateCount;
  return decode({ ...ctx, body: { kind: "json", value: data } }, "image");
}

function geminiImageMime(data) {
  if (data.startsWith("iVBORw0KGgo")) return "image/png";
  if (data.startsWith("/9j/")) return "image/jpeg";
  if (data.startsWith("UklGR")) return "image/webp";
  return "";
}

export const protocols = {
  openai_image: {
    decodeRequest(ctx) { return decode(ctx, ctx.operation === "edit" ? "image_edit" : "image"); },
    render(_ctx, task) { return { data: inlineImages(task.data) }; },
  },
  openai_video: {
    decodeRequest(ctx) { return decode(ctx, "video_openai"); },
    render: clientVideo,
  },
};

export const native = {
  pix_text(ctx) { return decode(ctx, "pix_text"); },
  pix_image(ctx) { return decode(ctx, "pix_image"); },
  pix_frames(ctx) { return decode(ctx, "pix_frames"); },
  pix_ref(ctx) { return decode(ctx, "pix_ref"); },
  submitPix(_ctx, task) { return { ErrCode: 0, Resp: { video_id: task.task_id } }; },
  queryPix(ctx, task) {
    if (!task) return readQuery(ctx);
    const status = {SUCCESS:1,FAILURE:6,IN_PROGRESS:5}[task.status] || 5;
    const url = task.status === "SUCCESS" ? ctx.artifacts?.video?.url : undefined;
    if (status === 1 && !url) throw new Error("artifact_not_found");
    return {ErrCode:0, Resp:{video_id:task.task_id,status,url}};
  },
  error(_ctx, error) {
    const message = error.httpStatus === 404 ? "Task not found" :
      error.httpStatus === 429 ? "Too many requests" : safeReason(error);
    return { error: { code: "task_error", message } };
  },
  klingImageJob(ctx) { return decode({...ctx, model: "kling-image-4.0"}, "kling_image_gen"); },
  klingLong(ctx) { return decode({...ctx, model: "kling-image-4.0"}, "kling_image_long"); },
  submitKlingImage(_ctx, task) { return {task_id: task.task_id, status: statusForClient(task.status)}; },
  queryKlingImage(ctx, task) {
    if (!task) return readQuery(ctx);
    return {task_id: task.task_id, object: "image", model: "kling-image-4.0", status: statusForClient(task.status), outputs: task.status === "SUCCESS" ? projectedImages(ctx, task, true) : [], error: task.status === "FAILURE" ? {message: safeReason(task)} : undefined};
  },
  generateImage(ctx) { return decode(ctx, "image_async"); },
  editImage(ctx) { return decode(ctx, "image_edit_async"); },
  midjourney(ctx) { return decode(ctx, "midjourney"); },
  generateVideo(ctx) { return decode(ctx, "video"); },
  geminiImage,
  wanVideo: wanPayload,
  submitWan(_ctx, task) { return { output: { task_id: task.task_id, task_status: "PENDING" } }; },
  queryWan(ctx, task) {
    const result = clientVideo(ctx, task);
    const taskStatus = { SUCCESS: "SUCCEEDED", FAILURE: "FAILED", IN_PROGRESS: "RUNNING", QUEUED: "PENDING", SUBMITTED: "PENDING", NOT_START: "PENDING" }[task.status] || "UNKNOWN";
    const output = { task_id: task.task_id, task_status: taskStatus };
    if (result.url) output.video_url = result.url;
    if (result.error) {
      output.code = result.error.code;
      output.message = result.error.message;
    }
    return { output };
  },
  geminiImageResult(_ctx, task) {
    const images = inlineImages(task.data);
    const candidates = images.map((image, index) => {
      const mimeType = image.b64_json ? geminiImageMime(image.b64_json) : "";
      if (!mimeType) throw new Error("Generation returned an unsupported Gemini image format");
      return { index, content: { role: "model", parts: [{ inlineData: { mimeType, data: image.b64_json } }] }, finishReason: "STOP" };
    });
    if (!candidates.length) throw new Error("Generation returned no Gemini image data");
    return { candidates };
  },
  minimaxVideo(ctx) {
    const intent = decode(ctx, "video_compat");
    if (intent.model !== "MiniMax-H3" || !Array.isArray(intent.requestBody.data.content)) {
      throw new Error("The MiniMax V2 route supports MiniMax-H3 with a content array");
    }
    return intent;
  },
  xaiVideo: xaiPayload,
  viduText(ctx) { return viduPayload(ctx, "textGenerate"); },
  viduImage(ctx) { return viduPayload(ctx, "generate"); },
  viduFrames(ctx) { return viduPayload(ctx, "firstTailGenerate"); },
  viduReference(ctx) { return viduPayload(ctx, "referenceGenerate"); },
  arkVideo: arkPayload,
  klingText(ctx) { return klingPayload(ctx, "kling_text"); },
  klingImage(ctx) { return klingPayload(ctx, "kling_image"); },
  reviewAssets(ctx) {
    const intent = decode(ctx, "review");
    const data = intent.requestBody.data;
    if (Object.prototype.hasOwnProperty.call(data, "group_id") || !Array.isArray(data.assets) ||
      !data.assets.length || data.assets.length > 20) throw new Error("Submit 1 to 20 materials to a new review group");
    for (const asset of data.assets) {
      if (!asset || !outputURL(asset.url)) throw new Error("Materials for review require a public HTTPS URL");
    }
    return intent;
  },
  submitReview(_ctx, task) {
    return { code: 200, data: { id: task.task_id, status: statusForClient(task.status) } };
  },
  queryReview(_ctx, task) {
    const assets = approvedAssets(task.data).map((asset, index) => ({
      asset_url: "asset://" + identifier(task.task_id) + "/" + index, asset_type: asset.type, status: "Active",
    }));
    const data = { id: task.task_id, status: statusForClient(task.status), progress: task.progress, result: { usable_assets: assets } };
    if (task.status === "FAILURE") data.error = { message: safeReason({ fail_reason: task.fail_reason }) };
    return { code: 200, data };
  },
  submitArk(_ctx, task) { return { id: task.task_id }; },
  submitMiniMax(_ctx, task) { return { task_id: task.task_id }; },
  queryMiniMax(ctx, task) {
    if (!task) return readQuery(ctx);
    const result = clientVideo(ctx, task);
    return { task: { id: task.task_id, status: task.status === "SUCCESS" ? "succeeded" : statusForClient(task.status), video_url: result.url, content: result.url ? {url: result.url} : undefined, error: result.error } };
  },
  submitXAI(_ctx, task) { return { request_id: task.task_id }; },
  queryXAI(ctx, task) {
    const result = clientVideo(ctx, task);
    const status = { SUCCESS: "done", FAILURE: "failed" }[task.status] || "pending";
    return { status, video: result.url ? { url: result.url } : undefined, error: result.error };
  },
  submitVidu(_ctx, task) { return { task_id: task.task_id, state: "created" }; },
  queryVidu(ctx, task) {
    if (!task) return readQuery(ctx);
    if (["vidu_image", "vidu_ref"].includes(task.action)) {
      const creations = task.status !== "SUCCESS" ? [] : viduFiles(task).filter(item => item.type === "video").map(item => {
        const url = ctx.artifacts?.[item.key]?.url;
        if (!url) throw new Error("artifact_not_found");
        return { url, cover_url: ctx.artifacts[item.key.replace("clip-", "cover-")]?.url };
      });
      const state = { SUCCESS: "success", FAILURE: "failed", IN_PROGRESS: "processing" }[task.status] || "queueing";
      return { task_id: task.task_id, state, creations, err_code: task.status === "FAILURE" ? "generation_failed" : undefined };
    }
    const result = clientVideo(ctx, task);
    const state = { SUCCESS: "success", FAILURE: "failed", IN_PROGRESS: "processing" }[task.status] || "queueing";
    return { task_id: task.task_id, state, creations: result.url ? [{ url: result.url }] : [], err_code: result.error && result.error.code };
  },
  submitKling(_ctx, task) { return { code: 0, data: { task_id: task.task_id, task_status: "submitted" } }; },
  submitted(_ctx, task) { return { code: 200, data: [{ task_id: task.task_id, status: statusForClient(task.status) }] }; },
  queryTask(ctx, task) {
    if (!task) return readQuery(ctx);
    const data = { task_id: task.task_id, status: statusForClient(task.status), progress: task.progress };
    if (task.status === "SUCCESS") {
      if (ctx.artifacts && ctx.artifacts.video) Object.assign(data, clientVideo(ctx, task));
      else data.result = { images: projectedImages(ctx, task) };
    }
    if (task.status === "FAILURE") data.error = { message: safeReason({ fail_reason: task.fail_reason }) };
    return { data };
  },
  queryVideo(ctx, task) {
    if (!task) return readQuery(ctx);
    return { code: "success", data: { task_id: task.task_id, status: statusForClient(task.status), progress: task.progress, ...clientVideo(ctx, task) } };
  },
  queryArk(ctx, task) {
    if (!task) return readQuery(ctx);
    const result = clientVideo(ctx, task);
    const raw = taskInfo(task.data).status;
    const failure = ["expired", "cancelled"].includes(raw) ? raw : "failed";
    const status = { SUCCESS: "succeeded", FAILURE: failure, IN_PROGRESS: "running" }[task.status] || "queued";
    return { id: task.task_id, status, content: { video_url: result.url, last_frame_url: result.last_frame_url }, usage: result.usage, error: result.error };
  },
  queryKling(ctx, task) {
    if (!task) return readQuery(ctx);
    const result = clientVideo(ctx, task);
    return { code: 0, data: { task_id: task.task_id, task_status: task.status === "SUCCESS" ? "succeed" : statusForClient(task.status), task_status_msg: result.error && result.error.message, task_result: { videos: result.url ? [{ url: result.url }] : [] } } };
  },
};
