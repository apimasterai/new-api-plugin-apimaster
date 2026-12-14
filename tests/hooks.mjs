import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
const source = await readFile(new URL("../plugin.js", import.meta.url), "utf8");
const { listArtifacts, buildSubmitRequest, buildQueryRequest, buildContentRequest, parseSubmitResponse,
  parseTaskResult, extractUsage, extractUsageOnComplete, native, protocols } =
  await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));

const base = { baseUrl: "https://apimaster.ai", authHeader: "Bearer test-upstream", publicTaskId: "task_local" };
const input = (value, extra = {}) => ({ ...extra, body: { kind: "json", value } });
const drive = (intent, context = {}) => ({ ...base, ...intent, ...context });
const generate = protocols.openai_image.decodeRequest(input({ model: "gpt-image-2", n: 2, response_format: "b64_json", prompt: "a tree" }));
assert.deepEqual(extractUsage(generate), { reference_images:0, reference_videos:0, reference_audio:0, reference_video:false, generation_mode:"text", quality:"unknown", layered:false, with_audio:false, requests: 1, image_count: 2, image_resolution: "unknown", image_resolution_source: "unknown" });
const json = buildSubmitRequest(drive(generate, { upstreamModel: "gpt-image-2.5-flare", requestHeaders: { Authorization: "Bearer untrusted", "Idempotency-Key": "caller" } }));
assert.equal(json.url, "https://apimaster.ai/v1/images/generations");
assert.equal(json.body.model, "gpt-image-2.5-flare");
assert.equal(json.headers.Authorization, "Bearer test-upstream");
assert.equal(json.headers["Idempotency-Key"], "newapi-task_local");
assert.throws(() => buildSubmitRequest(drive(generate, { baseUrl: "https://other.invalid" })), /channel Base URL/);
assert.throws(() => buildQueryRequest({ ...base, taskId: "../other", model: "test", action: "video" }), /valid/);
assert.throws(() => protocols.openai_video.decodeRequest(input({ model: "seedance-2.5", video_urls: ["http://localhost/test"] })), /public HTTPS/);
assert.throws(() => buildSubmitRequest(drive(generate, { requestBody: { data: { metadata: { webhook_url: "https://example.test" } }, files: [] } })), /Callback/);
assert.throws(() => buildSubmitRequest(drive(generate, { requestBody: { data: {}, files: [{ name: "image", fileRef: "external" }] } })), /Invalid media/);
assert.equal(buildContentRequest({ ...base, artifactKey: "last-frame", upstreamTaskId: "task_remote", data: { last_frame_url: "https://other.invalid" } }).url,
  "https://apimaster.ai/v1/videos/task_remote/last-frame");

const image = parseSubmitResponse(drive(generate), { statusCode: 200, body: { data: [{ url: "https://media.example/image.png", b64_json: "iVBORw0KGgo=" }, { b64_json: "iVBORw0KGgo=" }] } });
assert.equal(image.immediate.status, "SUCCESS");
assert.equal(image.taskData.data.length, 2);
assert.throws(() => parseSubmitResponse(drive(generate), { statusCode: 200, body: { data: [] } }), /no images/);
const edit = protocols.openai_image.decodeRequest({ operation: "edit", body: { kind: "multipart",
  fields: { model: ["gpt-image-2"], prompt: ["edit"] }, files: [{ field: "image[]", ref: "request_file:image[]", size: 12 }] } });
const multipart = buildSubmitRequest(drive(edit, { files: [{ field: "image[]", ref: "request_file:image[]" }] }));
assert.equal(multipart.bodyType, "multipart");
assert.equal(multipart.parts.at(-1).fileRef, "request_file:image[]");

