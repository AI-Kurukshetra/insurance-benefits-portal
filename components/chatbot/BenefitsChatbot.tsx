"use client";

import { MessageCircle, X } from "lucide-react";
import { useState } from "react";

const starterPrompts = [
  "What does my dental plan cover?",
  "How do I submit a claim?",
  "Where is my ID card?",
];

export default function BenefitsChatbot() {
  const [open, setOpen] = useState(false);

  return (
    <div className="chatbot-widget fixed bottom-6 right-6 z-40">
      {open && (
        <div className="mb-3 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900">BeamCare Assistant</p>
              <p className="text-xs text-slate-500">Ask about benefits, claims, and coverage.</p>
            </div>
            <button onClick={() => setOpen(false)} className="text-slate-400">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 space-y-2">
            {starterPrompts.map((prompt) => (
              <button
                key={prompt}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-left text-xs text-slate-600"
              >
                {prompt}
              </button>
            ))}
          </div>
          <div className="mt-3">
            <input className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs" placeholder="Type a question" />
          </div>
        </div>
      )}
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-12 w-12 items-center justify-center rounded-full bg-sky-500 text-white shadow-lg"
        aria-label="Open chatbot"
      >
        <MessageCircle className="h-5 w-5" />
      </button>
    </div>
  );
}
