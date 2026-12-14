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

## 计费和安全

文本由 New API 按协议用量计费。媒体按模型配置本地价格或用量表达式。`requests` 记录工作项数，`image_count` 记录请求或实际图片数，`requested_seconds` 记录显式的正数请求时长，`billable_seconds` 取自 APIMaster 的结算结果。素材审核记录零工作项。上游费用由 APIMaster 渠道凭据对应的账户结算。

插件使用固定的 APIMaster HTTPS 地址和业务路径。媒体请求的回调和凭据由网关管理。支持 APIMaster 网关幂等的提交使用按 New API 任务隔离的幂等键。MiniMax-H3、标准 Wan、Grok Imagine Video、Veo 等不支持该通用视频幂等请求头的模型不会发送此头。请求被接受后继续轮询原任务 ID；提交结果不确定时不要自动重建任务，重新提交可能创建另一笔付费任务。渠道凭据建议使用受限的专用 APIMaster Key。保护带签名的素材和下载链接。
