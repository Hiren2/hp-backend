import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../api/api";
import Toast from "../components/Toast";
import useToast from "../components/useToast";
import {
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowLeft,
  Sparkles,
  ArrowRight,
  KeyRound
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

export default function ResetPassword() {
  const { state } = useLocation();
  const nav = useNavigate();
  const { toast, showToast } = useToast();

  const email = state?.email;
  const resetToken = state?.resetToken;

  const [pw, setPw] = useState("");
  const [cpw, setCpw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showCpw, setShowCpw] = useState(false);
  const [loading, setLoading] = useState(false);

  // Guard: direct URL access without verified DOB session redirects back to Step 01
  useEffect(() => {
    if (!email || !resetToken) {
      nav("/forgot-password", { replace: true });
    }
  }, [email, resetToken, nav]);

  if (!email || !resetToken) return null;

  const submit = async (e) => {
    e.preventDefault();

    if (pw.length < 6) {
      showToast("Password must be at least 6 characters", "error");
      return;
    }

    if (pw !== cpw) {
      showToast("Passwords do not match", "error");
      return;
    }

    try {
      setLoading(true);
      await api.post("/auth/reset-password", {
        email,
        newPassword: pw,
        resetToken
      });

      showToast("Password updated successfully", "success");
      setTimeout(() => nav("/login", { replace: true }), 900);
    } catch (err) {
      const status = err.response?.status;
      showToast(
        err.response?.data?.message || "Password reset failed",
        "error"
      );

      if (status === 401) {
        setTimeout(() => nav("/forgot-password", { replace: true }), 1500);
      }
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
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] w-fit">
            <Sparkles size={12} /> Security Protocol :: Step 02
          </div>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-400/20 to-cyan-500/20 border border-emerald-400/35 rounded-2xl flex items-center justify-center text-white font-black text-2xl shadow-[0_0_35px_rgba(52,211,153,0.2)]">
              HP
            </div>
            <div>
              <h1 className="text-4xl lg:text-5xl font-black tracking-tighter text-white leading-none">
                NEW{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-cyan-300 to-fuchsia-400">
                  CREDENTIALS.
                </span>
              </h1>
              <p className="text-xs font-mono text-white/40 uppercase tracking-[0.2em] mt-1.5">
                H&P Enterprise Recovery
              </p>
            </div>
          </div>

          <div className="w-28 h-28 bg-gradient-to-br from-emerald-500/15 via-[#0B101D] to-cyan-500/15 rounded-[2rem] flex items-center justify-center border border-white/[0.12] shadow-[0_0_50px_rgba(52,211,153,0.18)]">
            <KeyRound
              size={50}
              className="text-emerald-300 drop-shadow-[0_0_15px_rgba(52,211,153,0.5)]"
            />
          </div>

          <p className="text-white/55 text-base lg:text-lg font-medium leading-relaxed max-w-md">
            Your identity has been verified. Set a strong new password for{" "}
            <span className="text-cyan-300 font-semibold">{email}</span>. This
            single-use reset session expires automatically after update.
          </p>

          <div className="flex items-center gap-3 text-xs font-mono text-emerald-300/80 bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 rounded-xl w-fit">
            <ShieldCheck size={14} />
            <span>Single-Use Signed Token Active</span>
          </div>
        </motion.div>

        {/* Right Reset Password Glass Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center justify-center w-full"
        >
          <SpotlightCard
            glowColor="rgba(52,211,153,0.16)"
            className="w-full max-w-md bg-[#080B14]/90 backdrop-blur-3xl p-8 sm:p-10 rounded-[2rem] shadow-[0_25px_90px_rgba(0,0,0,0.85)] border border-white/[0.1]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-400 via-cyan-400 to-fuchsia-500" />

            <button
              type="button"
              onClick={() => nav("/forgot-password")}
              className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-white/45 hover:text-cyan-300 transition-colors mb-7 group"
            >
              <ArrowLeft
                size={15}
                className="group-hover:-translate-x-1 transition-transform"
              />
              Back to Verification
            </button>

            <div className="text-center mb-8">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-300 mx-auto mb-4 md:hidden">
                <KeyRound size={22} />
              </div>
              <h2 className="text-3xl font-black text-white tracking-tight">
                Set New Password
              </h2>
              <p className="text-white/45 mt-1.5 text-sm font-medium truncate">
                {email}
              </p>
            </div>

            <form onSubmit={submit} className="space-y-5">
              <PasswordField
                label="New Password"
                placeholder="Min. 6 characters"
                value={pw}
                onChange={setPw}
                visible={showPw}
                onToggle={() => setShowPw((prev) => !prev)}
              />

              <PasswordField
                label="Confirm Password"
                placeholder="Re-enter new password"
                value={cpw}
                onChange={setCpw}
                visible={showCpw}
                onToggle={() => setShowCpw((prev) => !prev)}
              />

              <motion.button
                whileHover={{ scale: loading ? 1 : 1.01 }}
                whileTap={{ scale: loading ? 1 : 0.97 }}
                disabled={loading}
                className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-emerald-400 via-cyan-300 to-fuchsia-400 text-black font-black text-xs uppercase tracking-widest py-4 rounded-xl shadow-[0_0_30px_rgba(52,211,153,0.28)] hover:shadow-[0_0_45px_rgba(34,211,238,0.4)] transition-all duration-300 disabled:opacity-50 mt-6"
              >
                {loading ? (
                  <>
                    <span className="animate-spin h-4 w-4 border-2 border-black/30 border-t-black rounded-full" />
                    Updating...
                  </>
                ) : (
                  <>
                    Update Password <ArrowRight size={15} />
                  </>
                )}
              </motion.button>
            </form>

            <p className="text-xs text-center mt-8 text-white/45 font-medium">
              Back to{" "}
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

function PasswordField({
  label,
  placeholder,
  value,
  onChange,
  visible,
  onToggle
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
        {label}
      </label>
      <div className="relative group">
        <Lock
          size={17}
          className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors z-10 pointer-events-none"
        />
        <input
          type={visible ? "text" : "password"}
          required
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-black/60 border border-white/10 pl-11 pr-11 py-3.5 rounded-xl focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-semibold text-white placeholder-white/25"
        />
        <button
          type="button"
          onClick={onToggle}
          aria-label={visible ? "Hide password" : "Show password"}
          className="absolute right-3.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-cyan-300 transition-colors p-1"
        >
          {visible ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}