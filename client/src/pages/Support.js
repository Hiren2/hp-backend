import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Chatbot from "../components/Chatbot";
import {
  Mail,
  Phone,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Copy,
  Check,
  ChevronDown,
  Zap,
  Bot,
  Globe,
  Headphones,
  Clock
} from "lucide-react";

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 22 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 70, damping: 16 }
  }
};

const FAQS = [
  {
    q: "How do I track my live order status and download invoices?",
    a: "Navigate to the My Orders section from the top bar or sidebar. Every active order displays a real-time 5-stage progress tracker along with one-click View Invoice (opens in a dedicated tab) and PDF Download options."
  },
  {
    q: "What happens if my service request is rejected or a payment fails?",
    a: "If a request is rejected by a Manager or a payment fails, a full refund is automatically initiated to your original payment source within 24–48 hours. You can also view the Manager's Note directly on your order card."
  },
  {
    q: "How do I apply promotional coupons to my order?",
    a: "Active discount codes can be applied directly inside your Cart before checkout. You can also ask ServiceBot AI to list all currently active platform coupons."
  },
  {
    q: "How does Priority Support work for Managers and Admins?",
    a: "Our 4-Tier RBAC architecture automatically flags internal tickets from Manager, Admin, and Super Admin accounts for accelerated SLA response and direct engineering escalation."
  }
];

