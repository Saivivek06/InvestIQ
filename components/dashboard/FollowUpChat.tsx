"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AnalysisResult, ChatMessage } from "@/types";
import { Send, Sparkles, MessageCircle } from "lucide-react";

const QUICK_QUESTIONS = [
  "Why should I invest?",
  "What are the biggest risks?",
  "Is the valuation fair?",
  "What's the 5-year outlook?",
];

export function FollowUpChat({ result }: { result: AnalysisResult }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [eli5Mode, setEli5Mode] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  async function send(question?: string, isEli5 = false) {
    const q = question || input.trim();
    if (!q && !isEli5) return;

    const userMsg: ChatMessage = { role: "user", content: isEli5 ? "Explain like I'm 10" : q, timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: q,
          analysisResult: result,
          chatHistory: messages.map(m => ({ role: m.role, content: m.content })),
          eli5: isEli5,
        }),
      });
      const data = await res.json();
      const aiMsg: ChatMessage = { role: "assistant", content: data.answer || data.error, timestamp: Date.now() };
      setMessages(prev => [...prev, aiMsg]);
    } catch {
      setMessages(prev => [...prev, { role: "assistant", content: "Sorry, something went wrong.", timestamp: Date.now() }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="glass rounded-2xl border border-white/5 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <MessageCircle className="w-5 h-5 text-violet-400" />
          <h2 className="text-lg font-bold">Ask the Committee</h2>
        </div>
        <button
          onClick={() => send("", true)}
          disabled={loading}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-600/20 to-rose-600/20 border border-pink-500/30 text-pink-400 text-xs font-semibold hover:from-pink-600/30 hover:to-rose-600/30 transition-all disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5" />
          Explain Like I'm 10
        </button>
      </div>

      {/* Messages */}
      <div className="px-6 py-4 space-y-4 min-h-[200px] max-h-[400px] overflow-y-auto">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center py-8 text-center">
            <p className="text-white/30 text-sm mb-4">Ask any question about {result.companyName}</p>
            <div className="flex flex-wrap gap-2 justify-center">
              {QUICK_QUESTIONS.map(q => (
                <button key={q} onClick={() => send(q)}
                  className="px-3 py-1.5 rounded-lg glass border border-white/10 text-xs text-white/50 hover:text-white hover:border-violet-500/40 transition-all">
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}

        <AnimatePresence>
          {messages.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] rounded-xl px-4 py-3 text-sm ${
                msg.role === "user"
                  ? "bg-violet-600/30 border border-violet-500/30 text-white"
                  : "glass border border-white/10 text-white/70"
              }`}>
                {msg.role === "assistant" && (
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <span className="text-xs">⚖️</span>
                    <span className="text-xs text-white/40 font-semibold">Committee AI</span>
                  </div>
                )}
                <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="glass border border-white/10 rounded-xl px-4 py-3">
              <div className="flex gap-1.5">
                {[0, 1, 2].map(i => (
                  <motion.div key={i} animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                    className="w-2 h-2 rounded-full bg-violet-400" />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-6 py-4 border-t border-white/5">
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && send()}
            placeholder="Ask a question about this investment..."
            disabled={loading}
            className="flex-1 bg-white/5 rounded-xl px-4 py-3 text-sm outline-none border border-white/10 focus:border-violet-500/40 text-white placeholder-white/30 transition-colors disabled:opacity-50"
          />
          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
            onClick={() => send()} disabled={loading || !input.trim()}
            className="p-3 rounded-xl bg-violet-600/30 border border-violet-500/30 text-violet-400 hover:bg-violet-600/50 disabled:opacity-50 transition-colors">
            <Send className="w-4 h-4" />
          </motion.button>
        </div>
      </div>
    </div>
  );
}
