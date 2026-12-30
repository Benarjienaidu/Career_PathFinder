"use client";

import React, { useState } from "react";
import { Send, Sparkles, X } from "lucide-react";
import { useCP } from "./CPProvider";

interface Msg {
  role: "bot" | "user";
  text: string;
}

export function AIAssistantWidget() {
  const { roadmap } = useCP();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    {
      role: "bot",
      text: "Hi! I'm **Pathfinder AI** — ask me about choosing a career, AI/ML roadmaps, 2 hrs/day schedules, resume tips, or interview prep.",
    },
  ]);

  const sendText = async (q: string) => {
    const question = q.trim();
    if (question.length < 2 || busy) return;
    setMsgs((prev) => [...prev, { role: "user", text: question }]);
    setInput("");
    setBusy(true);
    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          career: roadmap?.career_title,
          hours: roadmap?.hours_per_day,
        }),
      });
      const data = await res.json();
      setMsgs((prev) => [...prev, { role: "bot", text: data.reply || "Try asking about resume tips, interviews, or daily plans!" }]);
    } catch {
      setMsgs((prev) => [...prev, { role: "bot", text: "Connection hiccup — please try again." }]);
    } finally {
      setBusy(false);
    }
  };

  const renderLines = (text: string) =>
    text.split("\n").map((line, i) => {
      const parts = line.split(/(\*\*.*?\*\*)/g);
      return (
        <p key={i} className={i > 0 ? "mt-1" : ""}>
          {parts.map((part, j) =>
            part.startsWith("**") && part.endsWith("**") ? (
              <strong key={j}>{part.slice(2, -2)}</strong>
            ) : (
              <React.Fragment key={j}>{part}</React.Fragment>
            )
          )}
        </p>
      );
    });

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 text-sm font-extrabold text-white shadow-xl shadow-indigo-300 transition hover:-translate-y-0.5"
      >
        <span className="h-2 w-2 rounded-full bg-emerald-300" />
        <Sparkles className="h-4 w-4" />
        Ask Pathfinder AI
      </button>

      {open ? (
        <div className="fixed bottom-20 right-5 z-50 flex h-[500px] w-[min(390px,calc(100vw-24px))] flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-gradient-to-r from-slate-900 to-indigo-900 px-4 py-3.5 text-white">
            <div>
              <p className="text-sm font-black">Pathfinder AI Assistant</p>
              <p className="text-[11px] text-indigo-200">
                {roadmap ? `Focused on ${roadmap.career_title}` : "Instant 24/7 career guide"}
              </p>
            </div>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg bg-white/15 p-1.5 hover:bg-white/25">
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="flex-1 space-y-2.5 overflow-y-auto bg-slate-50 p-3.5">
            {msgs.map((m, i) => (
              <div
                key={i}
                className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                  m.role === "user"
                    ? "ml-auto rounded-br-sm bg-gradient-to-r from-indigo-600 to-violet-600 text-white"
                    : "rounded-bl-sm border border-slate-200 bg-white text-slate-800"
                }`}
              >
                {renderLines(m.text)}
              </div>
            ))}
            {busy ? (
              <div className="w-fit rounded-2xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-500">
                Thinking...
              </div>
            ) : null}
          </div>

          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-white px-3 pt-2">
            {["Best beginner path?", "Plan 2 hrs/day", "Resume tips"].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendText(chip)}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-bold text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendText(input);
            }}
            className="flex gap-2 bg-white p-3"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about careers, AI/ML, prep..."
              className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-xs outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={busy}
              className="flex items-center justify-center rounded-xl bg-indigo-600 px-3 text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
