import React, { useState } from "react";
import { motion } from "framer-motion";
import api from "../api/api";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";
import useToast from "../components/useToast";

import {
  Mail,
  Calendar,
  ShieldCheck,
  ArrowLeft,
  Sparkles,
  Lock,
  ArrowRight
} from "lucide-react";

// --- Mouse-Tracking Spotlight Glass Container ---
function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(34,211,238,0.16)"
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
          background: `radial-gradient(400px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export default function ForgotPassword() {
  const nav = useNavigate();
  const { toast, showToast } = useToast();

  const [email, setEmail] = useState("");
  const [dob, setDob] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      const normalizedEmail = email.trim().toLowerCase();
      const res = await api.post("/auth/verify-dob", {
        email: normalizedEmail,
        dob
      });

      const resetToken = res.data?.resetToken;
      if (!resetToken) {
        showToast("Verification session could not be created", "error");
        return;
      }

      showToast("Verified — set new password", "success");

      setTimeout(
        () =>
          nav("/reset-password", {
            state: { email: normalizedEmail, resetToken }
          }),
        800
      );
    } catch (err) {
      showToast(
        err.response?.data?.message || "Verification failed",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden flex flex-col justify-between selection:bg-cyan-500/40 selection:text-cyan-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Architectural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_20%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-15%] left-[-10%] w-[45vw] h-[45vw] bg-cyan-600/12 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[45vw] h-[45vw] bg-fuchsia-600/12 rounded-full blur-[160px]" />
      </div>

      {/* Main Split Content */}
      <div className="relative z-10 flex-1 grid md:grid-cols-2 max-w-7xl w-full mx-auto px-4 sm:px-8 py-10 items-center gap-10">
        {/* Left Brand & Security Showcase */}
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="hidden md:flex flex-col justify-center pr-6 lg:pr-14 space-y-8"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] w-fit">
            <Sparkles size={12} /> Security Protocol :: Step 01
          </div>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-cyan-400/20 to-fuchsia-500/20 border border-cyan-400/35 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-[0_0_35px_rgba(34,211,238,0.2)]">
              HP
            </div>
            <div>
              <h1 className="text-4xl lg:text-5xl font-black tracking-tighter text-white leading-none">
                IDENTITY{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400">
                  VAULT.
                </span>
              </h1>
              <p className="text-xs font-mono text-white/40 uppercase tracking-[0.2em] mt-1.5">
                H&P Enterprise Recovery
              </p>
            </div>
          </div>

          <div className="w-28 h-28 bg-gradient-to-br from-cyan-500/15 via-[#0B101D] to-fuchsia-500/15 rounded-[2rem] flex items-center justify-center border border-white/[0.12] shadow-[0_0_50px_rgba(34,211,238,0.18)]">
            <ShieldCheck
              size={54}
              className="text-cyan-300 drop-shadow-[0_0_15px_rgba(34,211,238,0.5)]"
            />
          </div>

          <p className="text-white/55 text-base lg:text-lg font-medium leading-relaxed max-w-md">
            Verify your identity using your registered email and date of birth.
            This zero-trust check ensures only you can reset your account credentials.
          </p>

          <div className="flex items-center gap-3 text-xs font-mono text-emerald-300/80 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 rounded-xl w-fit">
            <Lock size={14} />
            <span>End-to-End Encrypted Verification</span>
          </div>
        </motion.div>

        {/* Right Verification Glass Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center justify-center w-full"
        >
          <SpotlightCard
            glowColor="rgba(34,211,238,0.16)"
            className="w-full max-w-md bg-[#080B14]/90 backdrop-blur-3xl p-8 sm:p-10 rounded-[2rem] shadow-[0_25px_90px_rgba(0,0,0,0.85)] border border-white/[0.1]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />

            <button
              type="button"
              onClick={() => nav("/login")}
              className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-white/45 hover:text-cyan-300 transition-colors mb-7 group"
            >
              <ArrowLeft
                size={15}
                className="group-hover:-translate-x-1 transition-transform"
              />
              Back to Login
            </button>

            <div className="text-center mb-8">
              <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-300 mx-auto mb-4 md:hidden">
                <ShieldCheck size={24} />
              </div>
              <h2 className="text-3xl font-black text-white tracking-tight">
                Verify Account
              </h2>
              <p className="text-white/45 mt-1.5 text-sm font-medium">
                Enter your registered details to continue
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <InputField
                label="Email Address"
                icon={Mail}
                type="email"
                placeholder="admin@hpsolutions.com"
                value={email}
                onChange={(v) => setEmail(v)}
              />

              <InputField
                label="Date of Birth"
                icon={Calendar}
                type="date"
                value={dob}
                onChange={(v) => setDob(v)}
              />

              <motion.button
                whileHover={{ scale: loading ? 1 : 1.01 }}
                whileTap={{ scale: loading ? 1 : 0.97 }}
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 text-black font-black text-xs uppercase tracking-widest py-4 rounded-xl shadow-[0_0_30px_rgba(34,211,238,0.28)] hover:shadow-[0_0_45px_rgba(217,70,239,0.4)] transition-all duration-300 disabled:opacity-50 mt-6"
              >
                {loading ? (
                  <>
                    <span className="animate-spin h-4 w-4 border-2 border-black/30 border-t-black rounded-full" />
                    Verifying...
                  </>
                ) : (
                  <>
                    Verify Identity <ArrowRight size={15} />
                  </>
                )}
              </motion.button>
            </form>

            <p className="text-xs text-center mt-8 text-white/45 font-medium">
              Remember your password?{" "}
              <span
                onClick={() => nav("/login")}
                className="text-cyan-300 font-bold hover:text-cyan-200 hover:underline cursor-pointer transition-colors"
              >
                Sign In
              </span>
            </p>
          </SpotlightCard>
        </motion.div>
      </div>

      {/* Clean Obsidian Footer */}
      <footer className="relative z-10 bg-black/50 backdrop-blur-xl border-t border-white/[0.07] py-5 px-4 text-center text-xs text-white/40 font-medium">
        <p>© {new Date().getFullYear()} H&P Solutions. All rights reserved.</p>
        <div className="flex flex-wrap justify-center items-center gap-x-5 gap-y-1.5 mt-2">
          <span className="hover:text-cyan-300 cursor-pointer transition-colors">
            Privacy Policy
          </span>
          <span className="hover:text-cyan-300 cursor-pointer transition-colors">
            Terms of Service
          </span>
          <span className="hidden sm:inline text-white/15">|</span>
          <span className="text-white/50 font-mono">
            Support: support@hpsolutions.com
          </span>
        </div>
      </footer>
    </div>
  );
}

function InputField({ label, icon: Icon, type, placeholder, value, onChange }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
          {label}
        </label>
      )}
      <div className="relative group">
        <Icon
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors z-10 pointer-events-none"
        />
        <input
          type={type}
          required
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-black/60 border border-white/10 pl-11 pr-4 py-3.5 rounded-xl focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-semibold text-white placeholder-white/25 [color-scheme:dark]"
        />
      </div>
    </div>
  );
}