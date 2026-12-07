"use client";

import { useState } from "react";
import { Bot, Send, Sparkles, UserRound } from "lucide-react";
import { api } from "@/lib/api";
import { useAsync } from "@/lib/hooks";
import { useAuth } from "@/context/AuthContext";
import { Alert } from "@/components/ui/States";

export default function CampusAssistant() {
  const { role } = useAuth();
  const digest = useAsync(() => api.get("/ai/digest"), []);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const quickQuestions = role === "admin"
    ? ["What events are coming up?", "Which events need review?", "How many organizers are registered?"]
    : ["What events are coming up?", "Which of my events need review?", "Summarize my upcoming events."];

  async function ask(value = question) {
    const query = value.trim();
    if (!query || loading) return;

    setQuestion("");
    setError("");
    setMessages((items) => [...items, { role: "user", text: query }]);
    setLoading(true);
    try {
      const response = await api.post("/ai/rag", { query });
      setMessages((items) => [...items, { role: "assistant", text: response.data.answer }]);
    } catch (requestError) {
      setError(requestError.message || "The assistant could not answer right now.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="glass-panel flex min-h-[440px] flex-col overflow-hidden">
      <div className="flex items-center gap-3 border-b border-violet-100/80 px-5 py-4">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-primary">
          <Sparkles className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <h2 className="font-extrabold text-[#110d24]">CampusOAU AI</h2>
          <p className="text-xs text-slate-500">Answers grounded in your live dashboard</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-3 overflow-y-auto p-4" aria-live="polite">
        {messages.length === 0 ? (
          <div className="my-auto">
            <div className="mb-4 flex items-start gap-3 rounded-2xl bg-violet-50/80 p-4 text-sm leading-6 text-violet-950">
              <Bot className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
              <div>
                <p className="mb-1 font-bold">Your dashboard digest</p>
                {digest.loading && !digest.data ? (
                  <p className="text-violet-800">Preparing an update from your live dashboard…</p>
                ) : digest.error ? (
                  <p role="alert" className="text-red-700">{digest.error.message}</p>
                ) : (
                  <p>{digest.data?.data?.digest}</p>
                )}
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {quickQuestions.map((item) => (
                <button key={item} type="button" onClick={() => ask(item)} disabled={loading}
                  className="rounded-full border border-violet-200 bg-white/80 px-3 py-1.5 text-left text-xs font-semibold text-violet-800 transition hover:bg-violet-100 disabled:opacity-50">
                  {item}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <div key={`${message.role}-${index}`} className={`flex gap-2.5 ${message.role === "user" ? "justify-end" : ""}`}>
              {message.role === "assistant" && <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-100 text-primary"><Bot className="h-4 w-4" aria-hidden="true" /></span>}
              <p className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-sm leading-6 ${message.role === "user" ? "bg-primary text-white" : "bg-violet-50 text-slate-800"}`}>
                {message.text}
              </p>
              {message.role === "user" && <span className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600"><UserRound className="h-4 w-4" aria-hidden="true" /></span>}
            </div>
          ))
        )}
        {loading && <p className="ml-10 text-xs font-medium text-slate-500">Checking live dashboard data…</p>}
      </div>

      <div className="border-t border-violet-100/80 p-4">
        {error && <div className="mb-3"><Alert tone="error">{error}</Alert></div>}
        <form onSubmit={(event) => { event.preventDefault(); ask(); }} className="flex items-center gap-2">
          <label htmlFor="campus-ai-question" className="sr-only">Ask CampusOAU AI</label>
          <input id="campus-ai-question" value={question} onChange={(event) => setQuestion(event.target.value)}
            placeholder={role === "admin" ? "Ask about the whole dashboard…" : "Ask about your events…"}
            maxLength={500} className="min-w-0 flex-1 rounded-xl border border-violet-200 bg-white/80 px-3.5 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-4 focus:ring-violet-100" />
          <button type="submit" disabled={loading || !question.trim()} aria-label="Send question"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary text-white transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-50">
            <Send className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
        <p className="mt-2 text-[11px] text-slate-400">AI responses can be imperfect. Verify important details.</p>
      </div>
    </section>
  );
}