const video = protocols.openai_video.decodeRequest(input({ model: "seedance-2.5", duration: 5, prompt: "video" }));
for (const [status, normalized] of Object.entries({ queued: "QUEUED", processing: "IN_PROGRESS", completed: "SUCCESS", failed: "FAILURE", constructor: "UNKNOWN", something_new: "UNKNOWN" })) {
  const result = parseTaskResult(video, { status, error: "Bad media https://private.example/download Bearer sk-secret" }, { status: 200 });
  assert.equal(result.status, normalized);
  if (status === "failed") assert.equal(result.reason, "Generation failed");
}
assert.deepEqual(extractUsageOnComplete(video, { status: "SUCCESS" }, { billing: { billable_seconds: 7 } }), { requests: 1, billable_seconds: 7 });
assert.deepEqual(extractUsageOnComplete(video, { status: "SUCCESS" }, { actual_time: 31 }), { requests: 1 });
assert.throws(() => parseSubmitResponse(drive(video), { statusCode: 200, body: { data: [] } }), /valid model/);
assert.equal(native.klingText(input({ model_name: "kling-v4", prompt: "test" })).model, "kling-v4");
const ark = native.arkVideo(input({ model: "seedance-2.5", ratio: "16:9", content: [
  { type: "text", text: "Birds" },
  { type: "image_url", role: "first_frame", image_url: { url: "https://public.example/image.png" } },
] }));
assert.deepEqual(ark.requestBody.data, { aspect_ratio: "16:9", prompt: "Birds", image_with_roles: [{ url: "https://public.example/image.png", role: "first_frame" }] });

const review = native.reviewAssets(input({ model: "seedance-2.5", assets: [{ url: "https://public.example/image.png" }] }));
assert.equal(extractUsage(review).requests, 0);
assert.throws(() => native.reviewAssets(input({ model: "seedance-2.5", group_id: "group_other", assets: [{ url: "https://public.example/image.png" }] })), /new review group/);
const reviewData = { data: { result: { usable_assets: [{ asset_id: "asset_upstream", asset_type: "Image", status: "Active" }] } } };
const reviewed = native.queryReview({}, { task_id: "task_review", status: "SUCCESS", data: reviewData }).data.result.usable_assets[0].asset_url;
assert.equal(reviewed, "asset://task_review/0");
const usesAsset = native.generateVideo(input({ model: "seedance-2.5", image_urls: [reviewed] }));
assert.deepEqual(usesAsset.originTaskIds, ["task_review"]);
assert.throws(() => buildSubmitRequest(drive(usesAsset)), /owned material/);
const originTasks = [{ taskId: "task_review", action: "review", status: "SUCCESS", data: reviewData }];
assert.deepEqual(buildSubmitRequest(drive(usesAsset, { originTasks })).body.image_urls, ["asset://asset_upstream"]);
console.log("APIMaster plugin hooks passed");
const vidu = native.viduFrames(input({ model: "viduq4", prompt: "transition", images: ["https://public.example/start.png", "https://public.example/end.png"] }));
assert.equal(vidu.model, "vidu-video-q4-preview");
assert.equal(vidu.requestBody.data.metadata.action, "firstTailGenerate");
const grok = native.xaiVideo(input({ model: "grok-imagine-video-1.5", prompt: "moving", image: { url: "https://public.example/start.png" } }));
assert.deepEqual(grok.requestBody.data.image_urls, ["https://public.example/start.png"]);
assert.throws(() => native.xaiVideo(input({ model: "grok-imagine-video-1.5", last_frame: { url: "https://public.example/end.png" } })), /not supported/);
assert.equal(buildSubmitRequest(drive(native.minimaxVideo(input({ model: "MiniMax-H3", content: [{ type: "text", text: "A tree" }] })))).url,
  "https://apimaster.ai/v1/video/generations");

const wan = native.wanVideo(input({ model: "wan3.0-video", input: { prompt: "Birds", media: [{ type: "first_frame", url: "https://public.example/start.png" }] },
  parameters: { duration: 5, resolution: "720P" } }));
assert.equal(wan.requestBody.data.duration, 5);
assert.equal(buildSubmitRequest(drive(wan)).body.metadata.input.media[0].type, "first_frame");

