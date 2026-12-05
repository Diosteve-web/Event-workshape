{
  "providers": [
    {
      "name": "groq",
      "type": "openai-compatible",
      "baseUrl": "https://api.groq.com/openai/v1",
      "apiKey": "env/GROQ_API_KEY",
      "rpm": 30, "rpd": 1000, "rpdPer": "model", "concurrency": 8,
      "modelOptions": {
        "openai/gpt-oss-20b": { "reasoning_effort": "low" },
        "openai/gpt-oss-120b": { "reasoning_effort": "low" }
      },
      "models": ["openai/gpt-oss-20b", "qwen/qwen3.8-27b", "openai/gpt-oss-120b"]
    },
    {
      "name": "gemini",
      "type": "openai-compatible",
      "baseUrl": "https://generativelanguage.googleapis.com/v1beta/openai/",
      "apiKey": "env/GEMINI_API_KEY",
      "rpm": 10, "concurrency": 4,
      "models": ["gemini-2.5-flash-lite", "gemini-2.5-flash"]
    },
    {
      "name": "openai",
      "type": "openai-compatible",
      "baseUrl": "https://api.openai.com/v1",
      "apiKey": "env/OPENAI_API_KEY",
      "rpm": 60, "concurrency": 10,
      "models": ["gpt-4o-mini"]
    },
    {
      "name": "deepseek",
      "type": "openai-compatible",
      "baseUrl": "https://api.deepseek.com",
      "apiKey": "env/DEEPSEEK_API_KEY",
      "rpm": 60, "concurrency": 10,
      "models": ["deepseek-chat"]
    },
    {
      "name": "cohere",
      "type": "openai-compatible",
      "baseUrl": "https://api.cohere.ai/compatibility/v1",
      "apiKey": "env/COHERE_API_KEY",
      "rpm": 20, "concurrency": 4,
      "models": ["command-r7b-12-2024"]
    },
    {
      "name": "openrouter",
      "type": "openai-compatible",
      "baseUrl": "https://openrouter.ai/api/v1",
      "apiKey": "env/OPENROUTER_API_KEY",
      "rpm": 20, "rpd": 50, "concurrency": 3,
      "models": ["google/gemma-4-31b-it:free", "google/gemma-4-26b-a4b-it:free"]
    },
    {
      "name": "gonka",
      "type": "openai-compatible",
      "baseUrl": "https://proxy.gonkabroker.com/v1",
      "apiKey": "env/GONKA_API_KEY",
      "rpm": 10, "concurrency": 3,
      "models": ["deepseek-ai/DeepSeek-V4-Flash-0731", "zai-org/GLM-5.3-Flash"]
    },
    {
      "name": "aionlabs",
      "type": "openai-compatible",
      "baseUrl": "https://api.aionlabs.ai/v1",
      "apiKey": "env/AION_LABS_API_KEY",
      "rpm": 15, "concurrency": 3,
      "models": ["aion-labs/aion-rp-llama-3.1-8b"]
    }
  ],
  "tiers": {
    "fast": [
      "groq/openai/gpt-oss-20b",
      "gemini/gemini-2.5-flash-lite",
      "cohere/command-r7b-12-2024",
      "groq/qwen/qwen3.8-27b",
      "openai/gpt-4o-mini",
      "openrouter/google/gemma-4-26b-a4b-it:free",
      "aionlabs/aion-labs/aion-rp-llama-3.1-8b"
    ],
    "smart": [
      "groq/openai/gpt-oss-120b",
      "gemini/gemini-2.5-flash",
      "groq/qwen/qwen3.8-27b",
      "openai/gpt-4o-mini",
      "deepseek/deepseek-chat",
      "openrouter/google/gemma-4-31b-it:free",
      "gonka/deepseek-ai/DeepSeek-V4-Flash-0731"
    ]
  }
}