# APIMaster for New API

在自己的 New API 网关中添加 APIMaster，接入 OpenAI 兼容聊天。

## 渠道配置

1. 使用 Root 账号登录 New API v1.0.0-rc.52 或兼容的更新版本。在**任务插件 → 上传插件**中导入 [v1.0.1 源码](https://raw.githubusercontent.com/apimasterai/new-api-plugin-apimaster/v1.0.1/plugin.js)并启用。
2. 打开**渠道**，新增渠道并在**插件**分类中选择 **APIMaster**。
3. 在渠道凭据中填入 [APIMaster API Key](https://apimaster.ai/console/keys)，选择调用分组，保留默认 API 地址。
4. 保存后获取该 Key 可用的模型，按需启用。如果要在自己的 New API 实例中向用户计费，请设置对应的模型价格。

预填模型为 GPT-6.2 Astra（`gpt-6.2-astra`）和 GPT-6.2 Sol（`gpt-6.2-sol`）。模型可用性取决于 Key 的权限和当前目录，需要时可重新获取模型列表。

## 接口与计费

| 方法与路径 | 功能 |
| --- | --- |
| `GET /v1/models` | 渠道管理员可以查询该 APIMaster Key 可用的模型。调用方看到的是自己的 New API Key 已启用的模型。 |
| `POST /v1/chat/completions` | OpenAI 兼容聊天，支持 JSON 和流式响应。 |

New API 根据返回的输入和输出 token 用量执行本地计费。若向下游用户计费，请在自己的网关里核对模型与缓存费率。APIMaster 按渠道所用 Key 向其所属账户计费。

客户端调用自己的 New API 实例时，使用该实例签发的 Key。APIMaster Key 保存在渠道配置中。

```bash
curl --fail-with-body 'https://your-new-api.example/v1/chat/completions' \
  -H "Authorization: Bearer ${NEW_API_CLIENT_KEY}" \
  -H 'Content-Type: application/json' \
  -d '{"model":"gpt-6.2-sol","messages":[{"role":"user","content":"Reply with OK."}],"reasoning_effort":"none","max_completion_tokens":64}'
```

## 安全

插件声明了两个固定指向 `apimaster.ai` 的 HTTPS 路由。认证、传输和凭据存储由 New API 负责。插件没有请求处理钩子，也不发送遥测。建议为该渠道使用独立 Key，限制额度和模型。如果 New API 的出口 IP 固定，也可以为 Key 设置 IP 限制。