// Match the production generic-video contract; test the resolved upstream ID,
// not the downstream display model. Preserve task-scoped keys on supported media.
for (const model of ["seedance-2.5", "kling-v4", "magi-2", "vidu-video-q4-preview", "pixverse-video-c1", "wan3.0-video-prime-intl"]) {
  const request = buildSubmitRequest(drive(native.generateVideo(input({ model, prompt: "A tree" }))));
  assert.equal(request.headers["Idempotency-Key"], "newapi-task_local", model);
}
for (const model of ["MiniMax-H3", "grok-imagine-video-1.5", "wan3.0-video", "wan3.0-video-prime", "kling-v3-motion-control", "veo-3.1-generate-preview", "unverified-video-model"]) {
  const request = buildSubmitRequest(drive(native.generateVideo(input({ model, prompt: "A tree" })), { requestHeaders: { "Idempotency-Key": "caller" } }));
  assert.equal(request.headers["Idempotency-Key"], undefined, model);
  assert.equal(request.headers.Authorization, "Bearer test-upstream");
}
const h3 = buildSubmitRequest(drive(native.minimaxVideo(input({ model: "MiniMax-H3", content: [{ type: "text", text: "A tree" }] }))));
assert.equal(h3.headers["Idempotency-Key"], undefined);
const genericVideo = native.generateVideo(input({ model: "seedance-2.5", prompt: "A tree" }));
assert.equal(buildSubmitRequest(drive(genericVideo, { upstreamModel: "MiniMax-H3" })).headers["Idempotency-Key"], undefined);
assert.equal(buildSubmitRequest(drive(genericVideo, { upstreamModel: "seedance-2.5" })).headers["Idempotency-Key"], "newapi-task_local");
assert.equal(buildSubmitRequest(drive(native.reviewAssets(input({ model: "seedance-2.5", assets: [{ url: "https://public.example/reference.png" }] })))).headers["Idempotency-Key"], "newapi-task_local");
console.log("APIMaster model-specific idempotency checks passed");
const h3OpenAI = protocols.openai_video.decodeRequest(input({ model: "MiniMax-H3", prompt: "A tree" }));
assert.equal(buildSubmitRequest(drive(h3OpenAI)).headers["Idempotency-Key"], undefined);
assert.equal(buildSubmitRequest(drive(native.klingText(input({ model_name: "kling-v4", prompt: "A tree" })))).headers["Idempotency-Key"], "newapi-task_local");
assert.equal(multipart.headers["Idempotency-Key"], "newapi-task_local");

const remoteTask = { task_id: "task_local", status: "IN_PROGRESS", data: {} };
assert.equal(native.queryArk({}, remoteTask).status, "running");
assert.equal(native.queryVidu({}, { ...remoteTask, action: "vidu_ref", status: "SUBMITTED" }).state, "queueing");
assert.equal(native.queryMiniMax({artifacts: {video: {url: "/v1/videos/task_local/content"}}}, remoteTask).task.content.url, "/v1/videos/task_local/content");
assert.equal(parseTaskResult({action: "vidu_ref"}, {state: "queueing"}, {statusCode: 200}).status, "QUEUED");
assert.equal(parseSubmitResponse({action: "image_async"}, {statusCode: 200, body: {task_id: "task_remote", data: []}}).taskId, "task_remote");

const { convertRequest, convertResponse } = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));
const roma = {baseUrl: "https://api.romaapi.com"};
const nano = {model: "gemini-nano-banana-3", body: {contents: [{parts: [{text: "blue dot"}]}]}};
const converted = convertRequest(roma, nano);
assert.equal(converted.path, "/v1/images/generations");
assert.equal(converted.body.model, nano.model);
assert.equal(converted.body.response_format, undefined);
assert.equal(convertRequest(base, nano).stream, false);
assert.throws(() => convertRequest(roma, {...nano, stream: true}), /non-streaming/);
assert.equal(convertResponse(roma, {status: 429, body: '{"error":{"code":"limited","message":"slow down"}}'}).error.code, "generation_failed");
const klingElement = id => drive(native.klingImageJob(input({contents: [{type: "element", element_id: id}]})));
assert.throws(() => buildSubmitRequest(klingElement("task_private")), /public Kling preset/);
assert.equal(buildSubmitRequest(klingElement("preset:42")).body.contents[0].element_id, "preset:42");

const privateURL = "https://media.example/signed.png?signature=do-not-expose";
const job = {task_id: "task_local", action: "image_async", status: "SUCCESS",
  data: {result: {images: [{url: privateURL}, {url: privateURL + "2"}]}}};
