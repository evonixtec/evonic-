import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  MessageSquare,
  X,
  Send,
  RotateCcw,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/content';

type SalesFunnel = 'hisaab_trial' | 'ecommerce_store' | 'custom_software' | 'pos_hardware';

interface LeadSummary {
  funnel: SalesFunnel;
  business_type: string | null;
  city_country: string | null;
  counters_or_volume: string | null;
}

interface SalesChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  readyForWhatsApp?: boolean;
  whatsappPrefillMessage?: string;
  funnel?: SalesFunnel;
  leadSummary?: LeadSummary;
  isError?: boolean;
}

interface LiveSupportChatProps {
  onOpenQuote?: (service?: string) => void;
  currentPage?: string;
}

const WHATSAPP_NUMBER = (
  (import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined)?.replace(/[^0-9]/g, '') ||
  COMPANY_INFO.contact.whatsapp
);

function formatClock(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

interface PageHookConfig {
  badge: string;
  greeting: string;
  quickReplies: string[];
  directWhatsAppText: string;
}

function getPageContextHook(host: string, pagePath: string): PageHookConfig {
  const cleanHost = host.toLowerCase();
  const cleanPath = pagePath.toLowerCase();

  if (
    cleanHost.includes('tools.') ||
    /etsy-fee|etsy-trend|shopify-fee|temu-seller|ebay-fee|amazon-fba|stripe-fee/.test(cleanPath)
  ) {
    return {
      badge: 'E-Commerce & Automation Advisor',
      greeting:
        'Salam! Using our fee calculator? High-volume sellers often lose 10%–15%+ in marketplace fees every month.\n\nWant to launch your own branded store or automate orders? Tell me your niche and target country.',
      quickReplies: [
        'Launch my own store (cut Etsy fees)',
        'Need Evonix Hisaab Pro 15-Day Trial',
        'Custom e-commerce automation',
      ],
      directWhatsAppText:
        "Hi Evonix Technologies, I was using your calculator on tools.evonixtec.com and want to discuss launching my own e-commerce store or custom software.",
    };
  }

  if (
    cleanHost.includes('store.') ||
    /pos-terminals|printers|laptops|desktops|hardware-repair|product\//.test(cleanPath)
  ) {
    return {
      badge: 'POS Hardware & Lab Advisor',
      greeting:
        'Salam! Looking for POS touch terminals, 80mm thermal printers, Dubai-imported laptops, or a complete counter setup?\n\nShare what hardware you need and your city — I can also help bundle our 15-Day Free Trial of Evonix Hisaab Pro.',
      quickReplies: [
        'Full POS terminal + printer bundle',
        'Business laptop recommendation',
        'Start 15-Day Hisaab Pro Trial',
      ],
      directWhatsAppText:
        'Hi Evonix Technologies, I am browsing store.evonixtec.com and need help choosing POS hardware / laptops.',
    };
  }

  if (/erp-pos|software-pos|sialkot-export-erp|hisaab|computer-it/.test(cleanPath)) {
    return {
      badge: 'Evonix Hisaab Pro Advisor',
      greeting:
        'Salam! Tired of slow cloud billing or manual stock mistakes? Evonix Hisaab Pro runs 100% offline on Windows with instant 80mm thermal billing.\n\nStart our 100% Free 15-Day Trial with zero risk. What type of business do you run and which city are you in?',
      quickReplies: [
        'Start 15-Day Free Trial',
        'Pharmacy / Medical store POS',
        'Mobile / Garments / Retail shop',
      ],
      directWhatsAppText:
        'Hi Evonix Technologies, I want to start my 15-Day Free Trial of Evonix Hisaab Pro.',
    };
  }

  return {
    badge: 'Evonix AI Solutions Advisor',
    greeting:
      'Salam! Welcome to Evonix Technologies.\n\nLooking for Evonix Hisaab Pro (100% offline ERP/POS with a 15-Day Free Trial), a custom e-commerce store, or POS hardware? Tell me your business type and city.',
    quickReplies: [
      '15-Day Free Trial — Evonix Hisaab Pro',
      'Build my custom e-commerce store',
      'Custom software / UAE ERP project',
      'POS hardware & thermal printers',
    ],
    directWhatsAppText:
      'Hi Evonix Technologies, I visited your website and would like to speak with your solutions team.',
  };
}

function getWhatsAppButtonLabel(funnel?: SalesFunnel): string {
  switch (funnel) {
    case 'ecommerce_store':
      return 'Continue on WhatsApp — Discuss My Store';
    case 'custom_software':
      return 'Continue on WhatsApp — Discuss Project';
    case 'pos_hardware':
      return 'Continue on WhatsApp — Order POS Hardware';
    case 'hisaab_trial':
    default:
      return 'Continue on WhatsApp — Get 15-Day Trial';
  }
}

function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const LiveSupportChat: React.FC<LiveSupportChatProps> = ({ currentPage }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const pageContext = useMemo(() => {
    const host = typeof window !== 'undefined' ? window.location.hostname : 'www.evonixtec.com';
    const path = typeof window !== 'undefined' ? window.location.pathname : '/';
    return {
      host,
      path,
      hook: getPageContextHook(host, path),
    };
  }, [currentPage]);

  const [messages, setMessages] = useState<SalesChatMessage[]>(() => [
    {
      id: 'welcome-0',
      role: 'assistant',
      text: pageContext.hook.greeting,
      timestamp: formatClock(),
    },
  ]);

  // Refresh opening hook automatically if the visitor navigates before starting a conversation
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome-0') {
        return [
          {
            id: 'welcome-0',
            role: 'assistant',
            text: pageContext.hook.greeting,
            timestamp: formatClock(),
          },
        ];
      }
      return prev;
    });
  }, [pageContext.hook.greeting]);

  // Listen for MobileBottomNav custom event
  useEffect(() => {
    const handleOpenEvent = () => setIsOpen(true);
    window.addEventListener('open-evonix-chat', handleOpenEvent);
    return () => window.removeEventListener('open-evonix-chat', handleOpenEvent);
  }, []);

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, isSending]);

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isSending) return;

    const userMsg: SalesChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: formatClock(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInputValue('');
    setIsSending(true);

    try {
      const apiMessages = nextHistory
        .filter((m) => !m.isError)
        .map((m) => ({ role: m.role, text: m.text }));

      const res = await fetch('/api/sales-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: apiMessages,
          pagePath: pageContext.path,
          host: pageContext.host,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(
          typeof data?.error === 'string'
            ? data.error
            : 'Unable to reach Evonix AI right now. You can chat directly on WhatsApp.'
        );
      }

      const aiReply: SalesChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        text: data.reply,
        timestamp: formatClock(),
        readyForWhatsApp: Boolean(data.ready_for_whatsapp),
        whatsappPrefillMessage:
          typeof data.whatsapp_prefill_message === 'string'
            ? data.whatsapp_prefill_message
            : pageContext.hook.directWhatsAppText,
        funnel: data.lead_summary?.funnel,
        leadSummary: data.lead_summary,
      };

      setMessages((prev) => [...prev, aiReply]);
    } catch (err) {
      const errText =
        err instanceof Error
          ? err.message
          : 'Connection hiccup. Tap below to message our team directly on WhatsApp.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: errText,
          timestamp: formatClock(),
          readyForWhatsApp: true,
          whatsappPrefillMessage: `${pageContext.hook.directWhatsAppText} Message: ${text}`,
          isError: true,
        },
      ]);
    } finally {
      setIsSending(false);
    }
  };

  const handleResetChat = () => {
    setMessages([
      {
        id: 'welcome-0',
        role: 'assistant',
        text: pageContext.hook.greeting,
        timestamp: formatClock(),
      },
    ]);
    setInputValue('');
  };

  const directWhatsAppHref = buildWhatsAppUrl(pageContext.hook.directWhatsAppText);

  return (
    <div className="print:hidden">
      {/* Floating Chat Trigger Button (Left-side on desktop so it never overlaps right-side dock; mobile-safe above bottom bar) */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open Evonix AI Sales Advisor Chat"
          className="fixed bottom-20 lg:bottom-6 left-4 lg:left-6 z-40 group flex items-center gap-2.5 pl-3.5 pr-4 py-3 rounded-full bg-slate-950 hover:bg-slate-900 text-white border border-slate-800 shadow-2xl shadow-black/25 hover:scale-[1.03] active:scale-95 transition-all cursor-pointer"
        >
          <span className="relative flex h-3 w-3 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
          </span>
          <MessageSquare className="w-4 h-4 text-red-400 shrink-0" />
          <div className="text-left leading-tight">
            <span className="block text-xs font-extrabold tracking-tight text-white">
              Evonix AI Advisor
            </span>
            <span className="hidden sm:block text-[10px] text-slate-300 font-medium">
              15-Day Free Trial &amp; Quotes
            </span>
          </div>
        </button>
      )}

      {/* Responsive Chat Drawer / Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="Evonix AI Solutions Advisor"
          className="fixed inset-x-3 bottom-20 sm:inset-x-auto sm:left-6 sm:bottom-6 z-50 w-auto sm:w-[390px] max-w-[calc(100vw-24px)] h-[72vh] max-h-[580px] bg-white rounded-2xl border border-slate-200 shadow-2xl flex flex-col overflow-hidden"
        >
          {/* Header with Persistent Direct WhatsApp Link */}
          <div className="bg-slate-950 text-white px-4 py-3.5 border-b border-slate-800 shrink-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center shrink-0 shadow-inner">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-sm font-extrabold text-white truncate">Evonix AI</h2>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
                  </div>
                  <p className="text-[11px] text-slate-300 truncate">{pageContext.hook.badge}</p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleResetChat}
                  title="Restart conversation"
                  aria-label="Restart conversation"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close chat"
                  aria-label="Close chat"
                  className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Persistent Secondary Header CTA: Skip chat anytime */}
            <div className="mt-2.5 pt-2.5 border-t border-white/10 flex items-center justify-between gap-2">
              <span className="text-[10px] text-slate-400 flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>English · Roman Urdu · Urdu</span>
              </span>
              <a
                href={directWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/35 border border-emerald-500/40 text-emerald-300 hover:text-white text-[11px] font-bold transition-colors shrink-0"
              >
                <span>Chat Directly on WhatsApp</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3.5 bg-slate-50">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed whitespace-pre-line shadow-2xs ${
                      isUser
                        ? 'bg-red-600 text-white rounded-br-sm'
                        : 'bg-white text-slate-800 border border-slate-200 rounded-bl-sm'
                    }`}
                  >
                    <p>{msg.text}</p>

                    {/* Prominent Green WhatsApp Handoff Button Inside Bubble */}
                    {!isUser && msg.readyForWhatsApp && msg.whatsappPrefillMessage && (
                      <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5">
                        <a
                          href={buildWhatsAppUrl(msg.whatsappPrefillMessage)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/20 transition-all"
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <span className="text-center leading-tight">
                            {getWhatsAppButtonLabel(msg.funnel)}
                          </span>
                        </a>
                        <p className="text-[10px] text-slate-500 text-center">
                          Opens WhatsApp with your business details pre-filled
                        </p>
                      </div>
                    )}
                  </div>
                  <span className="text-[10px] text-slate-400 mt-1 px-1">{msg.timestamp}</span>
                </div>
              );
            })}

            {isSending && (
              <div className="flex items-start">
                <div className="bg-white border border-slate-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-slate-500 flex items-center gap-2 shadow-2xs">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-red-600" />
                  <span>Evonix AI is typing...</span>
                </div>
              </div>
            )}

            {/* Quick-Start Prompts on Initial State */}
            {messages.length === 1 && !isSending && (
              <div className="pt-1 flex flex-wrap gap-1.5">
                {pageContext.hook.quickReplies.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => sendMessage(chip)}
                    className="text-left text-[11px] font-semibold px-3 py-1.5 rounded-xl bg-white hover:bg-red-50 text-slate-700 hover:text-red-700 border border-slate-200 hover:border-red-200 transition-colors cursor-pointer"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(inputValue);
            }}
            className="p-3 bg-white border-t border-slate-200 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask in English or Roman Urdu..."
              maxLength={600}
              disabled={isSending}
              aria-label="Message Evonix AI"
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-red-500 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={!inputValue.trim() || isSending}
              aria-label="Send message"
              className="p-2.5 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-slate-300 text-white transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default LiveSupportChat;
