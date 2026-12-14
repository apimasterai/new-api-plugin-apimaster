---
locale: zh-CN
---
# 在 New API 中使用 APIMaster

配置一个 APIMaster 渠道即可接入文本、图片和视频。插件负责转换已验证的协议，请求受 APIMaster Key 的模型权限约束。

Nano Banana 3 支持从 Gemini 官方路径生成图片。Ark 和 Vidu 的部分操作支持官方路径。两站的线上结果、各模型的工具和流式支持、Responses 查询限制见[兼容性报告](COMPATIBILITY.md)。

## 安装和配置

使用 New API v1.0.0-rc.52 或兼容的更新版本。以 Root 登入社区插件市场，搜索 **80243969**，安装并启用 APIMaster。测试环境可在 **任务插件 → 上传插件** 导入本版本的 plugin.js。

新建一个 Task Plugin 渠道并选择 APIMaster，填写 [APIMaster API Key](https://apimaster.ai/console/keys) 和 New API 分组，APIMaster 的 Base URL 填 https://apimaster.ai 或 https://api.apimaster.ai。RomaAPI 渠道请填写 https://api.romaapi.com 并使用 RomaAPI 的 Key。保存后拉取模型列表并批量启用。客户端使用客户网关发放的 Key。厂商 SDK 的接口覆盖以 [英文接口表](README.md) 为准。

现有的 OpenAI 聊天接口继续可用。新版加入 Anthropic Messages、Gemini 文本、OpenAI 图片生成和编辑、异步图片和视频任务，以及 Gemini 图片、Ark Seedance、可灵、MiniMax-H3、xAI、Wan 和 Vidu 的部分原生接口。厂商 SDK 通过对应的网关前缀调用。具体可用参数由所选模型决定。

    curl --fail-with-body 'https://gateway.example/v1/images/generations' \
      -H 'Authorization: Bearer sk-...' -H 'Content-Type: application/json' \
      -d '{"model":"gpt-image-2","prompt":"白色背景上的蓝色纸风筝","size":"1024x1024","n":1}'

## 查询任务

使用自己的 New API 网关和下游密钥。异步图片提交后，从 `data[0].task_id` 取出任务 ID，替换下列路径中的 `TASK_ID`。

- 通用状态查询使用 `GET /v1/tasks/TASK_ID`。成功时顶层 `status` 为 `SUCCESS`。
- 获取图片结果使用 `GET /v1/images/tasks/TASK_ID`。当 `data.status` 为 `completed` 时，从 `data.result.images` 读取图片。
- OpenAI 视频使用 `GET /v1/videos/TASK_ID` 查询，使用 `GET /v1/videos/TASK_ID/content` 下载。

旧版 `/apimaster/...` 路径继续可用。依赖原图片结果格式的客户端可以直接切换到 `/v1/images/tasks/TASK_ID`。通用状态查询的响应格式不同。厂商 SDK 的路径见[英文接口表](README.md)。

## Seedance 素材审核与复用

提交 `POST /v1/seedance2/private-avatar/assets`，再查询 `GET /v1/seedance2/private-avatar/assets/TASK_ID`。审核通过后，复制返回的素材引用到视频请求。New API 会确认素材审核任务和视频请求属于同一个下游用户，并使用审核时的渠道。上游素材库浏览和本人验证仍由 APIMaster 账号管理。

## 图片隐私与分档计费

异步图片只返回 New API 网关签名链接。请将 `TaskPublicAddress` 或备用的 `ServerAddress` 配置为网关对外地址。缺少文件时不会回退到上游 URL。签名链接可直接下载，请妥善保管。

同步生成及编辑只返回 `b64_json`，即使请求格式为 `url`。上游只给链接时请求失败，需要链接请使用异步接口。Vidu 视频和封面也使用网关签名链接。服务端过滤任务提交的 HTTP 错误，插件处理轮询、文本和流式错误。请保留渠道默认域名和隐私请求头。旧别名可通过 [Nginx 配置](https://github.com/apimasterai/new-api-plugin-apimaster/blob/v2.0.0/gateway/README.md) 禁用，无需改动 New API。

图片任务新增 `image_resolution`，可取 `0.5K`、`1K`、`2K`、`4K`、`8K` 或 `unknown`。来源 `image_resolution_source` 分为请求值 `requested`、回执值 `reported` 和未知 `unknown`。优先采用明确规格，也可按长边恰好为 1024、2048、4096 或 8192 像素识别。已提供的宽高记入 `image_width`、`image_height`。结算时上游回执覆盖请求值，缺少回执字段时保留原值，不读取图片字节推算。混合规格且无统一档位时按未知处理。

原价格配置不变。按需为具体模型配置插件计费表达式。以下为每张图片的美元示例价，8K 和未知规格均按示例最高价处理，请按实际业务调整。

    tier("image", u("image_count") * (u("image_resolution") == "1K" ? 0.02 : u("image_resolution") == "2K" ? 0.04 : u("image_resolution") == "4K" ? 0.08 : 0.16))

## 计费和安全

文本和嵌入沿用原版网关的用量统计。媒体任务可按时长、分辨率、输入素材数量、音频、生成模式及视频 Token 计费。省略时长时按模型预估，Veo 为 8 秒，MiniMax-H3 为 4 秒，其他默认 5 秒。自动时长按 Seedance 2.0 的 15 秒、HappyWan 的 45 秒或其他模型的 30 秒预估。结算时采用回传数据，缺失字段沿用预估值。审核任务不计工作项。上游账户仍独立结算。

## 同步公开市场

1. 在渠道中拉取模型，按 Key 权限选择可用模型。
2. 在原版倍率同步中添加自定义上游 `https://api.apimaster.ai`，端点填 `/api/public/newapi-pricing`，预览差异后按需应用。该接口只提供 APIMaster 公开参考价。每档取在售渠道最高价，未知规格按最高档兜底。请核对分组倍率与实际选路，尤其是 RomaAPI 渠道。
3. 同一模型同时走普通转发和插件时，保留普通模型价。将 [插件专属表达式](https://api.apimaster.ai/api/public/newapi-pricing?scope=overrides) 中所需条目合并到 `billing_setting.plugin_billing_expr`。原版同步不会写入专属配置。默认同步排除 Gemini 媒体表达式，纯任务渠道可使用 `?scope=tasks`。不要覆盖已有自定义价格。

例如 HappyWan 用 `output_seconds` 和 `input_seconds` 分别计价。其他模型可用 `billable_seconds`、`video_resolution`、`reference_video`、`reference_images`、`with_audio`、`generation_mode` 和 `video_tokens`。仅在有可靠计量和对应价目时启用相应表达式。

插件使用固定的 APIMaster HTTPS 地址和业务路径。媒体请求的回调和凭据由网关管理。支持 APIMaster 网关幂等的提交使用按 New API 任务隔离的幂等键。MiniMax-H3、标准 Wan、Grok Imagine Video、Veo 等不支持该通用视频幂等请求头的模型不会发送此头。请求被接受后继续轮询原任务 ID；提交结果不确定时不要自动重建任务，重新提交可能创建另一笔付费任务。渠道凭据建议使用受限的专用 APIMaster Key。保护带签名的素材和下载链接。

## 价格覆盖范围

两个 Gemini 预览别名按去掉 `-preview` 后的模型名查价。Grok Imagine Video 1.5 和 Kling v3 动作控制当前只有单价，Vidu Q4 Preview 和 PixVerse V6.0、C1 只有倍率。它们能上报任务用量，需要分档收费时请在插件专属定价中设置已确认的费率。外部代理自行产生的错误需要在代理端处理。
