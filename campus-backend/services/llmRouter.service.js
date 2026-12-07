import { readFileSync } from "node:fs";
import OpenAI from "openai";

const config = JSON.parse(
  readFileSync(new URL("../config/ai-router.json", import.meta.url), "utf8")
);

export class AiUnavailableError extends Error {
  constructor(message, attempts = []) {
    super(message);
    this.name = "AiUnavailableError";
    this.statusCode = 503;
    this.attempts = attempts;
  }
}

const providers = new Map(config.providers.map((provider) => [provider.name, provider]));
const clients = new Map();
const providerActive = new Map();
const providerMinute = new Map();
const requestCounts = new Map();
const modelCooldowns = new Map();

const now = () => Date.now();
const utcDay = () => new Date().toISOString().slice(0, 10);

function resolveKey(reference) {
  if (!reference) return null;
  const name = reference.startsWith("env/") ? reference.slice(4) : reference;
  return process.env[name] || (name === "OPENAI_API_KEY" ? process.env.OPENAI_AI : null) || null;
}

function splitModelEntry(entry) {
  const separator = entry.indexOf("/");
  if (separator <= 0 || separator === entry.length - 1) return null;
  return { providerName: entry.slice(0, separator), model: entry.slice(separator + 1) };
}

function requestCounterKey(provider, entry) {
  return provider.rpdPer === "model" ? entry : provider.name;
}

function eligibilityError(provider, entry) {
  if (!resolveKey(provider.apiKey)) return "provider key is not configured";
  if ((modelCooldowns.get(entry) || 0) > now()) return "model is cooling down";
  if (provider.concurrency && (providerActive.get(provider.name) || 0) >= provider.concurrency) {
    return "provider concurrency limit reached";
  }

  const minuteRequests = (providerMinute.get(provider.name) || []).filter((time) => now() - time < 60_000);
  providerMinute.set(provider.name, minuteRequests);
  if (provider.rpm && minuteRequests.length >= provider.rpm) return "provider per-minute limit reached";

  if (provider.rpd) {
    const requestCount = requestCounts.get(requestCounterKey(provider, entry));
    if (requestCount?.day === utcDay() && requestCount.count >= provider.rpd) {
      return "provider daily request limit reached";
    }
  }
  return null;
}

function reserve(provider, entry) {
  providerActive.set(provider.name, (providerActive.get(provider.name) || 0) + 1);
  providerMinute.set(provider.name, [...(providerMinute.get(provider.name) || []), now()]);

  const key = requestCounterKey(provider, entry);
  const counter = requestCounts.get(key);
  requestCounts.set(
    key,
    !counter || counter.day !== utcDay()
      ? { day: utcDay(), count: 1 }
      : { day: counter.day, count: counter.count + 1 }
  );
}

function release(provider) {
  providerActive.set(provider.name, Math.max(0, (providerActive.get(provider.name) || 1) - 1));
}

function getClient(provider) {
  let client = clients.get(provider.name);
  if (!client) {
    client = new OpenAI({
      apiKey: resolveKey(provider.apiKey),
      baseURL: provider.baseUrl,
      maxRetries: 0,
    });
    clients.set(provider.name, client);
  }
  return client;
}

function getCooldownMs(error) {
  if (typeof error?.cooldownMs === "number") return error.cooldownMs;
  if (error?.name === "AbortError" || /timeout|timed out|abort/i.test(error?.message || "")) return 60_000;
  if (error?.status === 404) return 10 * 60_000;
  if (error?.status === 401 || error?.status === 403) return 30 * 60_000;
  if (error?.status === 429) {
    const retryAfter = error.headers?.["retry-after"] ?? error.headers?.get?.("retry-after");
    const seconds = Number(retryAfter);
    return Number.isFinite(seconds) && seconds > 0
      ? Math.min(Math.max(seconds * 1000, 30_000), 10 * 60_000)
      : 60_000;
  }
  if (!error?.status || error.status >= 500) return 60_000;
  return 0;
}

function parseJson(text) {
  if (!text) return null;
  const candidates = [text];
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced) candidates.push(fenced[1]);
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start >= 0 && end > start) candidates.push(text.slice(start, end + 1));

  for (const candidate of candidates) {
    try {
      return JSON.parse(candidate);
    } catch {
      // Try the next conservative JSON extraction.
    }
  }
  return null;
}

