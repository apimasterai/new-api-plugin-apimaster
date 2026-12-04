export const meta = {
  apiVersion: 1,
  key: "apimasterai_apimaster",
  name: { en: "APIMaster", "zh-CN": "APIMaster" },
  description: {
    en: "OpenAI-compatible chat and model discovery via APIMaster",
    "zh-CN": "通过 APIMaster 接入 OpenAI 兼容聊天和模型列表"
  },
  version: "1.0.0",
  author: { name: "APIMaster", url: "https://github.com/apimasterai" },
  website: "https://apimaster.ai",
  baseUrl: "https://apimaster.ai",
  allowedHosts: ["apimaster.ai"],
  models: ["deepseek-v4-flash", "claude-sonnet-5-5", "gemini-3.1-pro-preview"],
  relay: [
    {
      incoming_path: "/v1/models",
      upstream_path: "https://apimaster.ai/v1/models"
    },
    {
      incoming_path: "/v1/chat/completions",
      upstream_path: "https://apimaster.ai/v1/chat/completions"
    }
  ]
};
