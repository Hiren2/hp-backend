import React from "react";
import { motion } from "framer-motion";

export default function GlobalLoader({ text = "Loading..." }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 px-4 select-none">
      {/* Dual-Orbit Neon Spinner */}
      <div className="relative w-16 h-16 flex items-center justify-center">
        {/* Ambient Glow */}
        <div className="absolute inset-0 rounded-full bg-cyan-500/20 blur-xl animate-pulse" />

        {/* Outer Cyan Ring */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
          className="absolute inset-0 rounded-full border-2 border-transparent border-t-cyan-400 border-r-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.35)]"
        />

        {/* Inner Fuchsia Counter-Rotating Ring */}
        <motion.div
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 1.8, ease: "linear" }}
          className="absolute inset-2 rounded-full border-2 border-transparent border-b-fuchsia-400 border-l-fuchsia-400/40"
        />

        {/* Pulsing Center Core */}
        <div className="w-2.5 h-2.5 rounded-full bg-gradient-to-tr from-cyan-300 to-fuchsia-400 shadow-[0_0_12px_#22d3ee] animate-pulse" />
      </div>

      {/* Frosted Glass Status Pill */}
      <div className="mt-6 inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-[#080B14]/80 border border-white/[0.08] backdrop-blur-xl shadow-lg">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
        <p className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-white/75">
          {text}
        </p>
      </div>
    </div>
  );
}