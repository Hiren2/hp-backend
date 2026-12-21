import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  User,
  Users,
  Shield,
  Key,
  Sparkles,
  ChevronDown,
  Check,
  ArrowRightLeft
} from "lucide-react";
import api from "../api/api";

const DEMO_ROLES = [
  {
    role: "user",
    label: "Client",
    desc: "Browse & place orders",
    shortcut: "Alt+1",
    email: "demo_user@hpsolutions.com",
    password: "demoPassword123",
    icon: User,
    dotClass: "bg-cyan-400 shadow-[0_0_8px_#22d3ee]",
    activeRowClass: "bg-cyan-500/15 border-cyan-400/40 text-cyan-200",
    activeChipClass: "bg-cyan-400 text-black shadow-[0_0_16px_rgba(34,211,238,0.4)]",
    iconColor: "text-cyan-300"
  },
  {
    role: "manager",
    label: "Manager",
    desc: "Approve & fulfill queue",
    shortcut: "Alt+2",
    email: "demo_manager@hpsolutions.com",
    password: "demoPassword123",
    icon: Users,
    dotClass: "bg-fuchsia-400 shadow-[0_0_8px_#e879f9]",
    activeRowClass: "bg-fuchsia-500/15 border-fuchsia-400/40 text-fuchsia-200",
    activeChipClass: "bg-fuchsia-400 text-black shadow-[0_0_16px_rgba(232,121,249,0.4)]",
    iconColor: "text-fuchsia-300"
  },
  {
    role: "admin",
    label: "Admin",
    desc: "Analytics & catalog control",
    shortcut: "Alt+3",
    email: "demo_admin@hpsolutions.com",
    password: "demoPassword123",
    icon: Shield,
    dotClass: "bg-emerald-400 shadow-[0_0_8px_#34d399]",
    activeRowClass: "bg-emerald-500/15 border-emerald-400/40 text-emerald-200",
    activeChipClass: "bg-emerald-400 text-black shadow-[0_0_16px_rgba(52,211,153,0.4)]",
    iconColor: "text-emerald-300"
  },
  {
    role: "superadmin",
    label: "SuperAdmin",
    desc: "Audit logs & RBAC deck",
    shortcut: "Alt+4",
    email: "demo_superadmin@hpsolutions.com",
    password: "demoPassword123",
    icon: Key,
    dotClass: "bg-rose-400 shadow-[0_0_8px_#fb7185]",
    activeRowClass: "bg-rose-500/15 border-rose-400/40 text-rose-200",
    activeChipClass: "bg-rose-400 text-black shadow-[0_0_16px_rgba(251,113,133,0.4)]",
    iconColor: "text-rose-300"
  }
];

