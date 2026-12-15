import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  Sparkles,
  Bot,
  RotateCcw,
  ArrowUpRight,
  Globe,
  Zap
} from "lucide-react";
import api from "../utils/api";

const QUICK_PROMPTS = {
  English: [
    "Track my latest order",
    "Show active coupons",
    "Refund & cancel policy",
    "Contact human support"
  ],
  Hindi: [
    "Mera latest order status",
    "Active coupons dikhao",
    "Refund aur cancel policy",
    "Support se baat karni hai"
  ],
  Gujarati: [
    "Maro latest order status",
    "Active coupons batavo",
    "Refund ane cancel mahiti",
    "Support contact aapo"
  ]
};

const Chatbot = () => {
  const navigate = useNavigate();
  const storedUser = JSON.parse(localStorage.getItem("user")) || {};
  const rawRole = storedUser.role || "guest";
  const userRole = String(rawRole).toLowerCase().trim();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([]);
  const [selectedLang, setSelectedLang] = useState("");
  const [liveContext, setLiveContext] = useState({ orders: [], coupons: [] });
  const chatEndRef = useRef(null);

  const initWelcome = (lang = "") => {
    const hour = new Date().getHours();
    let greeting = "Good Evening";
    if (hour >= 5 && hour < 12) greeting = "Good Morning";
    else if (hour >= 12 && hour < 17) greeting = "Good Afternoon";

    const firstName = (storedUser.name || "Client").split(" ")[0];

    setSelectedLang(lang);
    setMessages([
      {
        text: `${greeting}, **${firstName}**! I am **ServiceBot AI**, your enterprise concierge.`,
        isBot: true
      },
      {
        text: "Choose your preferred language to unlock live order tracking, coupons & instant support:",
        isBot: true,
        isLangSelect: true
      }
    ]);
  };

  useEffect(() => {
    if (userRole !== "user") return;
    initWelcome("");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userRole, storedUser.name]);

  // Silently sync live user orders & active coupons when chat opens
  useEffect(() => {
    if (!isOpen || userRole !== "user") return;

    const syncLiveContext = async () => {
      try {
        const [ordersRes, couponsRes] = await Promise.allSettled([
          api.get("/orders/my"),
          api.get("/coupons/active")
        ]);

        setLiveContext({
          orders:
            ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value.data)
              ? ordersRes.value.data
              : [],
          coupons:
            couponsRes.status === "fulfilled" && Array.isArray(couponsRes.value.data)
              ? couponsRes.value.data
              : []
        });
      } catch {
        // Silent fail; fallback engine still works
      }
    };

    syncLiveContext();
  }, [isOpen, userRole]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  if (userRole !== "user") {
    return null;
  }

  // --- LIVE CONTEXT-AWARE SMART ENGINE (ORDERS, COUPONS, ACTIONS & FALLBACK) ---
  const buildSmartResponse = (msg, lang) => {
    const text = msg.toLowerCase();
    const latestOrder = liveContext.orders[0];
    const activeCoupons = liveContext.coupons;

    // 1. LIVE ORDER TRACKING (Uses actual DB order if available)
    if (
      text.match(
        /(track|order|where|status|pending|shipped|dispatch|delivery|kahan|kab|kyare|aavse|latest)/
      )
    ) {
      if (latestOrder) {
        const shortId = latestOrder._id?.slice(-6).toUpperCase() || "ORDER";
        const serviceName = latestOrder.service?.name || "Service Request";
        const status = latestOrder.status || "Pending";

        if (lang === "Gujarati") {
          return {
            text: `Tamaro latest order **#${shortId}** (**${serviceName}**) hal **${status}** status par che. Total orders: **${liveContext.orders.length}**.`,
            action: { label: "View My Orders", path: "/my-orders" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: `Aapka latest order **#${shortId}** (**${serviceName}**) abhi **${status}** stage par hai. Total orders: **${liveContext.orders.length}**.`,
            action: { label: "Open My Orders", path: "/my-orders" }
          };
        }
        return {
          text: `Your latest order **#${shortId}** (**${serviceName}**) is currently **${status}**. You have **${liveContext.orders.length}** total order(s) on record.`,
          action: { label: "Track in My Orders", path: "/my-orders" }
        };
      }

      if (lang === "Gujarati") {
        return {
          text: "Tamara account ma hal koi active order nathi. Tame **Services** catalog mathi navo order muki shako cho.",
          action: { label: "Browse Services", path: "/services" }
        };
      }
      if (lang === "Hindi") {
        return {
          text: "Aapke account mein abhi koi order nahi mila. Aap **Services** catalog se naya order place kar sakte hain.",
          action: { label: "Browse Services", path: "/services" }
        };
      }
      return {
        text: "You don't have any orders yet. Explore our **Services** marketplace to place your first request!",
        action: { label: "Browse Services", path: "/services" }
      };
    }

    // 2. LIVE COUPONS & DISCOUNTS (Uses actual DB coupons if available)
    if (text.match(/(coupon|discount|offer|promo|code|welcome100|save)/)) {
      if (activeCoupons.length > 0) {
        const codesList = activeCoupons
          .slice(0, 3)
          .map((c) => `**${c.code}** (${c.type === "percent" ? `${c.value}% OFF` : `₹${c.value} OFF`})`)
          .join(", ");

        return {
          text: `Live active offers right now: ${codesList}. Apply them directly at checkout!`,
          action: { label: "Go to Cart", path: "/cart" }
        };
      }
      return {
        text: "Active promotions can be applied at Checkout! Try code **WELCOME100** for an exclusive first-order bonus.",
        action: { label: "Go to Cart", path: "/cart" }
      };
    }

    // 3. REFUNDS, CANCELLATION & INVOICES
    if (
      text.match(
        /(pay|payment|upi|card|failed|decline|refund|cancel|money|paisa|paise|invoice|receipt)/
      )
    ) {
      if (lang === "Gujarati") {
        return {
          text: "Failed payment ke rejected order mate **24-48 hours** ma automatic refund original account ma aavi jay che. Invoice mate **My Orders** page juo.",
          action: { label: "Open Invoices", path: "/my-orders" }
        };
      }
      if (lang === "Hindi") {
        return {
          text: "Failed payment ya rejected order ka full refund **24-48 hours** mein original account mein automatically aa jata hai. Invoice ke liye **My Orders** dekhein.",
          action: { label: "View Invoices", path: "/my-orders" }
        };
      }
      return {
        text: "For rejected orders or failed payments, a full refund is automatically initiated to your original source within **24–48 hours**. You can view or download PDF invoices anytime from **My Orders**.",
        action: { label: "View Invoices", path: "/my-orders" }
      };
    }

    // 4. SERVICES & CATALOG
    if (text.match(/(service|catalog|ac|cooling|edit|photo|pdf|word|design|book|buy)/)) {
      return {
        text: "We offer enterprise **IT Services**, **Hardware & Cooling Maintenance**, and **Digital Document/Design Solutions**. Browse live pricing and book directly in our catalog.",
        action: { label: "Explore Services", path: "/services" }
      };
    }

    // 5. ACCOUNT, PROFILE & SECURITY
    if (text.match(/(password|login|account|profile|security|settings)/)) {
      return {
        text: "You can update your personal details or review your account settings anytime from **Profile Overview**.",
        action: { label: "Open Profile", path: "/profile" }
      };
    }

    // 6. HUMAN SUPPORT ESCALATION
    if (text.match(/(human|person|agent|contact|call|email|support|baat)/)) {
      return {
        text: "Need a human specialist? Reach our enterprise desk directly at **support@hpsolutions.com** or open the dedicated Support page.",
        action: { label: "Support Center", path: "/support" }
      };
    }

    // 7. GREETINGS
    if (text.match(/(hi|hello|hey|namaste|kem cho|morning|afternoon|evening)/)) {
      if (lang === "Gujarati") {
        return {
          text: "Kem cho! Hu tamari live order tracking, active coupons, ane services ma madad kari shaku chu. Su janvu che?"
        };
      }
      if (lang === "Hindi") {
        return {
          text: "Namaste! Main aapke live orders, active coupons, aur services mein turant madad kar sakta hu. Bataiye kya check karna hai?"
        };
      }
      return {
        text: "Hello! I'm synced with your workspace. Ask me about your **latest order**, **active coupons**, **invoices**, or **services**."
      };
    }

    // 8. CATCH-ALL
    if (lang === "Gujarati") {
      return {
        text: "Hu tamne **Order Status**, **Active Coupons**, **Refunds**, ke **Services** mate instant madad kari shaku chu. Niche mathi option pasand karo!",
        action: { label: "Open Dashboard", path: "/dashboard" }
      };
    }
    if (lang === "Hindi") {
      return {
        text: "Main aapki **Order Status**, **Active Coupons**, **Refunds**, ya **Services** mein turant madad kar sakta hu. Niche diye gaye quick options try karein!",
        action: { label: "Open Dashboard", path: "/dashboard" }
      };
    }
    return {
      text: "I can instantly help you with **Live Order Tracking**, **Active Coupons**, **Invoices & Refunds**, or **Service Bookings**. Try one of the quick prompts below!",
      action: { label: "Browse Services", path: "/services" }
    };
  };

  const handleSend = async (manualMsg = null, langChoice = null) => {
    const msgText = manualMsg || input;
    if (!msgText.trim() && !langChoice) return;

    const currentLang = langChoice || selectedLang || "English";
    if (langChoice) setSelectedLang(langChoice);

    setMessages((prev) => [...prev, { text: msgText, isBot: false }]);
    setInput("");
    setIsTyping(true);

    const lower = msgText.toLowerCase();
    const isDirectLiveDataQuery =
      !langChoice &&
      (lower.includes("latest order") ||
        lower.includes("active coupon") ||
        lower.includes("track my"));

    // For direct live-data queries, answer immediately with real DB data
    if (isDirectLiveDataQuery) {
      setTimeout(() => {
        const smart = buildSmartResponse(msgText, currentLang);
        setMessages((prev) => [
          ...prev,
          { text: smart.text, action: smart.action, isBot: true }
        ]);
        setIsTyping(false);
      }, 450);
      return;
    }

    try {
      const response = await api.post("/support/chat", {
        message: msgText,
        language: currentLang
      });

      const smartHint = buildSmartResponse(msgText, currentLang);
      setMessages((prev) => [
        ...prev,
        {
          text: response.data.reply,
          action: smartHint?.action || null,
          isBot: true
        }
      ]);
      setIsTyping(false);
    } catch {
      setTimeout(() => {
        const smartFallback = buildSmartResponse(msgText, currentLang);
        setMessages((prev) => [
          ...prev,
          {
            text: smartFallback.text,
            action: smartFallback.action,
            isBot: true
          }
        ]);
        setIsTyping(false);
      }, 600);
    }
  };

  const activeChips = QUICK_PROMPTS[selectedLang || "English"] || QUICK_PROMPTS.English;

  return (
    <div className="fixed bottom-6 right-6 z-50 font-sans">
      {/* Floating Luxury AI Orb Button */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setIsOpen(true)}
            className="relative group flex items-center gap-2.5 bg-[#080B14] text-white pl-4 pr-5 py-3.5 rounded-full border border-cyan-400/40 shadow-[0_0_35px_rgba(34,211,238,0.3)] hover:shadow-[0_0_50px_rgba(217,70,239,0.45)] transition-all"
          >
            <span className="absolute -inset-0.5 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 opacity-25 blur group-hover:opacity-50 transition-opacity -z-10" />
            <div className="relative">
              <Sparkles size={20} className="text-cyan-300 animate-pulse" />
              <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            </div>
            <span className="text-xs font-black uppercase tracking-widest text-white">
              AI Concierge
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Luxury Obsidian Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
            className="w-[365px] sm:w-[400px] h-[590px] max-h-[82vh] bg-[#070A14]/95 backdrop-blur-3xl rounded-[2rem] flex flex-col border border-white/15 shadow-[0_25px_90px_rgba(0,0,0,0.9)] overflow-hidden relative"
          >
            {/* Top Neon Accent Line */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 z-20" />

            {/* Header */}
            <div className="px-5 py-4 bg-white/[0.03] border-b border-white/[0.08] flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500/20 to-fuchsia-500/20 border border-cyan-400/35 flex items-center justify-center relative">
                  <Bot size={20} className="text-cyan-300" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#070A14] shadow-[0_0_8px_#34d399]" />
                </div>
                <div>
                  <h3 className="font-black text-sm tracking-wide text-white flex items-center gap-1.5">
                    ServiceBot AI
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                      LIVE
                    </span>
                  </h3>
                  <p className="text-[10px] font-mono text-white/45 flex items-center gap-1 mt-0.5">
                    <Zap size={10} className="text-amber-400" />
                    Gemini NLP + Live DB Sync
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {/* Language Switcher Pill */}
                <button
                  onClick={() => {
                    const order = ["English", "Hindi", "Gujarati"];
                    const next =
                      order[(order.indexOf(selectedLang || "English") + 1) % order.length];
                    setSelectedLang(next);
                  }}
                  title="Switch Language"
                  className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-[10px] font-mono font-bold text-cyan-300 flex items-center gap-1 transition-colors"
                >
                  <Globe size={12} />
                  {(selectedLang || "EN").slice(0, 2).toUpperCase()}
                </button>

                <button
                  onClick={() => initWelcome(selectedLang)}
                  title="Reset Chat"
                  className="p-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-white/50 hover:text-white transition-colors"
                >
                  <RotateCcw size={14} />
                </button>

                <button
                  onClick={() => setIsOpen(false)}
                  title="Close"
                  className="p-2 rounded-lg bg-white/[0.04] hover:bg-rose-500/20 text-white/50 hover:text-rose-300 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Messages Area */}
            <div className="flex-1 p-4 overflow-y-auto space-y-4 custom-scrollbar">
              {messages.map((m, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`flex flex-col ${m.isBot ? "items-start" : "items-end"}`}
                >
                  <div
                    className={`p-3.5 rounded-2xl text-[13px] max-w-[88%] leading-relaxed ${
                      m.isBot
                        ? "bg-white/[0.04] text-white/85 rounded-tl-sm border border-white/[0.08]"
                        : "bg-gradient-to-r from-cyan-400 to-fuchsia-400 text-black font-bold rounded-tr-sm shadow-[0_0_20px_rgba(34,211,238,0.2)]"
                    }`}
                  >
                    <span
                      dangerouslySetInnerHTML={{
                        __html: m.text.replace(
                          /\*\*(.*?)\*\*/g,
                          m.isBot
                            ? '<b class="font-black text-cyan-300">$1</b>'
                            : '<b class="font-black">$1</b>'
                        )
                      }}
                    />
                  </div>

                  {/* Agentic 1-Click Navigation Action Button */}
                  {m.isBot && m.action && (
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        navigate(m.action.path);
                      }}
                      className="mt-2 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-400 text-cyan-300 hover:text-black border border-cyan-500/30 text-[11px] font-black uppercase tracking-wider transition-all"
                    >
                      {m.action.label} <ArrowUpRight size={13} />
                    </button>
                  )}

                  {/* Initial Language Selector */}
                  {m.isLangSelect && !selectedLang && (
                    <div className="flex gap-2 mt-3 flex-wrap">
                      {["English", "Hindi", "Gujarati"].map((lang) => (
                        <button
                          key={lang}
                          onClick={() => handleSend(lang, lang)}
                          className="bg-white/[0.04] hover:bg-cyan-400 text-cyan-300 hover:text-black border border-cyan-400/35 px-4 py-1.5 rounded-full text-xs font-black tracking-wide transition-all"
                        >
                          {lang}
                        </button>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="bg-white/[0.04] w-16 p-3.5 rounded-2xl rounded-tl-sm border border-white/[0.08] flex justify-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" />
                  <span className="w-1.5 h-1.5 bg-white rounded-full animate-bounce [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 bg-fuchsia-400 rounded-full animate-bounce [animation-delay:0.3s]" />
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Smart Quick-Prompt Chips */}
            {selectedLang && (
              <div className="px-4 py-2 border-t border-white/[0.05] flex gap-2 overflow-x-auto no-scrollbar shrink-0">
                {activeChips.map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSend(chip)}
                    className="whitespace-nowrap px-3 py-1.5 rounded-full bg-white/[0.03] hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/40 text-[11px] font-bold text-white/65 hover:text-cyan-200 transition-all shrink-0"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            )}

            {/* Input Bar */}
            <div className="p-3.5 bg-black/50 border-t border-white/[0.08] flex items-center gap-2.5 shrink-0">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className="flex-1 bg-white/[0.04] border border-white/10 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 px-4 py-3 rounded-xl outline-none text-xs sm:text-sm text-white placeholder-white/30 font-medium transition-all"
                placeholder="Ask about orders, coupons, or services..."
              />
              <motion.button
                whileTap={{ scale: 0.92 }}
                onClick={() => handleSend()}
                disabled={!input.trim()}
                className="bg-gradient-to-r from-cyan-400 to-fuchsia-400 disabled:opacity-35 p-3 text-black rounded-xl shadow-[0_0_20px_rgba(34,211,238,0.25)] transition-all"
              >
                <Send size={17} />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Chatbot;