const refs = listArtifacts(job);
assert.deepEqual(refs.map(ref => ref.key), ["image-0","image-1"]);
const artifacts = Object.fromEntries(refs.map(ref => [ref.key, {...ref, url: "https://gateway.example/" + ref.key}]));
const publicResult = native.queryTask({artifacts}, job);
assert.deepEqual(publicResult.data.result.images.map(img => img.url), ["https://gateway.example/image-0", "https://gateway.example/image-1"]);
assert.throws(() => native.queryTask({}, job), /artifact_not_found/);
assert.throws(() => native.queryTask({artifacts: {"image-0":artifacts["image-0"]}}, job), /artifact_not_found/);
assert.throws(() => native.queryTask({}, {...job, data:{images:[{b64_json:"AAAA"}]}}), /artifact_not_found/);
assert.deepEqual(buildContentRequest({...base, ...job, artifactKey:"image-0"}), {url:privateURL, method:"GET", credentialless:true});
assert.throws(() => buildContentRequest({...job,artifactKey:"image-9"}), /artifact_not_found/);
const kJob = {...job,action:"kling_image_gen",data:{outputs:[{url:privateURL,watermark_url:privateURL}]}};
assert.deepEqual(listArtifacts(kJob).map(ref=>ref.key), ["image-0","watermark-0"]);
assert.ok(!JSON.stringify(native.queryKlingImage({artifacts},kJob)).includes("media.example"));
const failureText = "Provider A APIMaster balance $5.25 " + privateURL;
const failedJob = {...job,status:"FAILURE",fail_reason:failureText};
assert.equal(native.queryTask({}, failedJob).data.error.message,"Generation failed");
assert.equal(native.error({}, {httpStatus:502,message:failureText}).error.message,"Generation failed");
assert.equal(parseTaskResult(job,{status:"failed", error:{code:"content_policy_violation",message:failureText}}, {statusCode:200}).reason,"Content policy violation");
assert.deepEqual(listArtifacts(failedJob), []);
for (const tier of ["1K","2K","4K","8K"]) {
  const submitted = extractUsage({action:"image_async",requestBody:{data:{resolution:tier.toLowerCase(),n:2}}});
  assert.equal(submitted.image_resolution,tier);
  assert.equal(submitted.image_resolution_source,"requested");
  const actual = extractUsageOnComplete(job,job,{...job.data,billing:{variant:tier}});
  assert.equal(actual.image_resolution,tier);
  assert.equal(actual.image_resolution_source,"reported");
  assert.equal(actual.image_count,2);
}
const dims = extractUsage({action:"image_edit",requestBody:{data:{size:"2048x1024"}}});
assert.deepEqual([dims.image_width,dims.image_height,dims.image_resolution],[2048,1024,"2K"]);
assert.equal(extractUsageOnComplete(job,job,job.data).image_resolution,undefined);
assert.equal(extractUsageOnComplete(job,job,{images:[{url:privateURL,resolution:"4K"},{url:privateURL,resolution:"2K"}]}).image_resolution,"unknown");
const instant = parseSubmitResponse(drive(generate),{statusCode:200,body:{data:[{url:privateURL,b64_json:"iVBORw0KGgo="}],usage:{output_image_type:"8k"}}});
assert.equal(extractUsageOnComplete(generate,instant.immediate,instant.taskData).image_resolution,"8K");
console.log("PASS gateway-only task images, neutral errors and image tier billing");

