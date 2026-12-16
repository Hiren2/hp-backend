import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, Sparkles, X } from "lucide-react";

export default function Toast({ message, type = "info", duration = 3200 }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (message) {
      setVisible(true);
      const timer = setTimeout(() => {
        setVisible(false);
      }, duration);
      return () => clearTimeout(timer);
    } else {
      setVisible(false);
    }
  }, [message, duration]);

  const styles = {
    success: {
      border: "border-emerald-400/40",
      glow: "shadow-[0_20px_60px_rgba(16,185,129,0.28)]",
      iconWrap: "bg-emerald-500/15 border-emerald-400/35 text-emerald-300",
      bar: "from-emerald-400 via-cyan-300 to-emerald-500",
      label: "Success",
      labelColor: "text-emerald-300",
      icon: <CheckCircle2 size={18} />
    },
    error: {
      border: "border-rose-500/45",
      glow: "shadow-[0_20px_60px_rgba(244,63,94,0.3)]",
      iconWrap: "bg-rose-500/15 border-rose-400/35 text-rose-300",
      bar: "from-rose-500 via-pink-400 to-rose-600",
      label: "Alert",
      labelColor: "text-rose-300",
      icon: <XCircle size={18} />
    },
    info: {
      border: "border-cyan-400/40",
      glow: "shadow-[0_20px_60px_rgba(34,211,238,0.28)]",
      iconWrap: "bg-cyan-500/15 border-cyan-400/35 text-cyan-300",
      bar: "from-cyan-400 via-white to-fuchsia-400",
      label: "Notice",
      labelColor: "text-cyan-300",
      icon: <Sparkles size={18} />
    }
  };

  const config = styles[type] || styles.info;

  return (
    <div className="fixed top-5 right-4 left-4 sm:left-auto sm:right-6 z-[9999] pointer-events-none flex justify-end">
      <AnimatePresence>
        {message && visible && (
          <motion.div
            key={message}
            initial={{ opacity: 0, y: -24, scale: 0.92, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: -16, scale: 0.94, filter: "blur(6px)" }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className={`pointer-events-auto relative overflow-hidden w-full sm:w-auto sm:min-w-[330px] sm:max-w-[420px] bg-[#080B14]/95 backdrop-blur-2xl rounded-2xl border ${config.border} ${config.glow}`}
          >
            {/* Subtle Top Shimmer Line */}
            <div
              className={`absolute top-0 left-0 w-full h-[1.5px] bg-gradient-to-r ${config.bar} opacity-80`}
            />

            <div className="flex items-center gap-3.5 px-4 py-3.5">
              <div
                className={`p-2 rounded-xl border shrink-0 ${config.iconWrap}`}
              >
                {config.icon}
              </div>

              <div className="flex-1 min-w-0 pr-2">
                <p
                  className={`text-[9px] font-mono font-black uppercase tracking-[0.25em] leading-none mb-1 ${config.labelColor}`}
                >
                  {config.label}
                </p>
                <p className="font-bold text-xs sm:text-sm text-white leading-snug break-words">
                  {message}
                </p>
              </div>

              <button
                onClick={() => setVisible(false)}
                className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.12] text-white/45 hover:text-white transition-colors shrink-0"
                aria-label="Close notification"
              >
                <X size={14} />
              </button>
            </div>

            {/* Auto-Draining Neon Progress Bar */}
            <motion.div
              initial={{ scaleX: 1 }}
              animate={{ scaleX: 0 }}
              transition={{ duration: duration / 1000, ease: "linear" }}
              style={{ transformOrigin: "left" }}
              className={`h-[2.5px] w-full bg-gradient-to-r ${config.bar}`}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}