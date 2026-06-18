import React, { useState, useRef, useEffect } from "react";
import { MessageSquare, Send, Bot, Sparkles } from "lucide-react";
import { AdventureState, ChatMessage } from "../types";

interface CompanionChatProps {
  gameState: AdventureState;
}

export default function CompanionChat({ gameState }: CompanionChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Determine dynamic companion profile name and greeting
  const getCompanionProfile = () => {
    const settingLower = (gameState?.setting || "").toLowerCase();
    if (settingLower.includes("mushroom") || settingLower.includes("mario")) {
      return {
        name: "Toadstool Guide",
        title: "Mushroom Caretaker",
        avatar: "🍄",
        greeting: "Thank goodness you are here! Our golden coins are scattered across World 1-1, and Bowser's minions are hiding under obstacles. Ask me any tips to bypass blocks, find fire-flower upgrades, or defeat boss monsters!",
      };
    } else if (settingLower.includes("grid") || settingLower.includes("neon") || settingLower.includes("vapor")) {
      return {
        name: "Chiptune Bot",
        title: "8-Bit sound module",
        avatar: "👾",
        greeting: "PING! Retro synth diagnostics: [OK]. Frequency modulation: [CHIP-TUNE]. Grounding arcade matrix loaded. Send any query for cheat-code bypasses or structural map coordinates!",
      }
    } else if (settingLower.includes("fantasy")) {
      return {
        name: "Eldrin the Wise",
        title: "Wizard Companion",
        avatar: "🧙‍♂️",
        greeting: "Greetings, traveler! I've prepared my spellbook. Tell me, what magical mysteries shall we solve today, or do you need a bit of wizarding advice?",
      };
    } else if (settingLower.includes("sci-fi") || settingLower.includes("space") || settingLower.includes("cyber")) {
      return {
        name: "V.E.C.T.O.R.",
        title: "Tactical Navigation AI",
        avatar: "🤖",
        greeting: "V.E.C.T.O.R. online. Host-interface established. Telemetry shows active environment parameters. State your query, operator.",
      };
    } else if (settingLower.includes("noir") || settingLower.includes("mystery") || settingLower.includes("detective")) {
      return {
        name: "Clara Vance",
        title: "Partner Detective",
        avatar: "🕵️‍♀️",
        greeting: "The streets are full of shadows, kid. What's on your mind? Got a lead, or just trying to stay out of trouble?",
      };
    } else if (settingLower.includes("horror") || settingLower.includes("dark")) {
      return {
        name: "The Shadow Whispers",
        title: "spectral specter",
        avatar: "👻",
        greeting: "We walk together... inside the deep darkness. Ask me of the cold, or ask me of your fate. I will whisper what I see.",
      };
    }
    return {
      name: "Oracle Guide",
      title: "Universal Companion",
      avatar: "🪐",
      greeting: "Hello, brave adventurer! I am the Oracle, guiding your path through the infinite. What coordinates of lore can I reveal for you?",
    };
  };

  const companion = getCompanionProfile();

  // Clear messages and add initial greeting when setting or companion name changes
  useEffect(() => {
    setMessages([
      {
        id: "greeting",
        role: "assistant",
        text: companion.greeting,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      },
    ]);
  }, [companion.name]);

  // Scroll to bottom of threads
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;

    const userMsg: ChatMessage = {
      id: `m-user-${Date.now()}`,
      role: "user",
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setIsSending(true);

    try {
      // Structure the full chat history (excluding the ID) for the multi-turn backend API
      const historyPayload = [...messages, userMsg].map((m) => ({
        role: m.role,
        text: m.text,
      }));

      const res = await fetch("/api/adventure/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: historyPayload,
          gameState,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to communicate with companion");
      }

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `m-ast-${Date.now()}`,
        role: "assistant",
        text: data.text || "I apologize, my coordinates were lost in transit. Say again?",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        {
          id: `m-err-${Date.now()}`,
          role: "assistant",
          text: `[System Error: Companion connection disrupted: ${err.message}]`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div id="companion-chat-card" className="bg-slate-900/60 border border-slate-800 rounded-2xl flex flex-col h-[380px] overflow-hidden shadow-lg shadow-cyan-500/1 font-sans">
      {/* COMPANION HEADER */}
      <div className="bg-slate-950/80 px-4 py-3 border-b border-slate-800 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="text-xl">{companion.avatar}</div>
          <div>
            <h4 className="text-sm font-bold text-slate-100 leading-tight">
              {companion.name}
            </h4>
            <span className="text-[10px] text-cyan-400 font-semibold tracking-wider uppercase block mt-0.5">
              {companion.title}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-cyan-950/30 border border-cyan-800/40 px-2 py-0.5 rounded-full">
          <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse" />
          <span className="text-[9px] text-cyan-300 font-mono font-bold uppercase">Online</span>
        </div>
      </div>

      {/* MESSAGES THREAD */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-950/20 scrollbar-thin scrollbar-thumb-slate-800">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${isUser ? "flex-row-reverse" : ""}`}
            >
              {/* Message bubble */}
              <div
                className={`max-w-[85%] rounded-2xl p-3 text-xs leading-relaxed shadow-sm ${
                  isUser
                    ? "bg-gradient-to-br from-cyan-600 to-teal-700 text-slate-100 rounded-tr-none"
                    : msg.text.startsWith("[System")
                    ? "bg-red-950/30 border border-red-900/40 text-red-300 font-mono rounded-tl-none"
                    : "bg-slate-850 border border-slate-800/60 text-slate-200 rounded-tl-none"
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <span className={`block text-[8px] mt-1 text-right text-slate-400/80 font-mono`}>
                  {msg.timestamp}
                </span>
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-start gap-2.5">
            <div className="bg-slate-850 border border-slate-800/60 rounded-2xl rounded-tl-none p-3 max-w-[80%]">
              <div className="flex items-center gap-1.5 py-1">
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* TYPING INPUT */}
      <form onSubmit={handleSendMessage} className="p-2 border-t border-slate-800 bg-slate-950/60 shrink-0 flex gap-1.5">
        <input
          id="companion-chat-input"
          type="text"
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          disabled={isSending}
          placeholder={`Chat with ${companion.name}...`}
          className="flex-1 bg-slate-950 border border-slate-800 text-xs text-slate-100 rounded-xl px-3 py-2 focus:outline-none focus:ring-1 focus:ring-cyan-500 transition font-sans"
        />
        <button
          id="companion-chat-send-btn"
          type="submit"
          disabled={!inputText.trim() || isSending}
          className="bg-cyan-600 hover:bg-cyan-500 text-slate-100 p-2 rounded-xl transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