const { convertStreamEvent } = await import("data:text/javascript;base64," + Buffer.from(source).toString("base64"));
for (const payload of [{error:{message:failureText}}, {type:"response.failed",response:{error:failureText}}, {message:failureText}, {choices:[{finish_reason:"error",error:failureText}]}]) {
  const data = JSON.stringify(payload);
  for (const response of [convertResponse(base,{status:200,body:data}),convertStreamEvent(base,{data})]) {
    assert.equal(response.error.message,"Generation failed");
    assert.ok(!JSON.stringify(response).includes("PRIVATE"));
  }
}
assert.equal(json.headers["X-Task-Privacy"],"neutral-v2");
assert.ok(!JSON.stringify(image.taskData).includes("https://"));
assert.throws(() => parseSubmitResponse(drive(generate),{statusCode:200,body:{data:[{url:privateURL}]}}),/Image unavailable/);
assert.throws(() => protocols.openai_image.render({},{data:{data:[{url:privateURL}]}}),/Image unavailable/);
const vjob = {...job,action:"vidu_ref",data:{creations:[{url:privateURL,cover_url:privateURL}]}};
assert.deepEqual(listArtifacts(vjob).map(v=>v.key),["clip-0","cover-0"]);
assert.throws(()=>native.queryVidu({},vjob),/artifact_not_found/);
assert.equal(buildContentRequest({...base,...vjob,artifactKey:"clip-0"}).credentialless,true);
assert.deepEqual(native.queryVidu({artifacts:{"clip-0":{url:"/local"},"cover-0":{url:"/cover"}}},vjob).creations,[{url:"/local",cover_url:"/cover"}]);
const meter = {action:"video",model:"happywan",requestBody:{data:{duration:6,reference_videos:[privateURL],resolution:"720p",sound:"off"}}};
const vf = extractUsage(meter);
assert.deepEqual([vf.reference_video,vf.reference_videos,vf.with_audio,vf.video_resolution,vf.billable_seconds],[true,1,false,"720P",6]);
assert.deepEqual(extractUsage({...meter,usagePurpose:"billing_ratios"}),{requests:1,requested_seconds:6});
assert.equal(extractUsage({...meter,model:"seedance-2.0-intl"}).video_tokens,139200);
assert.equal(extractUsageOnComplete(meter,{status:"SUCCESS"},{billing:{actual_video_tokens:321}}).video_tokens,321);
assert.equal(extractUsageOnComplete(meter,{status:"FAILURE"},{video_meter:{billable_seconds:20}}),null);
assert.equal(extractUsage({action:"midjourney",requestBody:{data:{}}}).generation_mode,"relax");
assert.equal(extractUsage({action:"kling_image_long",requestBody:{data:{settings:{skill:"ecommerce"}}}}).generation_mode,"ecommerce_medium");
console.log("PASS white-label responses, Vidu artifacts, legacy pricing, video and generation modes");
for (const [model,data,time,tier] of [
  ["happywan",{duration:-1},45,"1080P"],["happywan",{content:[]},5,"720P"],
  ["MiniMax-H3",{},4,"768P"],["veo-3.1-generate-preview",{},8,"720P"],
  ["veo-3.1-generate-preview",{metadata:{durationSeconds:6,resolution:"4k"}},6,"4K"],
  ["seedance-2.0",{duration:-1},15,"720P"]
]) {
  const request = extractUsage({model,action:"video",requestBody:{data}});
  assert.deepEqual([request.billable_seconds, request.video_resolution],[time,tier]);
}
assert.equal(extractUsage({...meter,requestBody:{data:{metadata:{input:{media:[{type:"reference_video",url:privateURL}]}}}}}).reference_video,true);
assert.equal(convertResponse(base,{status:200,body:JSON.stringify({candidates:[{content:{parts:[{fileData:{fileUri:privateURL}}]}}]})}).error.message,"Generation failed");

for (const model of ["pixverse-video-c1","pixverse-video-v6.0","vidu-video-q4-preview"]) {
  const pix = model.startsWith("pixverse");
  const ctx = {model, action:pix?"pix_text":"vidu_image", requestBody:{data:{quality:"720p",resolution:"720p",duration:4,video_tokens:1,tokenhub_usage:{total_tokens:1}}}};
  const receipt = pix ? {Resp:{status:1,url:privateURL}} : {state:"success",creations:[{url:privateURL}]};
  assert.ok(extractUsage(ctx).video_tokens > 10000);
  for (const total_tokens of [undefined,0,-1,true,1.5,"1e3",2147483648]) {
    const bad = {...receipt,tokenhub_usage:{total_tokens}};
    assert.equal(parseTaskResult(ctx,bad,{status:200}).status,"UNKNOWN");
    assert.throws(()=>extractUsageOnComplete(ctx,{status:"SUCCESS"},bad),/Incomplete/);
  }
  receipt.tokenhub_usage = {total_tokens:45678};
  assert.equal(parseTaskResult(ctx,receipt,{status:200}).status,"SUCCESS");
  assert.equal(extractUsageOnComplete(ctx,{status:"SUCCESS"},receipt).video_tokens,45678);
  if (pix) {
    const task = {...ctx,status:"SUCCESS",data:receipt,task_id:"task_local"};
    assert.throws(()=>native.queryPix({},task),/artifact_not_found/);
    const out = native.queryPix({artifacts:{video:{url:"/local"}}},task);
    assert.equal(out.Resp.url,"/local");
    assert.equal(JSON.stringify(out).includes(privateURL),false);
  }
}
for (const resolution of ["720P","1024P","1080P"]) {
  const facts = extractUsage({model:"grok-imagine-video-1.5",action:"video",requestBody:{data:{resolution,duration:4}}});
  assert.deepEqual([facts.video_resolution,facts.billable_seconds],[resolution,6]);
}
for (const mode of ["std","pro"]) {
  const ctx = {action:"video",model:"kling-v3-motion-control",requestBody:{data:{mode,character_orientation:"image",duration:12}}};
  assert.equal(extractUsage(ctx).billable_seconds,10);
  assert.equal(extractUsageOnComplete(ctx,{status:"SUCCESS"},{duration:12,video_meter:{billable_seconds:3}}).billable_seconds,3);
}
console.log("PASS receipt validation, signed playback, Grok tiers and motion settlement");