function cleanText(value) {
  return String(value || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

async function callModel(provider, model, options) {
  const { messages, json, temperature, maxTokens, timeoutMs } = options;
  const client = getClient(provider);
  const modelOptions = provider.modelOptions?.[model] || {};
  let requestMessages = json
    ? [{ role: "system", content: "Return one valid JSON object. Do not include markdown." }, ...messages]
    : messages;
  let useJsonResponseFormat = json;
  let response;
  let text = "";
  let parsed = null;
  let retriedInvalidJson = false;

  while (true) {
    const abortController = new AbortController();
    const timer = setTimeout(() => abortController.abort(), timeoutMs);
    try {
      response = await client.chat.completions.create(
        {
          model,
          messages: requestMessages,
          temperature,
          max_tokens: maxTokens,
          ...modelOptions,
          ...(useJsonResponseFormat ? { response_format: { type: "json_object" } } : {}),
        },
        { signal: abortController.signal }
      );
    } catch (error) {
      if (error?.status === 400 && useJsonResponseFormat) {
        useJsonResponseFormat = false;
        continue;
      }
      throw error;
    } finally {
      clearTimeout(timer);
    }

    text = cleanText(response.choices?.[0]?.message?.content);
    if (!text) {
      const error = new Error("model returned an empty response");
      error.cooldownMs = 30_000;
      throw error;
    }
    if (!json) return { text, json: null };

    parsed = parseJson(text);
    if (parsed !== null) return { text, json: parsed };
    if (retriedInvalidJson) break;
    retriedInvalidJson = true;
    requestMessages = [
      ...requestMessages,
      { role: "assistant", content: text },
      { role: "user", content: "Return only one valid JSON object. No markdown or explanation." },
    ];
  }

  const error = new Error("model did not return valid JSON");
  error.cooldownMs = 30_000;
  throw error;
}

export async function chat({
  tier = "fast",
  messages,
  json = false,
  temperature = 0.2,
  maxTokens = 800,
  timeoutMs = 20_000,
}) {
  const entries = config.tiers?.[tier];
  if (!Array.isArray(entries)) throw new Error(`Unknown AI tier: ${tier}`);
  if (!Array.isArray(messages) || messages.length === 0) throw new Error("AI messages are required.");

  const attempts = [];
  for (const entry of entries) {
    const parsedEntry = splitModelEntry(entry);
    if (!parsedEntry) {
      attempts.push({ entry, problem: "invalid provider/model entry" });
      continue;
    }
    const provider = providers.get(parsedEntry.providerName);
    if (!provider) {
      attempts.push({ entry, problem: "provider is not configured" });
      continue;
    }

    const blocked = eligibilityError(provider, entry);
    if (blocked) {
      attempts.push({ entry, problem: blocked });
      continue;
    }

    reserve(provider, entry);
    const started = now();
    try {
      const output = await callModel(provider, parsedEntry.model, {
        messages,
        json,
        temperature,
        maxTokens,
        timeoutMs,
      });
      const ms = now() - started;
      console.info(`CampusOAU AI used ${entry} (${ms} ms).`);
      return { ...output, provider: provider.name, model: parsedEntry.model, ms };
    } catch (error) {
      const cooldown = getCooldownMs(error);
      if (cooldown > 0) modelCooldowns.set(entry, now() + cooldown);
      attempts.push({ entry, problem: error?.status || error?.name || "provider error" });
      console.warn(`CampusOAU AI ${entry} failed; trying the next model.`);
    } finally {
      release(provider);
    }
  }

  throw new AiUnavailableError("CampusOAU AI is temporarily unavailable. Please try again shortly.", attempts);
}

export function getRouterStatus() {
  return {
    configuredProviderCount: [...providers.values()].filter((provider) => Boolean(resolveKey(provider.apiKey))).length,
    providers: [...providers.values()].map((provider) => ({
      name: provider.name,
      configured: Boolean(resolveKey(provider.apiKey)),
    })),
    tiers: Object.fromEntries(
      Object.entries(config.tiers || {}).map(([tier, entries]) => [
        tier,
        entries.map((entry) => {
          const parsed = splitModelEntry(entry);
          const provider = parsed ? providers.get(parsed.providerName) : null;
          const remaining = (modelCooldowns.get(entry) || 0) - now();
          return {
            entry,
            configured: Boolean(provider && resolveKey(provider.apiKey)),
            coolingDownSeconds: remaining > 0 ? Math.ceil(remaining / 1000) : 0,
          };
        }),
      ])
    ),
  };
}
