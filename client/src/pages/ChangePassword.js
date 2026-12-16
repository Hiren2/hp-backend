import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import api from "../utils/api";
import useToast from "../components/useToast";
import Toast from "../components/Toast";
import {
  Lock,
  ShieldCheck,
  KeyRound,
  Eye,
  EyeOff,
  ShieldAlert,
  CheckCircle2,
  Zap,
  Sparkles,
  Loader2
} from "lucide-react";

// --- Mouse-Tracking Spotlight Glass Container ---
function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(34,211,238,0.14)"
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
          background: `radial-gradient(460px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export default function ChangePassword() {
  const { toast, showToast } = useToast();

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: ""
  });

  const [showPwd, setShowPwd] = useState({
    current: false,
    new: false,
    confirm: false
  });
  const [loading, setLoading] = useState(false);
  const [strength, setStrength] = useState(0);

  useEffect(() => {
    let score = 0;
    const pwd = passwords.newPassword;
    if (pwd.length > 5) score += 1;
    if (pwd.length > 8) score += 1;
    if (/[A-Z]/.test(pwd)) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd)) score += 1;
    setStrength(Math.min(5, score));
  }, [passwords.newPassword]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (passwords.newPassword !== passwords.confirmPassword) {
      return showToast("New passwords do not match!", "error");
    }

    if (passwords.newPassword.length < 6) {
      return showToast("Password must be at least 6 characters long", "error");
    }

    setLoading(true);
    try {
      await api.put("/auth/change-password", {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword
      });

      showToast("Security Credentials Updated Successfully!", "success");
      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
      });
      setStrength(0);
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to update password",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const strengthColors = [
    "bg-white/10",
    "bg-rose-500 shadow-[0_0_10px_#f43f5e]",
    "bg-amber-500 shadow-[0_0_10px_#f59e0b]",
    "bg-yellow-400 shadow-[0_0_10px_#facc15]",
    "bg-cyan-400 shadow-[0_0_10px_#22d3ee]",
    "bg-emerald-400 shadow-[0_0_12px_#34d399]"
  ];
  const strengthLabels = [
    "Enter Password",
    "Very Weak",
    "Weak",
    "Fair",
    "Strong",
    "Enterprise Grade"
  ];

  const isDisabled =
    loading ||
    passwords.newPassword !== passwords.confirmPassword ||
    passwords.newPassword.length < 6;

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Architectural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-fuchsia-600/10 rounded-full blur-[160px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-6xl mx-auto pt-8 px-4 pb-16"
      >
        <SpotlightCard
          glowColor="rgba(34,211,238,0.14)"
          className="bg-[#080B14]/90 backdrop-blur-3xl rounded-[2.25rem] shadow-[0_25px_90px_rgba(0,0,0,0.85)] border border-white/[0.1] overflow-hidden"
        >
          {/* Top Neon Accent Line */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 z-30" />

          <div className="flex flex-col lg:flex-row">
            {/* Left Security Vault Panel */}
            <div className="lg:w-5/12 bg-gradient-to-br from-[#0B1328] via-[#090D1A] to-[#1A0926] p-8 sm:p-10 relative overflow-hidden flex flex-col justify-center border-b lg:border-b-0 lg:border-r border-white/[0.08]">
              <div className="absolute -top-16 -right-16 w-60 h-60 bg-cyan-500/15 rounded-full blur-[80px] pointer-events-none" />
              <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-fuchsia-500/15 rounded-full blur-[80px] pointer-events-none" />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.22em] mb-6">
                  <Sparkles size={11} /> Zero-Trust Vault
                </div>

                <div className="w-16 h-16 bg-emerald-500/15 backdrop-blur-md rounded-2xl flex items-center justify-center mb-6 border border-emerald-400/35 shadow-[0_0_30px_rgba(52,211,153,0.2)]">
                  <ShieldCheck size={34} className="text-emerald-300" />
                </div>

                <h2 className="text-3xl sm:text-4xl font-black mb-4 tracking-tighter leading-tight text-white">
                  ENTERPRISE{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400">
                    SECURITY.
                  </span>
                </h2>
                <p className="text-white/55 font-medium mb-8 text-sm leading-relaxed">
                  Protecting your administrative access is critical. Rotate your security credentials regularly to maintain platform integrity.
                </p>

                <div className="space-y-3.5">
                  <div className="flex items-start gap-3 bg-white/[0.03] p-4 rounded-2xl border border-white/[0.08]">
                    <CheckCircle2
                      size={18}
                      className="text-emerald-400 mt-0.5 shrink-0"
                    />
                    <p className="text-xs font-medium text-white/70 leading-relaxed">
                      Use at least 8 characters with uppercase letters, numbers, and special symbols.
                    </p>
                  </div>
                  <div className="flex items-start gap-3 bg-white/[0.03] p-4 rounded-2xl border border-white/[0.08]">
                    <ShieldAlert
                      size={18}
                      className="text-amber-400 mt-0.5 shrink-0"
                    />
                    <p className="text-xs font-medium text-white/70 leading-relaxed">
                      Never reuse passwords from other internal or external applications.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Form Panel */}
            <div className="lg:w-7/12 p-8 sm:p-12 flex flex-col justify-center bg-black/30">
              <div className="mb-8">
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
                  Change Password{" "}
                  <Zap size={22} className="text-cyan-400 fill-cyan-400/20" />
                </h1>
                <p className="text-white/45 text-sm mt-1.5 font-medium">
                  Verify your current authorization key to set a new password.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Current Password */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-[0.2em] mb-2 ml-1">
                    Current Authorization Key
                  </label>
                  <div className="relative group">
                    <Lock
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                      size={18}
                    />
                    <input
                      type={showPwd.current ? "text" : "password"}
                      required
                      value={passwords.currentPassword}
                      onChange={(e) =>
                        setPasswords({
                          ...passwords,
                          currentPassword: e.target.value
                        })
                      }
                      className="password-input w-full pl-12 pr-12 py-3.5 rounded-xl bg-[#080B14] border border-white/10 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-bold text-white placeholder-white/25"
                      placeholder="Enter current password"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPwd({ ...showPwd, current: !showPwd.current })
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35 hover:text-cyan-300 transition-colors"
                    >
                      {showPwd.current ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="h-px w-full bg-gradient-to-r from-transparent via-white/10 to-transparent" />

                {/* New Password */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-[0.2em] mb-2 ml-1">
                    New Security Key
                  </label>
                  <div className="relative group mb-3">
                    <KeyRound
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                      size={18}
                    />
                    <input
                      type={showPwd.new ? "text" : "password"}
                      required
                      value={passwords.newPassword}
                      onChange={(e) =>
                        setPasswords({
                          ...passwords,
                          newPassword: e.target.value
                        })
                      }
                      className="password-input w-full pl-12 pr-12 py-3.5 rounded-xl bg-[#080B14] border border-white/10 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-bold text-white placeholder-white/25"
                      placeholder="Create new password"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPwd({ ...showPwd, new: !showPwd.new })
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35 hover:text-cyan-300 transition-colors"
                    >
                      {showPwd.new ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>

                  {/* Strength Meter */}
                  {passwords.newPassword.length > 0 && (
                    <div className="px-1 mt-2">
                      <div className="flex gap-1.5 h-1.5 mb-2 w-full">
                        {[1, 2, 3, 4, 5].map((index) => (
                          <div
                            key={index}
                            className={`h-full flex-1 rounded-full transition-all duration-500 ${
                              index <= strength
                                ? strengthColors[strength]
                                : "bg-white/10"
                            }`}
                          />
                        ))}
                      </div>
                      <p
                        className={`text-[10px] font-mono font-bold text-right uppercase tracking-widest ${
                          strength < 3
                            ? "text-rose-400"
                            : strength < 5
                            ? "text-cyan-300"
                            : "text-emerald-400"
                        }`}
                      >
                        {strengthLabels[strength]}
                      </p>
                    </div>
                  )}
                </div>

                {/* Confirm Password */}
                <div>
                  <label className="block text-[10px] font-mono font-bold text-white/50 uppercase tracking-[0.2em] mb-2 ml-1">
                    Confirm New Key
                  </label>
                  <div className="relative group">
                    <KeyRound
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                      size={18}
                    />
                    <input
                      type={showPwd.confirm ? "text" : "password"}
                      required
                      value={passwords.confirmPassword}
                      onChange={(e) =>
                        setPasswords({
                          ...passwords,
                          confirmPassword: e.target.value
                        })
                      }
                      className="password-input w-full pl-12 pr-12 py-3.5 rounded-xl bg-[#080B14] border border-white/10 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-bold text-white placeholder-white/25"
                      placeholder="Confirm new password"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowPwd({ ...showPwd, confirm: !showPwd.confirm })
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35 hover:text-cyan-300 transition-colors"
                    >
                      {showPwd.confirm ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                  {passwords.confirmPassword.length > 0 &&
                    passwords.newPassword !== passwords.confirmPassword && (
                      <p className="text-[11px] text-rose-400 font-bold mt-2 ml-1">
                        Passwords do not match
                      </p>
                    )}
                </div>

                <motion.button
                  whileHover={{ scale: isDisabled ? 1 : 1.02 }}
                  whileTap={{ scale: isDisabled ? 1 : 0.97 }}
                  type="submit"
                  disabled={isDisabled}
                  className="w-full py-4 mt-4 bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 text-black font-black uppercase tracking-widest rounded-2xl shadow-[0_0_35px_rgba(34,211,238,0.3)] hover:shadow-[0_0_50px_rgba(217,70,239,0.45)] transition-all disabled:opacity-40 disabled:shadow-none flex items-center justify-center gap-2.5 text-xs"
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Updating
                      Protocol...
                    </>
                  ) : (
                    <>
                      <ShieldCheck size={17} /> Update Security Protocol
                    </>
                  )}
                </motion.button>
              </form>
            </div>
          </div>
        </SpotlightCard>
      </motion.div>
    </div>
  );
}