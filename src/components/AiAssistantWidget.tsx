'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { Sparkles, X, Send, Bot, User, ArrowRight } from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  suggestedAction?: {
    label: string;
    url: string;
  } | null;
  time: string;
}

export default function AiAssistantWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'm-init',
      sender: 'ai',
      text: 'Namaste! Welcome to **AKHEEL EVENTS** — Convention Hall & Event Management.\n\nAsk me about convention hall availability, capacities, packages, or our event planning services and custom quotations!',
      suggestedAction: {
        label: 'Explore Event & Hall Options',
        url: '/book',
      },
      time: 'Just now',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) scrollToBottom();
  }, [messages, isOpen]);

  useEffect(() => {
    const handleOpenChat = () => setIsOpen(true);
    window.addEventListener('open-akheel-ai-chat', handleOpenChat);
    window.addEventListener('open-cvr-ai-chat', handleOpenChat);
    return () => {
      window.removeEventListener('open-akheel-ai-chat', handleOpenChat);
      window.removeEventListener('open-cvr-ai-chat', handleOpenChat);
    };
  }, []);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: 'usr-' + Date.now(),
      sender: 'user',
      text: query,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: query }),
      });

      if (res.ok) {
        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: 'ai-' + Date.now(),
          sender: 'ai',
          text: data.reply,
          suggestedAction: data.suggestedAction,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: 'ai-err-' + Date.now(),
            sender: 'ai',
            text: 'Unable to reach the assistant right now. Please call us directly at +91 94402 58592.',
            time: 'Just now',
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: 'ai-err-' + Date.now(),
          sender: 'ai',
          text: 'Network error connecting to assistant. Please try again.',
          time: 'Just now',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickChips = [
    'Event Planning Services',
    'Convention Hall Packages',
    'What is the seating capacity?',
    'Directions & Location',
  ];

  return (
    <>
      <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
        {!isOpen && (
          <button
            onClick={() => setIsOpen(true)}
            className="group relative flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-tr from-[#F4C4CB] via-[#EBAEB6] to-[#DF97A2] text-[#142347] font-bold shadow-2xl shadow-[#D995A0]/50 hover:scale-110 active:scale-95 transition-all duration-300 ring-2 ring-[#F4C7CC]/80 border border-white/60"
            aria-label="Open Akheel Events AI Assistant"
            title="Chat with Akheel Events Concierge"
          >
            <div className="w-3.5 h-3.5 rounded-full bg-emerald-400 animate-ping absolute -top-0.5 -right-0.5" />
            <div className="w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-white absolute -top-0.5 -right-0.5 shadow-sm" />
            <Bot className="w-7 h-7 sm:w-8 sm:h-8 text-[#142347] group-hover:rotate-12 transition-transform duration-300" />
            <div className="hidden sm:flex absolute right-full mr-3.5 px-3 py-1.5 rounded-xl bg-[#FFF8F9]/95 border border-[#D995A0] text-[#A64857] text-xs font-semibold whitespace-nowrap shadow-2xl opacity-0 group-hover:opacity-100 pointer-events-none transition-all duration-200 items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#9E4554]" />
              <span>Akheel AI Concierge</span>
            </div>
          </button>
        )}
      </div>

      {isOpen && (
        <div className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-6 sm:right-6 z-50 w-auto sm:w-[420px] max-h-[82vh] sm:max-h-[620px] h-[78vh] sm:h-[85vh] bg-[#FDF2F4] border border-[#E2A8B2] rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-gradient-to-r from-[#142347] to-[#233B73] p-4 flex items-center justify-between border-b border-[#F4C7CC]/30">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#F4C7CC] text-[#142347] flex items-center justify-center font-bold shadow-md">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-serif font-bold text-white text-sm flex items-center gap-1.5">
                  <span>AKHEEL EVENTS Concierge</span>
                  <Sparkles className="w-3.5 h-3.5 text-[#F4C7CC]" />
                </h3>
                <p className="text-[10px] text-[#F9D5DA]">Convention Hall & Event Management</p>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-lg text-[#F9D5DA] hover:text-white hover:bg-white/10"
              aria-label="Close Chat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'ai' && (
                  <div className="w-7 h-7 rounded-lg bg-[#F6CFD6] border border-[#D995A0] text-[#9E4554] flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 space-y-2 leading-relaxed ${m.sender === 'user'
                      ? 'bg-[#F0B4BE] text-[#142347] font-medium rounded-br-none shadow'
                      : 'bg-white border border-[#E8BFC6] text-[#233359] rounded-bl-none shadow'
                    }`}
                >
                  <div className="whitespace-pre-line">{m.text}</div>

                  {m.suggestedAction && (
                    <div className="pt-2 border-t border-[#ECC6CD]">
                      <Link
                        href={m.suggestedAction.url}
                        onClick={() => setIsOpen(false)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0B4BE] text-[#142347] font-bold text-[11px] hover:bg-[#E7A3AD] transition-colors"
                      >
                        <span>{m.suggestedAction.label}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  )}

                  <div
                    className={`text-[9px] text-right ${m.sender === 'user' ? 'text-slate-800' : 'text-[#7B6B7A]'
                      }`}
                  >
                    {m.time}
                  </div>
                </div>

                {m.sender === 'user' && (
                  <div className="w-7 h-7 rounded-lg bg-[#F8DCE1] text-[#364468] flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex gap-2.5 items-center text-[#625565] text-xs">
                <div className="w-7 h-7 rounded-lg bg-[#F6CFD6] text-[#9E4554] flex items-center justify-center">
                  <Bot className="w-4 h-4" />
                </div>
                <div className="bg-white border border-[#E8BFC6] rounded-2xl p-3 flex items-center gap-1.5">
                  <div className="w-2 h-2 rounded-full bg-[#E598A4] animate-bounce" />
                  <div className="w-2 h-2 rounded-full bg-[#E598A4] animate-bounce [animation-delay:0.2s]" />
                  <div className="w-2 h-2 rounded-full bg-[#E598A4] animate-bounce [animation-delay:0.4s]" />
                  <span className="text-[11px] text-[#625565] ml-1">Checking details...</span>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          <div className="px-4 py-2 border-t border-[#E8BFC6] bg-[#FDF2F4]/90 overflow-x-auto flex gap-1.5 scrollbar-none">
            {quickChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(chip)}
                className="px-2.5 py-1 rounded-full bg-white border border-[#E8BFC6] hover:border-[#B85D6B]/50 text-[10px] text-[#364468] hover:text-[#8E3545] whitespace-nowrap transition-colors"
              >
                {chip}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-[#E8BFC6] flex items-center gap-2"
          >
            <input
              id="ai-chat-input"
              name="aiChatMessage"
              type="text"
              aria-label="Ask about hall dates, event planning, or quotes"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about hall dates, event planning, or quotes..."
              className="flex-1 bg-[#FDF2F4] border border-[#DFB0B8] focus:border-[#142347] rounded-xl px-3.5 py-2 text-xs text-[#142347] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="p-2 rounded-xl bg-[#F0B4BE] text-[#142347] font-bold hover:bg-[#E7A3AD] disabled:opacity-40 transition-all"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
