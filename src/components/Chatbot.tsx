"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Sparkles, Settings, Key, AlertCircle, RefreshCw, Square } from "lucide-react";
import { ChatMessage, getBotResponse, getLiveGeminiResponse, getPortfolioGeminiResponse } from "@/lib/chatbotEngine";

const PROMPT_CHIPS = [
  "Who are you?",
  "Tell me your name story",
  "Where did you study B.Tech?",
  "Tell me about your family",
  "Explain LWC events",
  "What is your role at Tech Mahindra?"
];

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [apiKey, setApiKey] = useState("");
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Load custom API key from LocalStorage if it exists
  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedKey = localStorage.getItem("prem_portfolio_gemini_key") || "";
      setApiKey(storedKey);
    }

    // Set welcome message
    setMessages([
      {
        sender: "prem",
        text: "Hello! I am Siva Premchand Reddy (Prem). Ask me anything about my experience, education, projects, or complex Salesforce topics! How can I help you today? 😊",
        timestamp: new Date()
      }
    ]);
  }, []);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;

    // Set up AbortController for stopping generation
    const controller = new AbortController();
    abortControllerRef.current = controller;

    // Add user message
    const userMsg: ChatMessage = {
      sender: "user",
      text,
      timestamp: new Date()
    };
    
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputValue("");
    setIsTyping(true);

    try {
      // Call dynamic local/production chatbot engine with complete history and signal
      const botText = await getPortfolioGeminiResponse(updatedMessages, controller.signal);

      const premMsg: ChatMessage = {
        sender: "prem",
        text: botText,
        timestamp: new Date()
      };

      setMessages((prev) => [...prev, premMsg]);
    } catch (error: any) {
      if (error.message === "aborted" || controller.signal?.aborted) {
        console.log("Chat generation stopped by user.");
      } else {
        console.error("Chat generation failed, falling back to local response:", error);
        const fallbackText = getBotResponse(text);
        const premMsg: ChatMessage = {
          sender: "prem",
          text: fallbackText,
          timestamp: new Date()
        };
        setMessages((prev) => [...prev, premMsg]);
      }
    } finally {
      setIsTyping(false);
      abortControllerRef.current = null;
    }
  };

  const handleStopGeneration = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setIsTyping(false);
      abortControllerRef.current = null;
    }
  };

  const handleSaveApiKey = (e: React.FormEvent) => {
    e.preventDefault();
    if (typeof window !== "undefined") {
      localStorage.setItem("prem_portfolio_gemini_key", apiKey.trim());
    }
    setShowSettings(false);
  };

  const handleClearApiKey = () => {
    setApiKey("");
    if (typeof window !== "undefined") {
      localStorage.removeItem("prem_portfolio_gemini_key");
    }
  };

  return (
    <div className="fixed bottom-24 right-4 sm:right-6 z-40">
      <AnimatePresence>
        {/* Chat Window Panel */}
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 50 }}
            transition={{ type: "spring", stiffness: 350, damping: 28 }}
            className="w-[calc(100vw-2rem)] sm:w-[380px] h-[380px] max-h-[calc(100dvh-16.5rem)] sm:h-[520px] sm:max-h-[calc(100dvh-12rem)] rounded-3xl glass-panel shadow-2xl border border-slate-200/40 dark:border-white/5 flex flex-col justify-between overflow-hidden mb-3 sm:mb-4"
          >
            {/* Header section */}
            <div className="p-3 sm:p-4 bg-gradient-to-r from-violet-600/80 to-cyan-500/80 backdrop-blur-md flex justify-between items-center text-white border-b border-white/10">
              <div className="flex items-center gap-3">
                <div className="relative w-10 h-10 rounded-full overflow-hidden border border-white/20 bg-slate-800 flex items-center justify-center">
                  <img
                    src="/assets/images/1000493349.jpg"
                    alt="Prem avatar"
                    className="w-full h-full object-cover"
                  />
                  {/* Pulse active green dot */}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-white animate-pulse" />
                </div>
                <div className="flex flex-col">
                  <span className="font-heading font-extrabold text-sm leading-tight flex items-center gap-1">
                    Prem&apos;s Digital Avatar
                    <Sparkles className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
                  </span>
                  <span className="text-[10px] text-white/80 font-medium">
                    Live Search Active
                  </span>
                </div>
              </div>
            </div>

            {/* Content area */}
            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4 relative bg-[#F8FAFC] dark:bg-[#0B0B14]">
              <AnimatePresence mode="wait">
                {showSettings ? (
                  /* Settings panel for API Key setting */
                  <motion.form
                    onSubmit={handleSaveApiKey}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="absolute inset-0 z-10 p-6 bg-white/95 dark:bg-[#0A0A0F]/95 backdrop-blur-md flex flex-col gap-4 justify-center"
                  >
                    <div className="flex items-center gap-2 text-violet-600 dark:text-violet-400 mb-2">
                      <Key className="w-5 h-5" />
                      <h4 className="font-heading font-extrabold text-sm uppercase tracking-wider">
                        Gemini AI Integration
                      </h4>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-sans">
                      Optionally paste your Gemini API Key to upgrade this chatbot from predefined Q&A to a live generative Salesforce developer expert! Key remains private in your local browser.
                    </p>
                    <div className="flex flex-col gap-1.5">
                      <input
                        type="password"
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="AIzaSy..."
                        className="w-full px-4 py-2.5 rounded-xl bg-slate-200/50 dark:bg-black/40 border border-slate-350 dark:border-white/5 text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-650 focus:outline-none focus:border-violet-500 text-xs"
                      />
                      {apiKey.trim() && (
                        <button
                          type="button"
                          onClick={handleClearApiKey}
                          className="text-[10px] text-rose-500 hover:underline self-end font-semibold cursor-pointer"
                        >
                          Delete saved key
                        </button>
                      )}
                    </div>
                    <div className="flex gap-3 mt-4">
                      <button
                        type="submit"
                        className="flex-1 py-2.5 rounded-xl font-heading text-xs font-bold bg-gradient-to-r from-violet-600 to-cyan-500 text-white hover:from-violet-700 hover:to-cyan-600 transition-all cursor-pointer shadow-md"
                      >
                        Save Settings
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowSettings(false)}
                        className="px-4 py-2.5 rounded-xl font-heading text-xs font-bold border border-slate-300 dark:border-white/10 text-slate-650 dark:text-slate-355 hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                      >
                        Cancel
                      </button>
                    </div>
                  </motion.form>
                ) : null}
              </AnimatePresence>

              {/* Message List */}
              {messages.map((msg, index) => {
                const isPrem = msg.sender === "prem";
                return (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className={`flex ${isPrem ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[82%] px-4 py-3 rounded-2xl text-xs md:text-sm leading-relaxed font-sans ${
                        isPrem
                          ? "bg-slate-200/60 dark:bg-white/5 border border-slate-300/20 dark:border-white/5 text-slate-800 dark:text-slate-100 rounded-tl-none shadow-sm"
                          : "bg-gradient-to-tr from-violet-600 to-cyan-500 text-white rounded-tr-none shadow-md"
                      } whitespace-pre-line`}
                    >
                      {msg.text}
                    </div>
                  </motion.div>
                );
              })}

              {/* Typing Shimmer Indicator */}
              {isTyping && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="px-4 py-3.5 rounded-2xl rounded-tl-none bg-slate-200/60 dark:bg-white/5 border border-slate-300/20 dark:border-white/5 flex gap-1.5 items-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-600 dark:bg-violet-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-600 dark:bg-violet-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-violet-600 dark:bg-violet-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Bar & Helper Chips */}
            <div className="p-3 border-t border-slate-200/20 dark:border-white/5 bg-slate-100 dark:bg-[#0B0B14] flex flex-col gap-2.5">
              {/* Question Chips list */}
              {messages.length < 5 && (
                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none scroll-smooth">
                  {PROMPT_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => handleSendMessage(chip)}
                      className="flex-shrink-0 px-3 py-1.5 rounded-lg border border-slate-305 dark:border-white/5 text-[10px] font-semibold text-slate-550 dark:text-slate-400 bg-white/70 dark:bg-[#12121A]/70 hover:bg-violet-600 dark:hover:bg-violet-600 hover:text-white dark:hover:text-white transition-all cursor-pointer focus:outline-none"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              )}

              {/* Form Input Submit */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendMessage(inputValue);
                }}
                className="flex items-center gap-2 relative"
              >
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="Ask Siva Premchand anything..."
                  className="flex-grow pl-4 pr-12 py-3 rounded-full bg-slate-200/50 dark:bg-black/40 border border-slate-300/30 dark:border-white/5 text-slate-800 dark:text-white placeholder-slate-450 dark:placeholder-slate-650 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500 text-xs md:text-sm font-sans"
                />
                {isTyping ? (
                  <button
                    type="button"
                    onClick={handleStopGeneration}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-rose-500 text-white flex items-center justify-center cursor-pointer shadow-md hover:bg-rose-600 transition-all focus:outline-none"
                    aria-label="Stop Generating"
                  >
                    <Square className="w-4 h-4 fill-white text-white animate-pulse" />
                  </button>
                ) : (
                  <button
                    type="submit"
                    disabled={!inputValue.trim()}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 text-white flex items-center justify-center cursor-pointer shadow-md disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 transition-all focus:outline-none"
                    aria-label="Send Message"
                  >
                    <Send className="w-4.5 h-4.5" />
                  </button>
                )}
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Bubble button */}
      <motion.button
        onClick={() => {
          const nextState = !isOpen;
          setIsOpen(nextState);
          if (!nextState) {
            // End session on close: reset messages to welcome message
            setMessages([
              {
                sender: "prem",
                text: "Hello! I am Siva Premchand Reddy (Prem). Ask me anything about my experience, education, projects, or complex Salesforce topics! How can I help you today? 😊",
                timestamp: new Date()
              }
            ]);
            // Abort active generative requests
            if (abortControllerRef.current) {
              abortControllerRef.current.abort();
            }
            setIsTyping(false);
          }
        }}
        className="w-14 h-14 rounded-full bg-gradient-to-tr from-violet-600 to-cyan-500 text-white shadow-2xl shadow-violet-500/30 flex items-center justify-center cursor-pointer relative group focus:outline-none"
        aria-label="Open Prem's AI Assistant"
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
      >
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div
              key="close-icon"
              initial={{ rotate: -95, opacity: 0 }}
              animate={{ rotate: 0, opacity: 1 }}
              exit={{ rotate: 95, opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <X className="w-6.5 h-6.5" />
            </motion.div>
          ) : (
            <motion.div
              key="message-icon"
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.5, opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="relative"
            >
              <MessageSquare className="w-6.5 h-6.5" />
              {/* Pulse active green dot on bubble */}
              <span className="absolute -top-1.5 -right-1.5 w-3 h-3 rounded-full bg-emerald-400 border-2 border-slate-50 dark:border-[#0A0A0F]" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
}