// --- Mouse-Tracking Spotlight Glass Container ---
function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(34,211,238,0.15)"
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden transition-all duration-300 ${className}`}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

const Support = () => {
  const [copiedKey, setCopiedKey] = useState(null);
  const [openFaq, setOpenFaq] = useState(0);

  const handleCopy = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const contactInfo = [
    {
      key: "phone",
      icon: <Phone size={20} className="text-cyan-400" />,
      iconBg: "bg-cyan-500/10 border-cyan-500/25",
      glow: "rgba(34,211,238,0.16)",
      title: "Direct Enterprise Line",
      detail: "8050480504",
      sub: "Mon–Sat, 9:00 AM – 6:00 PM IST",
      copyable: true,
      href: "tel:8050480504"
    },
    {
      key: "email",
      icon: <Mail size={20} className="text-fuchsia-400" />,
      iconBg: "bg-fuchsia-500/10 border-fuchsia-500/25",
      glow: "rgba(217,70,239,0.16)",
      title: "Email Concierge",
      detail: "support@hpsolutions.com",
      sub: "24/7 Priority Response SLA",
      copyable: true,
      href: "mailto:support@hpsolutions.com"
    },
    {
      key: "office",
      icon: <MapPin size={20} className="text-emerald-400" />,
      iconBg: "bg-emerald-500/10 border-emerald-500/25",
      glow: "rgba(52,211,153,0.16)",
      title: "Headquarters",
      detail: "Ahmedabad, Gujarat",
      sub: "Main Operations Hub, India",
      copyable: false
    }
  ];

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
      {/* Subtle Ambient Background Orbs & Architectural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-fuchsia-600/10 rounded-full blur-[160px]" />
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-6xl mx-auto pt-8 px-4 pb-20 space-y-8"
      >
        {/* Hero Header Banner */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(34,211,238,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-8 sm:p-10 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.75)] text-center"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.26em] mb-4">
              <Headphones size={12} /> 24/7 Enterprise Concierge
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tighter text-white mb-4">
              HOW CAN WE{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400">
                HELP YOU?
              </span>
            </h1>
            <p className="text-white/50 max-w-2xl mx-auto text-sm sm:text-base font-medium leading-relaxed">
              Need technical assistance, live order tracking, or billing help? Our Gemini-powered ServiceBot AI and dedicated engineering desk are always on standby.
            </p>
          </SpotlightCard>
        </motion.div>

        {/* Main Support Grid */}
        <div className="grid lg:grid-cols-12 gap-6">
          {/* Left Column: Direct Contact Channels & Priority SLA */}
          <motion.div variants={fadeUp} className="lg:col-span-5 space-y-5">
            {contactInfo.map((item) => (
              <SpotlightCard
                key={item.key}
                glowColor={item.glow}
                className="bg-[#080B14]/85 backdrop-blur-2xl p-6 rounded-3xl border border-white/[0.08] hover:border-white/20 hover:-translate-y-0.5 group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div
                      className={`w-12 h-12 rounded-2xl border ${item.iconBg} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300`}
                    >
                      {item.icon}
                    </div>
                    <div>
                      <h3 className="text-[11px] font-mono font-bold uppercase tracking-widest text-white/45">
                        {item.title}
                      </h3>
                      {item.href ? (
                        <a
                          href={item.href}
                          className="text-lg font-black text-white hover:text-cyan-300 transition-colors mt-1 block break-all"
                        >
                          {item.detail}
                        </a>
                      ) : (
                        <p className="text-lg font-black text-white mt-1">
                          {item.detail}
                        </p>
                      )}
                      <p className="text-xs text-white/40 mt-1 font-medium flex items-center gap-1.5">
                        <Clock size={12} className="text-white/30" />
                        {item.sub}
                      </p>
                    </div>
                  </div>

                  {item.copyable && (
                    <button
                      onClick={() => handleCopy(item.detail, item.key)}
                      title="Copy to clipboard"
                      className="p-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.1] border border-white/10 text-white/60 hover:text-cyan-300 transition-all shrink-0"
                    >
                      {copiedKey === item.key ? (
                        <Check size={16} className="text-emerald-400" />
                      ) : (
                        <Copy size={16} />
                      )}
                    </button>
                  )}
                </div>
              </SpotlightCard>
            ))}

            {/* Priority RBAC Support Card */}
            <SpotlightCard
              glowColor="rgba(52,211,153,0.16)"
              className="bg-gradient-to-br from-cyan-950/50 via-[#080B14] to-fuchsia-950/40 p-6 rounded-3xl border border-cyan-400/25 shadow-xl"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-emerald-300 block">
                    4-Tier RBAC SLA
                  </span>
                  <h3 className="font-black text-lg text-white tracking-tight">
                    Priority Support
                  </h3>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-white/60 leading-relaxed font-medium">
                As part of our Role-Based Access architecture, verified Managers and Admins automatically receive priority technical routing for internal operational escalations.
              </p>
            </SpotlightCard>
          </motion.div>

          {/* Right Column: Talk to ServiceBot AI Stage */}
          <motion.div variants={fadeUp} className="lg:col-span-7 flex">
            <SpotlightCard
              glowColor="rgba(217,70,239,0.16)"
              className="w-full bg-[#080B14]/85 backdrop-blur-2xl rounded-[2rem] p-8 sm:p-10 border border-white/[0.09] flex flex-col items-center justify-center text-center shadow-2xl"
            >
              {/* Animated AI Orb */}
              <div className="relative mb-7">
                <motion.div
                  animate={{ scale: [1, 1.12, 1], opacity: [0.35, 0.65, 0.35] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute -inset-4 rounded-full bg-gradient-to-r from-cyan-400 to-fuchsia-500 blur-2xl"
                />
                <div className="relative w-24 h-24 rounded-3xl bg-[#0B101D] border border-cyan-400/40 flex items-center justify-center shadow-[0_0_40px_rgba(34,211,238,0.25)]">
                  <Bot size={42} className="text-cyan-300" />
                  <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-emerald-400 border-2 border-[#080B14] animate-pulse shadow-[0_0_10px_#34d399]" />
                </div>
              </div>

              <span className="text-[10px] font-mono font-bold uppercase tracking-[0.28em] text-fuchsia-300 mb-2">
                Autonomous AI Assistant
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 tracking-tight">
                Talk to ServiceBot AI
              </h2>
              <p className="text-white/50 mb-8 max-w-md text-sm sm:text-base font-medium leading-relaxed">
                Synced directly with your live workspace. Get instant answers on order status, active coupons, invoices, and service details in{" "}
                <span className="text-white font-bold">English, Hindi, & Gujarati</span>.
              </p>

              {/* Feature Pills */}
              <div className="flex flex-wrap justify-center gap-3 mb-9">
                <div className="px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-xs font-bold text-cyan-200 flex items-center gap-2">
                  <Zap size={14} className="text-amber-400" /> Sub-Second Response
                </div>
                <div className="px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-xs font-bold text-fuchsia-200 flex items-center gap-2">
                  <MessageSquare size={14} className="text-fuchsia-400" /> Live Order Context
                </div>
                <div className="px-4 py-2.5 bg-white/[0.04] border border-white/10 rounded-xl text-xs font-bold text-emerald-200 flex items-center gap-2">
                  <Globe size={14} className="text-emerald-400" /> 3 Languages
                </div>
              </div>

              {/* Callout Strip */}
              <div className="p-4 sm:px-6 bg-cyan-500/10 rounded-2xl border border-cyan-400/25 flex items-center gap-3 shadow-[0_0_30px_rgba(34,211,238,0.1)]">
                <Sparkles className="text-cyan-300 shrink-0 animate-pulse" size={20} />
                <p className="text-xs sm:text-sm text-cyan-100 font-bold text-left">
                  Click the glowing <span className="text-cyan-300 uppercase tracking-wider">AI Concierge</span> pill on the bottom right to start chatting.
                </p>
              </div>
            </SpotlightCard>
          </motion.div>
        </div>

        {/* Interactive FAQ Accordion */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(34,211,238,0.12)"
            className="bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.08] shadow-xl"
          >
            <div className="mb-6">
              <p className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-cyan-400 mb-1">
                Knowledge Base
              </p>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                Frequently Asked Questions
              </h2>
            </div>

            <div className="space-y-3">
              {FAQS.map((faq, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-2xl border transition-all duration-300 ${
                      isOpen
                        ? "bg-white/[0.04] border-cyan-400/35"
                        : "bg-white/[0.02] border-white/[0.06] hover:border-white/15"
                    }`}
                  >
                    <button
                      onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left"
                    >
                      <span className="font-bold text-sm sm:text-base text-white">
                        {faq.q}
                      </span>
                      <ChevronDown
                        size={18}
                        className={`text-cyan-400 shrink-0 transition-transform duration-300 ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    <AnimatePresence>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25 }}
                          className="overflow-hidden"
                        >
                          <p className="px-5 pb-5 text-xs sm:text-sm text-white/55 font-medium leading-relaxed">
                            {faq.a}
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </SpotlightCard>
        </motion.div>
      </motion.div>

      <Chatbot />
    </div>
  );
};

export default Support;