export default function DemoRoleSwitcher({
  user: userProp = null,
  roleDisplay = "",
  variant = "header"
}) {
  const [open, setOpen] = useState(false);
  const [switchingRole, setSwitchingRole] = useState(null);
  const [error, setError] = useState("");
  const containerRef = useRef(null);
  const switchRef = useRef(null);

  let currentUser = userProp;
  if (!currentUser) {
    try {
      currentUser = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      currentUser = null;
    }
  }

  const isDemo = Boolean(currentUser?.isDemo);
  const currentRole = String(currentUser?.role || "").toLowerCase().trim();
  const activeMeta =
    DEMO_ROLES.find((item) => item.role === currentRole) || DEMO_ROLES[0];

  const handleSwitch = async (target) => {
    if (switchingRole) return;
    if (currentRole === target.role) {
      setOpen(false);
      return;
    }

    setError("");
    setSwitchingRole(target.role);

    try {
      const res = await api.post("/auth/login", {
        email: target.email,
        password: target.password
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));
      window.location.href = "/dashboard";
    } catch (err) {
      console.error("DEMO SWITCH ERROR:", err);
      setError(err.response?.data?.message || "Switch failed. Try again.");
      setSwitchingRole(null);
    }
  };

  switchRef.current = handleSwitch;

  useEffect(() => {
    if (!isDemo) return;

    const handleClickOutside = (e) => {
      if (
        variant === "header" &&
        containerRef.current &&
        !containerRef.current.contains(e.target)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        return;
      }

      if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
        const activeEl = document.activeElement;
        const isTyping =
          activeEl &&
          (activeEl.tagName === "INPUT" ||
            activeEl.tagName === "TEXTAREA" ||
            activeEl.tagName === "SELECT" ||
            activeEl.isContentEditable);
        if (isTyping) return;

        const keyIndex = Number(e.key) - 1;
        if (keyIndex >= 0 && keyIndex < DEMO_ROLES.length) {
          e.preventDefault();
          switchRef.current?.(DEMO_ROLES[keyIndex]);
        }
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDemo, variant]);

  if (!isDemo) return null;

  if (variant === "sidebar") {
    return (
      <div className="bg-white/[0.03] border border-white/[0.08] rounded-2xl p-3">
        <div className="flex items-center justify-between mb-2.5 px-0.5">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-amber-300">
            <ArrowRightLeft size={11} /> Wanna switch role?
          </span>
          <span className="text-[9px] font-mono uppercase tracking-widest text-white/35">
            Sandbox
          </span>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {DEMO_ROLES.map((item) => {
            const Icon = item.icon;
            const isActive = currentRole === item.role;
            const isLoading = switchingRole === item.role;

            return (
              <button
                key={item.role}
                type="button"
                disabled={Boolean(switchingRole)}
                onClick={() => handleSwitch(item)}
                className={`px-2.5 py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 ${
                  isActive
                    ? item.activeChipClass
                    : "bg-white/[0.04] text-white/65 border border-white/[0.06] hover:text-white hover:bg-white/[0.1]"
                }`}
              >
                {isLoading ? (
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <Icon size={12} />
                )}
                <span>{item.role === "superadmin" ? "Super" : item.label}</span>
              </button>
            );
          })}
        </div>

        {error && (
          <p className="mt-2 text-[10px] text-rose-400 font-medium text-center">
            {error}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="relative" ref={containerRef}>
      <button
        type="button"
        onClick={() => {
          setError("");
          setOpen((prev) => !prev);
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        title="Switch Sandbox Role (Alt+1 to Alt+4)"
        className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-[10px] font-mono font-bold uppercase tracking-widest transition-all duration-300 ${
          open
            ? "bg-cyan-500/15 border-cyan-400/50 text-white shadow-[0_0_20px_rgba(34,211,238,0.22)]"
            : "bg-white/[0.04] border-white/[0.1] text-cyan-300 hover:bg-cyan-500/10 hover:border-cyan-400/40 hover:text-white"
        }`}
      >
        {switchingRole ? (
          <span className="w-2.5 h-2.5 border-2 border-white/30 border-t-cyan-300 rounded-full animate-spin" />
        ) : (
          <span
            className={`w-1.5 h-1.5 rounded-full animate-pulse ${activeMeta.dotClass}`}
          />
        )}
        <span>{roleDisplay || activeMeta.label}</span>
        <ChevronDown
          size={12}
          className={`text-white/50 transition-transform duration-200 ${
            open ? "rotate-180 text-cyan-300" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.96, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 6, scale: 0.97, filter: "blur(6px)" }}
            transition={{ type: "spring", stiffness: 340, damping: 28 }}
            role="menu"
            className="absolute right-0 top-full mt-2.5 w-[276px] bg-[#080B14]/95 backdrop-blur-3xl rounded-2xl border border-white/15 shadow-[0_24px_80px_rgba(0,0,0,0.9)] overflow-hidden z-50"
          >
            <div className="h-[2px] w-full bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />

            <div className="px-4 py-3 border-b border-white/[0.07] bg-white/[0.02]">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-black text-white tracking-tight">
                  <Sparkles size={12} className="text-amber-300" />
                  Wanna switch role?
                </span>
                <span className="text-[9px] font-mono font-bold uppercase tracking-widest px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  Sandbox
                </span>
              </div>
              <p className="text-[10px] text-white/40 mt-0.5 font-medium">
                Instant 1-click view across all 4 RBAC tiers
              </p>
            </div>

            <div className="p-2 space-y-1">
              {DEMO_ROLES.map((item) => {
                const Icon = item.icon;
                const isActive = currentRole === item.role;
                const isLoading = switchingRole === item.role;

                return (
                  <button
                    key={item.role}
                    type="button"
                    role="menuitem"
                    disabled={Boolean(switchingRole)}
                    onClick={() => handleSwitch(item)}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border text-left transition-all disabled:opacity-50 ${
                      isActive
                        ? item.activeRowClass
                        : "bg-transparent border-transparent text-white/75 hover:bg-white/[0.05] hover:border-white/[0.08] hover:text-white"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center shrink-0 ${item.iconColor}`}
                      >
                        {isLoading ? (
                          <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <Icon size={14} />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-black tracking-tight leading-tight">
                          {item.label}
                        </p>
                        <p className="text-[10px] text-white/45 truncate mt-0.5">
                          {item.desc}
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isActive ? (
                        <Check size={14} className={item.iconColor} />
                      ) : (
                        <span className="hidden sm:inline-block text-[9px] font-mono text-white/30 bg-white/[0.04] border border-white/[0.08] px-1.5 py-0.5 rounded">
                          {item.shortcut}
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {error && (
              <div className="px-4 py-2 border-t border-rose-500/20 bg-rose-500/10 text-[10px] text-rose-300 font-medium">
                {error}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}