---
translations:
  zh-CN: README.zh-CN.md
---
# APIMaster for New API

Add APIMaster as an OpenAI-compatible chat provider in your own New API gateway.

## Channel setup

1. Sign in as Root to New API v1.0.0-rc.52 or a compatible later version. In **Task Plugins → Upload Plugin**, import the [v1.0.1 source](https://raw.githubusercontent.com/apimasterai/new-api-plugin-apimaster/v1.0.1/plugin.js), then enable it.
2. Open **Channels**, add a channel, and select **APIMaster** under **Plugin**.
3. Enter an [APIMaster API key](https://apimaster.ai/console/keys) in the channel credential field and choose a group. Keep the default API address.
4. Save the channel, fetch the models available to that key, and enable the models you want. Set their prices in your New API instance if you bill your own users.

The prefilled models are GPT-6.2 Astra (`gpt-6.2-astra`) and GPT-6.2 Sol (`gpt-6.2-sol`). Availability depends on your key and can change. Fetch the model list again if you change key restrictions or need a different model.

## Endpoints and usage

| Method and path | Behavior |
| --- | --- |
| `GET /v1/models` | Lets the channel administrator discover the APIMaster models available to the configured key. Clients see the models enabled for their own New API key. |
| `POST /v1/chat/completions` | Runs OpenAI-compatible chat with JSON or streaming responses. |

New API uses the returned prompt and completion token counts for its local billing. Check model and cache rates in your gateway if you charge downstream users. APIMaster bills upstream usage to the account that owns the APIMaster key.

Send requests to your own New API instance with its client key. Keep your APIMaster key in the channel configuration.

```bash
curl --fail-with-body 'https://your-new-api.example/v1/chat/completions' \
  -H "Authorization: Bearer ${NEW_API_CLIENT_KEY}" \
  -H 'Content-Type: application/json' \
  -d '{"model":"gpt-6.2-sol","messages":[{"role":"user","content":"Reply with OK."}],"reasoning_effort":"none","max_completion_tokens":64}'
```

## Security

The plugin declares two fixed HTTPS routes at `apimaster.ai`. New API handles authentication, transport, and credential storage. The plugin defines no runtime hooks and sends no telemetry. Prefer a dedicated API key with a spending limit and only the models you need. Use IP restrictions if your New API deployment has stable egress.
