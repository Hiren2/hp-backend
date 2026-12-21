import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll
} from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination, Parallax } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

import {
  ShieldCheck,
  Cpu,
  Layers,
  ArrowRight,
  CheckCircle2,
  Zap,
  X,
  Code,
  LineChart,
  User,
  Users,
  Shield,
  Key,
  Database,
  Activity,
  Server,
  Globe,
  Terminal,
  Lock,
  Sparkles,
  GitBranch,
  Radio,
  GraduationCap,
  HeartPulse,
  Store,
  Building2,
  Play,
  Pause,
  MousePointer2,
  ShoppingCart,
  ChevronRight,
  LogIn,
  ClipboardCheck,
  Clock
} from "lucide-react";

const ROLE_THEMES = {
  cyan: {
    icon: "text-cyan-400/70 group-hover:text-cyan-300",
    border: "group-hover:border-cyan-400/40",
    glow: "from-cyan-500/15 via-cyan-500/5 to-transparent",
    laser: "bg-cyan-400 shadow-[0_0_20px_#22d3ee]",
    badge: "bg-cyan-500/10 text-cyan-300 border-cyan-500/30",
    dot: "bg-cyan-400"
  },
  fuchsia: {
    icon: "text-fuchsia-400/70 group-hover:text-fuchsia-300",
    border: "group-hover:border-fuchsia-400/40",
    glow: "from-fuchsia-500/15 via-fuchsia-500/5 to-transparent",
    laser: "bg-fuchsia-400 shadow-[0_0_20px_#e879f9]",
    badge: "bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/30",
    dot: "bg-fuchsia-400"
  },
  emerald: {
    icon: "text-emerald-400/70 group-hover:text-emerald-300",
    border: "group-hover:border-emerald-400/40",
    glow: "from-emerald-500/15 via-emerald-500/5 to-transparent",
    laser: "bg-emerald-400 shadow-[0_0_20px_#34d399]",
    badge: "bg-emerald-500/10 text-emerald-300 border-emerald-500/30",
    dot: "bg-emerald-400"
  },
  rose: {
    icon: "text-rose-400/70 group-hover:text-rose-300",
    border: "group-hover:border-rose-400/40",
    glow: "from-rose-500/15 via-rose-500/5 to-transparent",
    laser: "bg-rose-400 shadow-[0_0_20px_#fb7185]",
    badge: "bg-rose-500/10 text-rose-300 border-rose-500/30",
    dot: "bg-rose-400"
  },
  amber: {
    icon: "text-amber-400/70 group-hover:text-amber-300",
    border: "group-hover:border-amber-400/40",
    glow: "from-amber-500/15 via-amber-500/5 to-transparent",
    laser: "bg-amber-400 shadow-[0_0_20px_#fbbf24]",
    badge: "bg-amber-500/10 text-amber-300 border-amber-500/30",
    dot: "bg-amber-400"
  }
};

const MARQUEE_ITEMS = [
  "4-Tier RBAC Architecture",
  "Server-Side Coupon & GST Engine",
  "Google Gemini API + RegEx Fallback",
  "JWT Auth & Bcrypt Hashing",
  "MongoDB Aggregation Pipelines",
  "Isolated Sandbox Mode Switcher"
];

const VERIFICATION_STEPS = [
  {
    step: "STEP 01",
    role: "user",
    badge: "CLIENT FLOW",
    theme: "cyan",
    title: "Checkout, GST & Invoice",
    desc: "Add a service to cart, apply a category coupon, pick cascading Indian state/city fields, run a test payment, and inspect the generated PDF invoice.",
    cta: "Open Client Sandbox"
  },
  {
    step: "STEP 02",
    role: "manager",
    badge: "OPS APPROVAL",
    theme: "fuchsia",
    title: "Role-Scoped Approvals",
    desc: "Switch to Manager in one click, inspect the incoming order queue, approve or update statuses, and verify restricted admin endpoints stay blocked.",
    cta: "Open Manager Sandbox"
  },
  {
    step: "STEP 03",
    role: "superadmin",
    badge: "GOVERNANCE",
    theme: "rose",
    title: "Audit Logs & Demo Modes",
    desc: "Review centralized MongoDB audit records, test the demo-only white-label mode switcher (Marketplace / Hospital / School), and reset sandbox records safely.",
    cta: "Open SuperAdmin Sandbox"
  }
];

const floatAnim = {
  y: [0, -12, 0],
  transition: { duration: 6, repeat: Infinity, ease: "easeInOut" }
};

const floatReverse = {
  y: [0, 12, 0],
  transition: { duration: 5, repeat: Infinity, ease: "easeInOut" }
};

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const onChange = (e) => setIsDesktop(e.matches);
    setIsDesktop(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return isDesktop;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = (e) => setReduced(e.matches);
    setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  return reduced;
}

function ScrollScene({ children, className = "", id }) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.05 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

// Desktop-only constellation canvas (disabled on mobile & reduced-motion)
function LiveConstellationCanvas({ enabled }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    if (!enabled) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let frameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);
    const mouse = { x: -1000, y: -1000, radius: 170 };

    const createParticles = (w, h) => {
      const count = Math.min(60, Math.floor((w * h) / 21000));
      return Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 1.5 + 0.7,
        hue: Math.random() > 0.5 ? "34, 211, 238" : "217, 70, 239"
      }));
    };

    let particles = createParticles(width, height);
    const onResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      particles = createParticles(width, height);
    };
    const onMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };
    const onLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        let alpha = 0.34;
        const dxM = mouse.x - p.x;
        const dyM = mouse.y - p.y;
        const distM = Math.hypot(dxM, dyM);
        if (distM < mouse.radius) {
          const force = (mouse.radius - distM) / mouse.radius;
          p.x -= dxM * force * 0.015;
          p.y -= dyM * force * 0.015;
          alpha = 0.85;
          ctx.beginPath();
          ctx.strokeStyle = `rgba(34, 211, 238, ${force * 0.32})`;
          ctx.lineWidth = 0.8;
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(mouse.x, mouse.y);
          ctx.stroke();
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 125) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255,255,255,${(1 - dist / 125) * 0.07})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }
      frameId = requestAnimationFrame(render);
    };

    render();
    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseleave", onLeave);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none opacity-70"
    />
  );
}

// Desktop-only subtle cursor glow
function LuxuryCursorLayer({ enabled }) {
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });

  useEffect(() => {
    if (!enabled) return;
    const onMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [enabled, mouseX, mouseY]);

  if (!enabled) return null;
  return (
    <div className="fixed inset-0 z-[5] pointer-events-none overflow-hidden">
      <motion.div
        style={{ x: smoothX, y: smoothY }}
        className="fixed -top-[220px] -left-[220px] w-[440px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.11)_0%,rgba(217,70,239,0.05)_40%,transparent_72%)] blur-2xl"
      />
    </div>
  );
}

function MagneticButton({ children, onClick, className = "" }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 16 });
  const springY = useSpring(y, { stiffness: 220, damping: 16 });

  const handleMouseMove = (e) => {
    if (!ref.current || window.innerWidth < 768) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.2);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.2);
  };

  return (
    <motion.button
      type="button"
      ref={ref}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.96 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.button>
  );
}

function Tilt3DStage({ children, className = "" }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [12, -12]), {
    stiffness: 140,
    damping: 18
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-14, 14]), {
    stiffness: 140,
    damping: 18
  });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => {
        x.set(0);
        y.set(0);
      }}
      className={`perspective-1000 ${className}`}
    >
      <motion.div
        style={{ rotateX, rotateY }}
        className="preserve-3d w-full flex justify-center items-center"
      >
        {children}
      </motion.div>
    </div>
  );
}

function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(34,211,238,0.16)"
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (window.innerWidth < 768) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={`relative overflow-hidden transition-colors duration-300 w-full min-w-0 ${className}`}
    >
      <div
        className="hidden md:block pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10 w-full min-w-0">{children}</div>
    </div>
  );
}

// --- Auto-Playing 4-Role Product Walkthrough (Illustrative Preview) ---
function InteractiveProductMovie({ onOpenDemo, onSignIn, isDesktop }) {
  const stageRef = useRef(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "center center"]
  });

  const rotateX = useSpring(useTransform(scrollYProgress, [0, 1], [10, 0]), {
    stiffness: 120,
    damping: 24
  });
  const scale = useSpring(useTransform(scrollYProgress, [0, 1], [0.95, 1]), {
    stiffness: 120,
    damping: 24
  });

  const scenes = [
    {
      id: "client",
      tier: "TIER 01",
      role: "Client Portal",
      url: "hpsolutions.vercel.app/services",
      color: "cyan",
      cursorPos: { x: "72%", y: "66%" },
      headline: "Service Cart & GST Checkout",
      statusText: "Sample Order #HP-4092 • Coupon & GST Verified",
      icon: <ShoppingCart size={15} />
    },
    {
      id: "manager",
      tier: "TIER 02",
      role: "Manager Ops",
      url: "hpsolutions.vercel.app/manager/orders",
      color: "fuchsia",
      cursorPos: { x: "78%", y: "50%" },
      headline: "Queue & Status Approvals",
      statusText: "Order Status Updated → Processing",
      icon: <Users size={15} />
    },
    {
      id: "admin",
      tier: "TIER 03",
      role: "Admin Analytics",
      url: "hpsolutions.vercel.app/admin/stats",
      color: "emerald",
      cursorPos: { x: "60%", y: "42%" },
      headline: "Aggregated Metrics & Users",
      statusText: "MongoDB Aggregation • ~40% Faster Queries",
      icon: <LineChart size={15} />
    },
    {
      id: "superadmin",
      tier: "TIER 04",
      role: "SuperAdmin Logs",
      url: "hpsolutions.vercel.app/superadmin/audit-logs",
      color: "rose",
      cursorPos: { x: "66%", y: "58%" },
      headline: "Global Audit Logs & Modes",
      statusText: "Audit Entry Saved • Role Guard Active",
      icon: <Key size={15} />
    }
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(
      () => setSceneIdx((prev) => (prev + 1) % scenes.length),
      3500
    );
    return () => clearInterval(timer);
  }, [isPlaying, scenes.length]);

  const active = scenes[sceneIdx];
  const t = ROLE_THEMES[active.color] || ROLE_THEMES.cyan;

  return (
    <section ref={stageRef} className="py-16 sm:py-24 lg:py-28 relative z-10">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 sm:mb-12 gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/25 text-fuchsia-300 text-[10px] font-mono font-bold uppercase tracking-[0.2em] mb-3">
              <Play size={11} className="fill-fuchsia-300 shrink-0" /> Demo Preview
            </div>
            <h2 className="text-[2rem] sm:text-5xl lg:text-6xl font-black tracking-tighter leading-[0.98]">
              WATCH THE 4-TIER{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400">
                WORKFLOW FLOW.
              </span>
            </h2>
          </div>
          <p className="text-white/55 text-sm max-w-md font-medium leading-relaxed">
            Illustrative preview of the live portal—see how one order moves cleanly across Client, Manager, Admin, and SuperAdmin views with strict role middleware.
          </p>
        </div>

        <div className="md:perspective-1000">
          <motion.div
            style={isDesktop ? { rotateX, scale } : undefined}
            className="bg-[#070A14] md:bg-[#070A14]/95 md:backdrop-blur-2xl rounded-[1.5rem] sm:rounded-[2.25rem] border border-white/[0.12] shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden relative w-full min-w-0"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 z-20" />

            <div className="px-4 sm:px-7 py-3 sm:py-4 bg-white/[0.03] border-b border-white/[0.08] flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-rose-500/80" />
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-amber-400/80" />
                <span className="w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full bg-emerald-400/80" />
              </div>

              <div className="flex-1 min-w-0 flex justify-center">
                <div className="flex items-center gap-1.5 px-3 sm:px-4 py-1 rounded-full bg-black/60 border border-white/[0.08] font-mono text-[10px] sm:text-[11px] text-white/65 max-w-full min-w-0">
                  <Lock size={10} className="text-emerald-400 shrink-0" />
                  <span className="truncate">{active.url}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsPlaying((p) => !p)}
                className="px-2.5 sm:px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[10px] font-mono font-bold uppercase tracking-wider text-white/80 inline-flex items-center gap-1.5 transition-colors shrink-0"
              >
                {isPlaying ? <Pause size={11} /> : <Play size={11} />}
                <span className="hidden sm:inline">
                  {isPlaying ? "Playing" : "Paused"}
                </span>
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[360px] sm:min-h-[410px] relative">
              <div className="lg:col-span-3 min-w-0 border-b lg:border-b-0 lg:border-r border-white/[0.07] p-3 sm:p-5 bg-black/35 flex lg:flex-col gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory">
                {scenes.map((sc, idx) => {
                  const isCurrent = sceneIdx === idx;
                  const st = ROLE_THEMES[sc.color];
                  return (
                    <button
                      key={sc.id}
                      type="button"
                      onClick={() => {
                        setSceneIdx(idx);
                        setIsPlaying(false);
                      }}
                      className={`snap-start text-left px-3.5 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl border transition-all shrink-0 lg:w-full relative overflow-hidden ${
                        isCurrent
                          ? "bg-white/[0.08] border-white/25 text-white"
                          : "bg-white/[0.02] lg:bg-transparent border-white/[0.06] lg:border-transparent text-white/50 hover:text-white/85"
                      }`}
                    >
                      {isCurrent && (
                        <span
                          className={`absolute left-0 top-2 bottom-2 w-1 rounded-full ${st.dot}`}
                        />
                      )}
                      <div className="flex items-center justify-between gap-3 mb-0.5 pl-1.5">
                        <span className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest opacity-65">
                          {sc.tier}
                        </span>
                        {sc.icon}
                      </div>
                      <p className="text-xs sm:text-sm font-black pl-1.5 whitespace-nowrap">
                        {sc.role}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-9 min-w-0 p-4 sm:p-8 relative overflow-hidden flex flex-col justify-between bg-[radial-gradient(ellipse_75%_65%_at_65%_20%,rgba(34,211,238,0.08),transparent_70%)]">
                {isDesktop && (
                  <motion.div
                    animate={{ left: active.cursorPos.x, top: active.cursorPos.y }}
                    transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                    className="pointer-events-none absolute z-30 flex items-center gap-1.5"
                  >
                    <MousePointer2
                      size={20}
                      className="text-cyan-300 fill-cyan-400/40 drop-shadow-[0_0_12px_rgba(34,211,238,0.85)]"
                    />
                    <span className="px-2 py-0.5 rounded-md bg-cyan-400 text-black font-mono text-[9px] font-black uppercase shadow-lg">
                      {active.role}
                    </span>
                  </motion.div>
                )}

                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-5 w-full min-w-0"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest border ${t.badge}`}
                        >
                          {active.tier} • {active.role}
                        </span>
                        <h3 className="text-xl sm:text-3xl font-black text-white tracking-tight mt-2 break-words">
                          {active.headline}
                        </h3>
                      </div>

                      <div className="px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[10px] sm:text-[11px] font-mono font-bold flex items-center gap-2 w-full sm:w-fit">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                        <span className="break-words">{active.statusText}</span>
                      </div>
                    </div>

                    {active.id === "client" && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { name: "Enterprise Cloud Setup", price: "₹14,999", badge: "IN CART" },
                          { name: "RBAC Security Audit", price: "₹8,499", badge: "POPULAR" },
                          { name: "Priority Support Pack", price: "₹4,999", badge: "ACTIVE" }
                        ].map((item, i) => (
                          <div
                            key={i}
                            className={`p-4 rounded-2xl border min-w-0 ${
                              i === 0
                                ? "bg-cyan-500/10 border-cyan-400/40"
                                : "bg-black/50 border-white/[0.08]"
                            }`}
                          >
                            <span className="text-[9px] font-mono font-bold text-cyan-300 uppercase tracking-widest">
                              {item.badge}
                            </span>
                            <p className="text-sm font-black text-white mt-1">
                              {item.name}
                            </p>
                            <div className="flex items-center justify-between mt-3.5 pt-3 border-t border-white/[0.07]">
                              <span className="font-mono text-xs font-bold text-white/85">
                                {item.price}
                              </span>
                              <span className="px-2.5 py-1 rounded-lg bg-cyan-400 text-black text-[10px] font-black uppercase">
                                {i === 0 ? "Added" : "Add"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {active.id === "manager" && (
                      <div className="space-y-2.5">
                        {[
                          { id: "#HP-4092", client: "demo_user@hpsolutions.com", svc: "Enterprise Cloud Setup", st: "Approved" },
                          { id: "#HP-4091", client: "client2@example.com", svc: "RBAC Security Audit", st: "Processing" },
                          { id: "#HP-4089", client: "ops@example.com", svc: "Priority Support Pack", st: "Completed" }
                        ].map((ord, i) => (
                          <div
                            key={ord.id}
                            className={`p-3.5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
                              i === 0
                                ? "bg-fuchsia-500/10 border-fuchsia-400/40"
                                : "bg-black/50 border-white/[0.08]"
                            }`}
                          >
                            <div className="min-w-0">
                              <p className="text-sm font-black text-white">
                                <span className="font-mono text-fuchsia-300 mr-2">
                                  {ord.id}
                                </span>
                                {ord.svc}
                              </p>
                              <p className="text-[11px] font-mono text-white/45 mt-0.5 break-all">
                                {ord.client}
                              </p>
                            </div>
                            <span className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-mono font-black uppercase w-fit shrink-0">
                              {ord.st}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {active.id === "admin" && (
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { k: "Sample Revenue", v: "₹1,42,500", sub: "Aggregated via $group" },
                          { k: "Demo Accounts", v: "4 Roles", sub: "User • Mgr • Admin • Super" },
                          { k: "Session Timeout", v: "15m / 30m", sub: "Role-Based Idle Guard" }
                        ].map((stat, i) => (
                          <div
                            key={i}
                            className="p-4 rounded-2xl bg-black/55 border border-emerald-400/25"
                          >
                            <p className="text-[10px] font-mono uppercase tracking-widest text-white/45">
                              {stat.k}
                            </p>
                            <p className="text-xl sm:text-2xl font-black text-white mt-1.5">
                              {stat.v}
                            </p>
                            <p className="text-[11px] font-mono text-emerald-300 mt-1">
                              {stat.sub}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {active.id === "superadmin" && (
                      <div className="p-3.5 rounded-2xl bg-black/65 border border-rose-500/30 font-mono text-xs space-y-2.5">
                        {[
                          { ev: "ORDER_APPROVED", by: "demo_manager@hpsolutions.com", st: "INFO" },
                          { ev: "PASSWORD_RESET", by: "account@example.com", st: "WARNING" },
                          { ev: "USER_LOGIN", by: "demo_superadmin@hpsolutions.com", st: "LOGGED" }
                        ].map((row, i) => (
                          <div
                            key={i}
                            className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2.5 min-w-0">
                              <span className="text-rose-400 font-bold text-[11px]">
                                [{row.ev}]
                              </span>
                              <span className="text-white/70 text-[11px] break-all">
                                {row.by}
                              </span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold w-fit shrink-0">
                              {row.st}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                <div className="mt-6 pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2 w-full sm:w-56">
                    {scenes.map((sc, idx) => (
                      <button
                        key={sc.id}
                        type="button"
                        aria-label={`View ${sc.role}`}
                        onClick={() => {
                          setSceneIdx(idx);
                          setIsPlaying(false);
                        }}
                        className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden cursor-pointer"
                      >
                        {idx < sceneIdx ? (
                          <div className="h-full w-full bg-gradient-to-r from-cyan-400 to-fuchsia-400" />
                        ) : idx === sceneIdx && isPlaying ? (
                          <motion.div
                            key={`${sc.id}-${sceneIdx}-play`}
                            initial={{ width: "0%" }}
                            animate={{ width: "100%" }}
                            transition={{ duration: 3.5, ease: "linear" }}
                            className="h-full bg-gradient-to-r from-cyan-400 to-fuchsia-400"
                          />
                        ) : idx === sceneIdx ? (
                          <div className="h-full w-1/2 bg-gradient-to-r from-cyan-400 to-fuchsia-400" />
                        ) : null}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2.5 w-full sm:w-auto">
                    <MagneticButton
                      onClick={onSignIn}
                      className="w-full sm:w-fit justify-center px-5 py-3 rounded-full bg-white text-black hover:bg-cyan-300 font-black text-xs uppercase tracking-widest inline-flex items-center gap-2 transition-colors"
                    >
                      <LogIn size={14} /> Sign In
                    </MagneticButton>
                    <MagneticButton
                      onClick={onOpenDemo}
                      className="w-full sm:w-fit justify-center px-5 py-3 rounded-full bg-cyan-500/15 hover:bg-cyan-400/25 border border-cyan-400/40 text-cyan-200 font-black text-xs uppercase tracking-widest inline-flex items-center gap-2 transition-colors"
                    >
                      Try Sandbox <ArrowRight size={14} />
                    </MagneticButton>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// --- Interactive Industry Blueprint Switcher ---
function DomainBlueprintsSection({ onOpenDemo }) {
  const [selectedDomain, setSelectedDomain] = useState(0);
  const [autoCycle, setAutoCycle] = useState(true);

  const domains = [
    {
      id: "marketplace",
      shortLabel: "Marketplaces",
      code: "01 // MARKETPLACES & COMMERCE",
      title: "Service & Order Hubs",
      icon: <Store size={15} />,
      theme: "cyan",
      glow: "rgba(34,211,238,0.16)",
      desc: "Catalogs, cart & checkout, server-side coupon & GST validation, fulfillment queues, reviews, and multi-role oversight.",
      liveEvent: "WORKFLOW: Order Placed → Manager Approved → Audit Logged",
      pipeline: [
        { tier: "TIER 01", role: "Client / Buyer", action: "Browse services, checkout cart & download invoices" },
        { tier: "TIER 02", role: "Ops Manager", action: "Approve requests, update dispatch & add notes" },
        { tier: "TIER 03", role: "Platform Admin", action: "Manage catalog, coupons, users & analytics" },
        { tier: "TIER 04", role: "SuperAdmin", action: "Global role hierarchy & centralized audit logs" }
      ]
    },
    {
      id: "schools",
      shortLabel: "Schools",
      code: "02 // EDUCATION & CAMPUSES",
      title: "Schools & Institutions",
      icon: <GraduationCap size={15} />,
      theme: "fuchsia",
      glow: "rgba(217,70,239,0.16)",
      desc: "Adaptable role terminology for admissions, academic coordinators, faculty workflows, and student portals.",
      liveEvent: "CAMPUS FLOW: Enrollment Request → Coordinator Verified → Chancellor Log",
      pipeline: [
        { tier: "TIER 01", role: "Student", action: "Enroll in programs, save shortlist & track status" },
        { tier: "TIER 02", role: "Coordinator", action: "Verify admissions, schedules & approvals" },
        { tier: "TIER 03", role: "Dean / Admin", action: "Manage departments, faculty roles & stats" },
        { tier: "TIER 04", role: "Chancellor", action: "Cross-campus governance & audit trail" }
      ]
    },
    {
      id: "hospitals",
      shortLabel: "Hospitals",
      code: "03 // HEALTHCARE & CLINICS",
      title: "Hospitals & Care Centers",
      icon: <HeartPulse size={15} />,
      theme: "emerald",
      glow: "rgba(52,211,153,0.16)",
      desc: "Role-separated queues, appointments & care plans, ward coordination, and accountable activity trails.",
      liveEvent: "CARE FLOW: Appointment Booked → Ward Lead Triage → Audit Saved",
      pipeline: [
        { tier: "TIER 01", role: "Patient", action: "Book care plans, review treatments & track status" },
        { tier: "TIER 02", role: "Ward Lead", action: "Assign cases, manage queues & care notes" },
        { tier: "TIER 03", role: "Medical Admin", action: "Oversee plans, staff access & load metrics" },
        { tier: "TIER 04", role: "Chief Director", action: "Role governance & activity logs" }
      ]
    },
    {
      id: "enterprise",
      shortLabel: "Enterprises",
      code: "04 // ENTERPRISE TEAMS",
      title: "Multi-Dept Operations",
      icon: <Building2 size={15} />,
      theme: "amber",
      glow: "rgba(251,191,36,0.16)",
      desc: "Reusable RBAC middleware, approval chains, analytics pipelines, and audit logs for internal operations.",
      liveEvent: "OPS FLOW: Service Ticket → Lead Sign-off → Admin Overview",
      pipeline: [
        { tier: "TIER 01", role: "Team Member", action: "Submit internal requests & monitor status" },
        { tier: "TIER 02", role: "Department Lead", action: "Approve workflows, budgets & escalations" },
        { tier: "TIER 03", role: "Operations Admin", action: "Control accounts, policies & metrics" },
        { tier: "TIER 04", role: "Root Governance", action: "Global role override & audit exports" }
      ]
    }
  ];

  useEffect(() => {
    if (!autoCycle) return;
    const timer = setInterval(
      () => setSelectedDomain((prev) => (prev + 1) % domains.length),
      4500
    );
    return () => clearInterval(timer);
  }, [autoCycle, domains.length]);

  const active = domains[selectedDomain];
  const t = ROLE_THEMES[active.theme] || ROLE_THEMES.cyan;

  return (
    <ScrollScene className="py-16 sm:py-24 lg:py-28 relative z-10 border-t border-white/[0.06]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-8 sm:mb-12 gap-5">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-[0.22em] text-cyan-400 mb-3">
              One RBAC Core • Adaptable Terminology
            </p>
            <h2 className="text-[2rem] sm:text-5xl lg:text-6xl font-black tracking-tighter leading-[0.98]">
              WHERE H&P RBAC{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400">
                FITS.
              </span>
            </h2>
          </div>

          <div className="w-full lg:w-fit flex items-center gap-1 p-1.5 rounded-full bg-[#080B14] border border-white/[0.1] overflow-x-auto no-scrollbar snap-x snap-mandatory">
            {domains.map((d, idx) => {
              const isCurrent = selectedDomain === idx;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => {
                    setSelectedDomain(idx);
                    setAutoCycle(false);
                  }}
                  className={`snap-start relative px-3.5 sm:px-4 py-2 rounded-full text-[11px] sm:text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors shrink-0 ${
                    isCurrent ? "text-black" : "text-white/55 hover:text-white"
                  }`}
                >
                  {isCurrent && (
                    <motion.span
                      layoutId="domainMorphPill"
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5 whitespace-nowrap">
                    {d.icon} {d.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <SpotlightCard
          glowColor={active.glow}
          className="rounded-[1.5rem] sm:rounded-[2.25rem] border border-white/[0.1] bg-[#080B14] md:bg-[#080B14]/90 md:backdrop-blur-2xl p-4 sm:p-8 lg:p-10 shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 sm:gap-10 items-center">
            <div className="lg:col-span-5 min-w-0 space-y-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-4"
                >
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border max-w-full ${t.badge}`}
                  >
                    <span className="shrink-0">{active.icon}</span>
                    <span className="truncate">{active.code}</span>
                  </span>
                  <h3 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-[1.05]">
                    {active.title}
                  </h3>
                  <p className="text-white/60 text-sm sm:text-base leading-relaxed">
                    {active.desc}
                  </p>
                  <div className="p-3.5 rounded-xl bg-black/60 border border-white/[0.08] font-mono text-[11px] text-cyan-300 flex items-start sm:items-center gap-2.5">
                    <span
                      className={`w-2 h-2 rounded-full animate-pulse shrink-0 mt-1 sm:mt-0 ${t.dot}`}
                    />
                    <span className="min-w-0 flex-1 break-words">
                      {active.liveEvent}
                    </span>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="pt-1 flex flex-col sm:flex-row sm:items-center gap-3">
                <MagneticButton
                  onClick={onOpenDemo}
                  className="w-full sm:w-fit justify-center px-6 py-3.5 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-cyan-300 transition-colors inline-flex items-center gap-2"
                >
                  Try Demo Mode Switcher <ArrowRight size={15} />
                </MagneticButton>
                {!autoCycle && (
                  <button
                    type="button"
                    onClick={() => setAutoCycle(true)}
                    className="text-xs font-mono text-white/45 hover:text-cyan-300 uppercase tracking-wider transition-colors py-1"
                  >
                    Resume Auto-Tour
                  </button>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 min-w-0">
              <div className="relative p-3.5 sm:p-6 rounded-2xl sm:rounded-3xl bg-black/55 border border-white/[0.08] overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.25 }}
                    className="space-y-3"
                  >
                    {active.pipeline.map((step) => (
                      <div
                        key={step.tier}
                        className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-white/[0.03] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                      >
                        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-black border shrink-0 mt-0.5 sm:mt-0 ${t.badge}`}
                          >
                            {step.tier}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-black text-white">
                              {step.role}
                            </p>
                            <p className="text-xs text-white/55 mt-0.5 leading-relaxed">
                              {step.action}
                            </p>
                          </div>
                        </div>
                        <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider shrink-0">
                          RBAC GUARDED
                        </span>
                      </div>
                    ))}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </div>
    </ScrollScene>
  );
}

// --- Animated 4-Tier Request Flow ---
function LiveWorkflowOrchestrator({ onOpenDemo }) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setActiveStep((prev) => (prev + 1) % 4), 2400);
    return () => clearInterval(timer);
  }, []);

  const nodes = [
    { step: "01", role: "CLIENT NODE", action: "Order Submitted", meta: "Coupon + GST Server Check", color: "cyan", icon: <User size={16} /> },
    { step: "02", role: "MANAGER NODE", action: "Workflow Approved", meta: "Role Guard Middleware", color: "fuchsia", icon: <Users size={16} /> },
    { step: "03", role: "ADMIN ENGINE", action: "Analytics Aggregated", meta: "MongoDB Pipeline (~40% faster)", color: "emerald", icon: <LineChart size={16} /> },
    { step: "04", role: "SUPERADMIN LOG", action: "Audit Record Saved", meta: "JWT + Centralized AuditLog", color: "rose", icon: <Key size={16} /> }
  ];

  const sampleEvents = [
    { tag: "order.created", detail: "Server recomputed subtotal, discount & GST", status: "VALIDATED" },
    { tag: "rbac.guard", detail: "JWT decoded & manager role verified", status: "ALLOWED" },
    { tag: "gemini.api", detail: "Support reply generated (RegEx fallback ready)", status: "OK" },
    { tag: "audit.saved", detail: "Entry written to MongoDB AuditLog collection", status: "LOGGED" }
  ];

  return (
    <ScrollScene className="py-16 sm:py-24 lg:py-28 relative z-10">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 items-center">
          <div className="lg:col-span-5 min-w-0 space-y-5">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-[0.22em]">
              <Radio size={12} className="animate-pulse shrink-0" /> Request Lifecycle
            </div>
            <h2 className="text-[2rem] sm:text-5xl lg:text-6xl font-black tracking-tighter leading-[0.96]">
              CLEAN HANDOFFS <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-emerald-400">
                ACROSS 4 TIERS.
              </span>
            </h2>
            <p className="text-white/55 text-sm sm:text-lg leading-relaxed">
              Every order, approval, polling notification, and audit entry passes through Express role guards and server-side validation before hitting MongoDB.
            </p>
            <div className="pt-1">
              <MagneticButton
                onClick={onOpenDemo}
                className="w-full sm:w-fit justify-center px-7 py-3.5 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-cyan-300 transition-colors inline-flex items-center gap-2"
              >
                Walk Through Live <ArrowRight size={15} />
              </MagneticButton>
            </div>
          </div>

          <div className="lg:col-span-7 min-w-0">
            <SpotlightCard
              glowColor="rgba(34,211,238,0.14)"
              className="bg-[#070A14] md:bg-[#070A14]/90 md:backdrop-blur-2xl rounded-[1.5rem] sm:rounded-[2rem] border border-white/[0.1] p-4 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-4 mb-5">
                <div className="flex items-center gap-2 text-[11px] sm:text-xs font-mono text-white/70 min-w-0">
                  <GitBranch size={14} className="text-cyan-400 shrink-0" />
                  <span className="truncate">express_api / 4-tier-pipeline</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[9px] sm:text-[10px] font-mono font-bold text-emerald-300 shrink-0">
                  4 ROLES
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-5">
                {nodes.map((node, idx) => {
                  const isCurrent = activeStep === idx;
                  const t = ROLE_THEMES[node.color];
                  return (
                    <div
                      key={node.step}
                      className={`p-4 rounded-2xl border relative overflow-hidden transition-colors ${
                        isCurrent
                          ? "bg-white/[0.06] border-cyan-400/50"
                          : "bg-black/40 border-white/[0.08]"
                      }`}
                    >
                      {isCurrent && (
                        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400" />
                      )}
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-black px-2 py-0.5 rounded-md border ${t.badge}`}
                        >
                          {node.icon} {node.role}
                        </span>
                        <span className="text-[10px] font-mono text-white/30">
                          {node.step}
                        </span>
                      </div>
                      <p className="text-sm font-black text-white">
                        {node.action}
                      </p>
                      <p className="text-[11px] font-mono text-white/45 mt-1">
                        {node.meta}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="bg-black/60 rounded-2xl border border-white/[0.07] p-3 sm:p-4 space-y-1.5 font-mono text-[10px] sm:text-[11px]">
                {sampleEvents.map((ev, i) => (
                  <div
                    key={i}
                    className={`flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-lg transition-colors ${
                      activeStep === i
                        ? "bg-cyan-500/10 text-white"
                        : "text-white/45"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1 overflow-hidden">
                      <span className="text-cyan-300 font-bold shrink-0">
                        {ev.tag}
                      </span>
                      <span className="truncate hidden sm:inline">
                        {ev.detail}
                      </span>
                    </div>
                    <span className="text-emerald-400 shrink-0 font-bold">
                      {ev.status}
                    </span>
                  </div>
                ))}
              </div>
            </SpotlightCard>
          </div>
        </div>
      </div>
    </ScrollScene>
  );
}

// --- Engineering Snapshot Section (Clearly Tagged Illustrative Chart) ---
function ArchitectureSnapshotSection() {
  const sampleBars = [
    { label: "Auth", val: 82 },
    { label: "RBAC", val: 94 },
    { label: "Cart", val: 76 },
    { label: "GST", val: 88 },
    { label: "Logs", val: 90 },
    { label: "Chat", val: 74 },
    { label: "Stats", val: 86 }
  ];

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (90 / 100) * circumference;

  return (
    <ScrollScene className="py-16 sm:py-24 lg:py-28 relative z-10 border-t border-white/[0.06] bg-white/[0.01]">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-4">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-mono font-bold uppercase tracking-[0.22em] text-emerald-400 mb-3">
              Performance & Reliability
            </p>
            <h2 className="text-[2rem] sm:text-5xl lg:text-6xl font-black tracking-tighter leading-[0.98]">
              BUILT FOR{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-emerald-400">
                STABLE DEMOS.
              </span>
            </h2>
          </div>
          <p className="text-white/45 text-sm max-w-md font-medium leading-relaxed">
            MongoDB aggregation pipelines, tab-visibility notification throttling, and a local RegEx chatbot fallback keep backend load light during live sessions.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <SpotlightCard
            glowColor="rgba(52,211,153,0.12)"
            className="lg:col-span-8 bg-[#070A14] border border-white/[0.09] rounded-[1.5rem] sm:rounded-[2rem] p-5 sm:p-8 flex flex-col justify-between"
          >
            <div className="flex flex-wrap items-start sm:items-center justify-between gap-3 mb-6">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-white/40">
                  Core Modules • Sample Coverage Snapshot
                </p>
                <h3 className="text-lg sm:text-xl font-black text-white mt-1">
                  Server-Side Validation & Role Guards
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold shrink-0">
                ~40% FASTER AGGREGATIONS
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-5 items-end h-44 sm:h-52 pt-3">
              {sampleBars.map((b, i) => (
                <div
                  key={b.label}
                  className="flex flex-col items-center gap-2 h-full justify-end min-w-0"
                >
                  <div className="w-full bg-white/[0.04] rounded-lg sm:rounded-xl h-full flex items-end overflow-hidden border border-white/[0.06] p-0.5 sm:p-1">
                    <motion.div
                      initial={{ height: 0 }}
                      whileInView={{ height: `${b.val}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.7, delay: i * 0.05, ease: "easeOut" }}
                      className="w-full rounded-md sm:rounded-lg bg-gradient-to-t from-cyan-500/40 via-cyan-400/80 to-emerald-300"
                    />
                  </div>
                  <span className="text-[9px] sm:text-[10px] font-mono text-white/45 truncate">
                    {b.label}
                  </span>
                </div>
              ))}
            </div>
          </SpotlightCard>

          <SpotlightCard
            glowColor="rgba(34,211,238,0.16)"
            className="lg:col-span-4 bg-[#070A14] border border-white/[0.09] rounded-[1.5rem] sm:rounded-[2rem] p-6 sm:p-8 flex flex-col items-center justify-center text-center"
          >
            <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center mb-5 mx-auto">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke="rgba(255,255,255,0.08)"
                  strokeWidth="8"
                  fill="none"
                />
                <motion.circle
                  cx="60"
                  cy="60"
                  r={radius}
                  stroke="url(#resilienceGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  whileInView={{ strokeDashoffset: progressOffset }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.1, ease: "easeOut" }}
                />
                <defs>
                  <linearGradient id="resilienceGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" />
                    <stop offset="100%" stopColor="#34D399" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Clock size={22} className="text-emerald-300 mb-1" />
                <span className="text-sm font-black text-white tracking-tight">
                  15m / 30m
                </span>
                <span className="text-[8px] font-mono uppercase tracking-widest text-emerald-400">
                  Idle Guard
                </span>
              </div>
            </div>

            <h3 className="text-lg font-black text-white">
              Fallback & Session Guards
            </h3>
            <p className="text-xs text-white/45 mt-2 leading-relaxed max-w-xs mx-auto">
              Admin/SuperAdmin sessions auto-expire in 15 min (30 min for Users), while Gemini support falls back to local RegEx rules on rate limits.
            </p>
          </SpotlightCard>
        </div>
      </div>
    </ScrollScene>
  );
}

export default function Home() {
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const isDesktop = useIsDesktop();
  const reducedMotion = usePrefersReducedMotion();
  const enableHeavyEffects = isDesktop && !reducedMotion;
  const navigate = useNavigate();

  const { scrollYProgress } = useScroll();
  const topProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001
  });

  // Close modals on Escape and lock body scroll while any modal is open
  useEffect(() => {
    const anyOpen = demoOpen || privacyOpen || termsOpen;
    if (!anyOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setDemoOpen(false);
        setPrivacyOpen(false);
        setTermsOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [demoOpen, privacyOpen, termsOpen]);

  const scrollToExpertise = () => {
    document
      .getElementById("expertise-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  const handleSignIn = () => {
    setDemoOpen(false);
    navigate("/login");
  };

  const handleDemoSelect = (role) => {
    setDemoOpen(false);
    navigate("/login", { state: { autoLoginRole: role } });
  };

  const heroSlides = [
    {
      id: "rbac",
      badgeIcon: (
        <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_12px_#22d3ee] shrink-0" />
      ),
      badgeText: "MERN 4-Tier RBAC Portal",
      badgeClass: "border-cyan-500/30 text-cyan-300 bg-cyan-950/60",
      titleTop: "MULTI-ROLE",
      titleBottom: "SERVICE PORTAL.",
      titleGrad: "from-cyan-300 via-white to-fuchsia-400",
      desc: "Full-stack B2B workflow app with User, Manager, Admin, and SuperAdmin access control, server-side checkout validation, and an isolated live sandbox.",
      primaryHover: "hover:bg-cyan-300 hover:shadow-[0_0_40px_rgba(34,211,238,0.4)]",
      secondaryClass: "bg-cyan-500/15 hover:bg-cyan-400/20 border-cyan-400/40 text-cyan-200",
      bgGlow: "from-cyan-900/20"
    },
    {
      id: "gemini",
      badgeIcon: <Cpu size={14} />,
      badgeText: "Google Gemini API + Fallback",
      badgeClass: "border-fuchsia-500/30 text-fuchsia-300 bg-fuchsia-950/60",
      titleTop: "RESILIENT",
      titleBottom: "AI SUPPORT.",
      titleGrad: "from-fuchsia-400 via-pink-200 to-amber-300",
      desc: "Customer support chatbot powered by the Google Gemini API with a local RegEx fallback layer so common queries keep working during rate limits.",
      primaryHover: "hover:bg-fuchsia-300 hover:shadow-[0_0_40px_rgba(217,70,239,0.4)]",
      secondaryClass: "bg-fuchsia-500/15 hover:bg-fuchsia-500/25 border-fuchsia-400/45 text-fuchsia-200",
      bgGlow: "from-fuchsia-900/20"
    },
    {
      id: "sandbox",
      badgeIcon: <Layers size={14} />,
      badgeText: "Isolated Sandbox Mode",
      badgeClass: "border-indigo-400/30 text-indigo-300 bg-indigo-950/60",
      titleTop: "SAFE DEMO",
      titleBottom: "SANDBOX.",
      titleGrad: "from-indigo-300 via-purple-300 to-cyan-300",
      desc: "Demo accounts stay strictly separated from real production records via backend middleware checks and session-scoped white-label mode switching.",
      primaryHover: "hover:bg-indigo-200 hover:shadow-[0_0_40px_rgba(129,140,248,0.4)]",
      secondaryClass: "bg-indigo-500/15 hover:bg-indigo-500/25 border-indigo-400/45 text-indigo-200",
      bgGlow: "from-indigo-900/25"
    },
    {
      id: "telemetry",
      badgeIcon: <Activity size={14} />,
      badgeText: "MongoDB Audit & Analytics",
      badgeClass: "border-rose-500/30 text-rose-300 bg-rose-950/60",
      titleTop: "CENTRALIZED",
      titleBottom: "AUDIT LOGS.",
      titleGrad: "from-rose-400 via-orange-300 to-amber-200",
      desc: "Sensitive logins, password resets, and order state transitions are logged to MongoDB alongside aggregation-backed admin dashboards.",
      primaryHover: "hover:bg-rose-300 hover:shadow-[0_0_40px_rgba(244,63,94,0.4)]",
      secondaryClass: "bg-rose-500/15 hover:bg-rose-500/25 border-rose-400/45 text-rose-200",
      bgGlow: "from-rose-900/20"
    }
  ];

  const renderHeroVisual = (id) => {
    if (!isDesktop) return null;

    if (id === "rbac") {
      return (
        <Tilt3DStage className="hidden md:flex w-full md:w-[44%] justify-center items-center z-10">
          <motion.div
            animate={reducedMotion ? undefined : floatAnim}
            className="relative w-full max-w-[430px] aspect-square"
          >
            <div className="absolute inset-0 bg-[#0A0F1D]/85 backdrop-blur-2xl border border-white/10 rounded-[2rem] shadow-[0_30px_90px_rgba(34,211,238,0.16)] flex flex-col p-6 overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />
              <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-5">
                <div className="flex gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-400/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
                </div>
                <span className="text-[11px] font-mono text-cyan-300 font-bold bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full">
                  RBAC TIERS
                </span>
              </div>
              <div className="flex-1 flex flex-col gap-5 justify-center">
                {[
                  { label: "SuperAdmin Governance", pct: "100%", grad: "from-rose-500/60 to-rose-300" },
                  { label: "Admin Catalog & Stats", pct: "84%", grad: "from-emerald-500/60 to-emerald-300" },
                  { label: "Manager Queue Ops", pct: "68%", grad: "from-fuchsia-500/60 to-fuchsia-300" },
                  { label: "Client Checkout & Chat", pct: "52%", grad: "from-cyan-500/60 to-cyan-300" }
                ].map((bar, idx) => (
                  <div key={idx}>
                    <div className="flex justify-between text-[11px] font-mono text-white/60 mb-1.5">
                      <span>{bar.label}</span>
                      <span className="text-white/80 font-bold">Tier 0{4 - idx}</span>
                    </div>
                    <div className="w-full h-2.5 bg-white/[0.05] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: bar.pct }}
                        transition={{ duration: 0.9, delay: 0.15 + idx * 0.1 }}
                        className={`h-full rounded-full bg-gradient-to-r ${bar.grad}`}
                      />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-4 border-t border-white/10 flex justify-between text-[11px] font-mono text-white/45">
                <span>AUTH: JWT + BCRYPT</span>
                <span className="text-emerald-400">ROLE GUARDED</span>
              </div>
            </div>

            <motion.div
              animate={reducedMotion ? undefined : floatReverse}
              className="absolute -bottom-6 -left-10 bg-[#05070E]/90 backdrop-blur-xl border border-cyan-400/30 px-5 py-4 rounded-2xl flex items-center gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
            >
              <div className="w-11 h-11 rounded-xl bg-cyan-500/15 flex items-center justify-center border border-cyan-400/30">
                <Activity className="text-cyan-300 animate-pulse" size={22} />
              </div>
              <div>
                <div className="text-[10px] text-white/45 uppercase tracking-widest font-bold">
                  Access Control
                </div>
                <div className="text-xl font-black text-white">4 Isolated Roles</div>
              </div>
            </motion.div>
          </motion.div>
        </Tilt3DStage>
      );
    }

    if (id === "gemini") {
      return (
        <Tilt3DStage className="hidden md:flex w-full md:w-[44%] justify-center items-center z-10">
          <motion.div
            animate={reducedMotion ? undefined : floatAnim}
            className="w-full max-w-[460px] bg-[#080A12]/90 backdrop-blur-2xl rounded-[1.75rem] border border-fuchsia-500/25 shadow-[0_30px_100px_rgba(217,70,239,0.18)] overflow-hidden"
          >
            <div className="bg-white/[0.04] px-5 py-3.5 flex items-center justify-between border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <Terminal size={16} className="text-fuchsia-400" />
                <span className="text-xs font-mono text-white/60">
                  gemini_support_router.js
                </span>
              </div>
              <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
                <Sparkles size={12} /> FALLBACK READY
              </span>
            </div>
            <div className="p-6 font-mono text-xs sm:text-sm leading-relaxed text-white/75 space-y-2.5">
              <p className="text-emerald-400">{">"} Initializing Gemini API support handler...</p>
              <p className="text-white/50">{">"} Reading authenticated user context</p>
              <p className="text-cyan-300">{">"} Local RegEx fallback armed for rate limits</p>
              <div className="mt-3 p-4 rounded-xl bg-black/60 border border-fuchsia-500/20 text-fuchsia-200">
                {"{"}
                <br />
                &nbsp;&nbsp;"intent": "track_order_status",
                <br />
                &nbsp;&nbsp;"primary": "google-gemini-api",
                <br />
                &nbsp;&nbsp;"fallback": "local-regex-rules",
                <br />
                &nbsp;&nbsp;"fallbackArmed": true
                <br />
                {"}"}
              </div>
            </div>
          </motion.div>
        </Tilt3DStage>
      );
    }

    if (id === "sandbox") {
      return (
        <Tilt3DStage className="hidden md:flex w-full md:w-[44%] justify-center items-center z-10">
          <div className="relative w-[340px] h-[340px] flex items-center justify-center">
            <motion.div
              animate={reducedMotion ? undefined : { rotate: 360 }}
              transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
              className="absolute inset-0 rounded-full border border-dashed border-indigo-400/50"
            />
            <motion.div
              animate={reducedMotion ? undefined : { rotate: -360 }}
              transition={{ duration: 16, repeat: Infinity, ease: "linear" }}
              className="absolute inset-6 rounded-full border-2 border-purple-500/40 shadow-[0_0_45px_rgba(129,140,248,0.25)]"
            />
            <div className="w-28 h-28 bg-indigo-500/20 rounded-full flex items-center justify-center border border-indigo-300/60 shadow-[0_0_60px_rgba(129,140,248,0.5)]">
              <Database size={36} className="text-white" />
            </div>
            <motion.div
              animate={reducedMotion ? undefined : floatAnim}
              className="absolute -top-2 right-0 bg-[#070A14]/90 border border-emerald-400/30 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2"
            >
              <Lock className="text-emerald-400" size={15} />
              <span className="text-[11px] font-mono font-bold uppercase text-emerald-300">
                Bcrypt + JWT Auth
              </span>
            </motion.div>
            <motion.div
              animate={reducedMotion ? undefined : floatReverse}
              className="absolute -bottom-2 left-0 bg-[#070A14]/90 border border-indigo-400/30 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2"
            >
              <ShieldCheck className="text-indigo-300" size={15} />
              <span className="text-[11px] font-mono font-bold uppercase text-indigo-200">
                Demo-Scoped Data
              </span>
            </motion.div>
          </div>
        </Tilt3DStage>
      );
    }

    return (
      <Tilt3DStage className="hidden md:flex w-full md:w-[44%] justify-center items-center z-10">
        <motion.div
          animate={reducedMotion ? undefined : floatAnim}
          className="w-full max-w-[440px] bg-[#0A0B12]/90 backdrop-blur-2xl rounded-[1.75rem] border border-rose-500/25 shadow-[0_30px_90px_rgba(244,63,94,0.16)] p-6 space-y-3"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-2">
            <span className="text-xs font-mono font-bold text-rose-300">
              SAMPLE AUDIT FEED
            </span>
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
          </div>
          {[
            { tag: "USER_LOGIN", msg: "Signed session created", sev: "info" },
            { tag: "ORDER_APPROVED", msg: "Status moved to Processing", sev: "info" },
            { tag: "PASSWORD_RESET", msg: "Reset token consumed", sev: "warning" },
            { tag: "AGGREGATION", msg: "Admin stats (~40% faster)", sev: "perf" }
          ].map((log, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] font-mono text-xs"
            >
              <div className="min-w-0 truncate">
                <span className="text-rose-400 font-bold mr-2">[{log.tag}]</span>
                <span className="text-white/75">{log.msg}</span>
              </div>
              <span className="text-white/40 text-[10px] uppercase shrink-0">
                {log.sev}
              </span>
            </div>
          ))}
        </motion.div>
      </Tilt3DStage>
    );
  };

  return (
    <div className="min-h-screen bg-[#030308] font-sans overflow-x-clip text-white selection:bg-cyan-500/40 selection:text-cyan-100 relative">
      <motion.div
        style={{ scaleX: topProgress }}
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 origin-left z-[60] pointer-events-none"
      />

      {/* Ambient Background (Static on Mobile, Animated on Desktop) */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#030308]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:3.5rem_3.5rem] sm:bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_20%,#000_65%,transparent_100%)]" />
        <div className="md:hidden absolute inset-0 bg-[radial-gradient(circle_at_15%_12%,rgba(217,70,239,0.14),transparent_48%),radial-gradient(circle_at_88%_78%,rgba(34,211,238,0.14),transparent_52%)]" />
        {enableHeavyEffects && (
          <>
            <motion.div
              animate={{ rotate: 360, scale: [1, 1.12, 1] }}
              transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
              className="absolute top-[-25%] left-[-25%] w-[68vw] h-[68vw] bg-fuchsia-600/10 rounded-full blur-[160px] mix-blend-screen"
            />
            <motion.div
              animate={{ rotate: -360, scale: [1, 1.2, 1] }}
              transition={{ duration: 52, repeat: Infinity, ease: "linear" }}
              className="absolute bottom-[-30%] right-[-25%] w-[75vw] h-[75vw] bg-cyan-600/10 rounded-full blur-[180px] mix-blend-screen"
            />
          </>
        )}
      </div>

      <LiveConstellationCanvas enabled={enableHeavyEffects} />
      <LuxuryCursorLayer enabled={enableHeavyEffects} />

      {/* Floating Glass Pill Navbar (Both Sign In & Sandbox Visible on Mobile + PC) */}
      <nav className="fixed w-full z-50 top-3 sm:top-5 px-3 sm:px-4 flex justify-center">
        <div className="w-full max-w-5xl bg-[#090B14]/95 md:bg-[#090B14]/75 backdrop-blur-md md:backdrop-blur-2xl border border-white/[0.1] rounded-full px-3 sm:px-6 py-2 sm:py-2.5 flex justify-between items-center gap-2 shadow-[0_16px_45px_-12px_rgba(0,0,0,0.9)]">
          <button
            type="button"
            className="flex items-center gap-2 sm:gap-3 cursor-pointer group shrink-0"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 bg-white text-black flex items-center justify-center rounded-full overflow-hidden group-hover:scale-95 transition-transform duration-300 shadow-[0_0_18px_rgba(34,211,238,0.22)]">
              <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5 relative z-10" />
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-300 to-fuchsia-400 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </div>
            <span className="font-black text-base sm:text-xl tracking-tighter text-white">
              H&P<span className="text-cyan-400">.</span>
              <span className="hidden sm:inline text-white/40 font-semibold text-sm tracking-widest ml-1">
                SOLUTIONS
              </span>
            </span>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={scrollToExpertise}
              className="hidden lg:block px-3 py-2 text-xs font-bold uppercase tracking-widest text-white/55 hover:text-cyan-300 transition-colors"
            >
              Stack
            </button>

            <MagneticButton
              onClick={() => setDemoOpen(true)}
              className="px-3 sm:px-4 py-2 rounded-full bg-cyan-500/15 hover:bg-cyan-400/20 border border-cyan-400/35 text-cyan-200 hover:text-white font-bold text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest transition-colors shrink-0 inline-flex items-center gap-1.5"
            >
              <Globe size={13} className="shrink-0 text-cyan-300" />
              <span className="sm:hidden">Sandbox</span>
              <span className="hidden sm:inline">Live Sandbox</span>
            </MagneticButton>

            <Link
              to="/login"
              className="px-3.5 sm:px-5 py-2 rounded-full bg-white text-black hover:bg-cyan-300 font-black text-[10px] sm:text-xs uppercase tracking-wider sm:tracking-widest transition-colors shadow-[0_0_20px_rgba(255,255,255,0.18)] shrink-0 inline-flex items-center gap-1.5"
            >
              <LogIn size={13} className="shrink-0" />
              <span>Sign In</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* 4-Slide Full-Screen Hero */}
      <div className="relative z-10 w-full">
        <Swiper
          modules={[Autoplay, EffectFade, Pagination, Parallax]}
          effect="fade"
          parallax={isDesktop}
          touchStartPreventDefault={false}
          fadeEffect={{ crossFade: true }}
          autoplay={
            reducedMotion ? false : { delay: 7500, disableOnInteraction: false }
          }
          pagination={{
            clickable: true,
            renderBullet: (index, className) =>
              `<span class="${className} custom-bullet"></span>`
          }}
          className="min-h-[100svh] md:h-screen md:min-h-[700px] w-full custom-swiper"
        >
          {heroSlides.map((slide) => (
            <SwiperSlide key={slide.id}>
              <div className="relative w-full min-h-[100svh] md:h-full flex flex-col md:flex-row items-center justify-center md:justify-between px-4 sm:px-6 lg:px-20 pt-24 pb-20 md:pt-20 md:pb-0 overflow-hidden">
                <div
                  className={`hidden md:block absolute right-0 top-1/2 -translate-y-1/2 w-[50vw] h-[100vh] bg-gradient-to-l ${slide.bgGlow} to-transparent blur-3xl pointer-events-none`}
                />

                <div className="w-full md:w-[54%] z-10 min-w-0">
                  <div className="mb-4 sm:mb-5">
                    <div
                      className={`inline-flex items-center gap-2.5 px-3.5 sm:px-4 py-1.5 rounded-full border text-[10px] sm:text-[11px] font-black uppercase tracking-[0.18em] sm:tracking-[0.26em] max-w-full ${slide.badgeClass}`}
                    >
                      {slide.badgeIcon}
                      <span className="truncate">{slide.badgeText}</span>
                    </div>
                  </div>

                  <h1
                    className="text-[2.6rem] sm:text-7xl lg:text-[96px] xl:text-[112px] font-black tracking-tighter leading-[0.93] sm:leading-[0.89] mb-5 sm:mb-7 break-words"
                    data-swiper-parallax="-260"
                  >
                    <div>{slide.titleTop}</div>
                    <div
                      className={`text-transparent bg-clip-text bg-gradient-to-r ${slide.titleGrad}`}
                    >
                      {slide.titleBottom}
                    </div>
                  </h1>

                  <p
                    className="text-[15px] sm:text-xl lg:text-2xl text-white/65 font-light max-w-2xl mb-8 sm:mb-10 leading-relaxed"
                    data-swiper-parallax="-180"
                  >
                    {slide.desc}
                  </p>

                  <div
                    className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4"
                    data-swiper-parallax="-100"
                  >
                    <MagneticButton
                      onClick={handleSignIn}
                      className={`w-full sm:w-auto justify-center h-12 sm:h-14 px-7 sm:px-9 rounded-full bg-white text-black font-black text-xs sm:text-sm uppercase tracking-widest flex items-center gap-2.5 transition-all ${slide.primaryHover}`}
                    >
                      <LogIn size={16} /> Sign In to Portal <ArrowRight size={16} />
                    </MagneticButton>
                    <MagneticButton
                      onClick={() => setDemoOpen(true)}
                      className={`w-full sm:w-auto justify-center h-12 sm:h-14 px-7 sm:px-8 rounded-full border font-bold text-xs sm:text-sm uppercase tracking-widest flex items-center gap-2.5 transition-all ${slide.secondaryClass}`}
                    >
                      <Globe size={16} /> Try Live Sandbox
                    </MagneticButton>
                  </div>
                </div>

                {renderHeroVisual(slide.id)}
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {/* Seamless Tilted Marquee Ribbon */}
      <div className="w-full overflow-hidden py-3 relative z-20">
        <div className="w-full bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 text-black py-3.5 sm:py-4 overflow-hidden flex whitespace-nowrap rotate-[-1deg] scale-105 shadow-[0_0_35px_rgba(34,211,238,0.2)]">
          <div className="animate-marquee font-black uppercase tracking-[0.2em] text-[11px] sm:text-sm flex shrink-0">
            {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
              <span key={idx} className="inline-flex items-center gap-8 pr-8">
                <span>{item}</span>
                <span>•</span>
              </span>
            ))}
          </div>
        </div>
      </div>

      <InteractiveProductMovie
        onOpenDemo={() => setDemoOpen(true)}
        onSignIn={handleSignIn}
        isDesktop={isDesktop}
      />

      <DomainBlueprintsSection onOpenDemo={() => setDemoOpen(true)} />

      <LiveWorkflowOrchestrator onOpenDemo={() => setDemoOpen(true)} />

      {/* Statement Banner */}
      <ScrollScene className="py-16 sm:py-24 lg:py-28 relative z-10 overflow-hidden border-y border-white/[0.06]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(34,211,238,0.1),transparent_70%)] pointer-events-none" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center relative z-10">
          <p className="text-[10px] sm:text-[11px] font-mono font-bold uppercase tracking-[0.25em] text-cyan-300 mb-4 sm:mb-6">
            Engineering Approach
          </p>
          <h2 className="text-[1.75rem] sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.15] text-white/90">
            Multi-role apps get messy fast without{" "}
            <span className="text-white/35">clear permission boundaries.</span>{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400">
              Every route here checks identity and role server-side.
            </span>
          </h2>
        </div>
      </ScrollScene>

      {/* Feature Grid */}
      <ScrollScene
        id="expertise-section"
        className="py-16 sm:py-28 lg:py-32 relative z-10 scroll-mt-20"
      >
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="mb-10 sm:mb-16 md:flex justify-between items-end">
            <div>
              <p className="text-[11px] sm:text-xs font-black uppercase tracking-[0.25em] text-cyan-400 mb-3">
                What Is Shipped
              </p>
              <h2 className="text-[2.2rem] sm:text-6xl md:text-7xl font-black tracking-tighter leading-none max-w-2xl">
                CORE <br />
                <span className="text-white/30">MODULES.</span>
              </h2>
            </div>
            <p className="text-white/50 text-sm sm:text-base font-medium max-w-md mt-4 md:mt-0 leading-relaxed">
              Full-stack MERN codebase hosted on Render and Vercel with clean controller separation, server-side validation, and role-based dashboards.
            </p>
          </div>

          <div className="flex items-center justify-end gap-1 text-[10px] font-mono text-white/40 uppercase tracking-widest mb-3 md:hidden">
            <span>Swipe Cards</span> <ChevronRight size={13} />
          </div>

          <div className="flex md:grid md:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-3 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar">
            <UltraCard
              num="01"
              icon={<Code size={24} />}
              title="Checkout Engine"
              desc="Category-specific coupon checks, GST calculation, cascading Indian state/city inputs, and PDF invoices."
            />
            <UltraCard
              num="02"
              icon={<ShieldCheck size={24} />}
              title="4-Tier RBAC"
              desc="Express middleware enforcing User, Manager, Admin, and SuperAdmin permissions on every protected route."
            />
            <UltraCard
              num="03"
              icon={<Zap size={24} />}
              title="Gemini Chatbot"
              desc="Google Gemini API integration backed by local RegEx fallback logic to handle rate limits smoothly."
            />
            <UltraCard
              num="04"
              icon={<LineChart size={24} />}
              title="Audit & Stats"
              desc="Centralized MongoDB audit logs and aggregation pipelines for fast admin dashboard summaries."
            />
          </div>
        </div>
      </ScrollScene>

      <ArchitectureSnapshotSection />

      {/* Core Blueprint & Tech Bento */}
      <ScrollScene className="py-16 sm:py-28 lg:py-32 relative z-10 bg-white/[0.015] border-y border-white/[0.06]">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 items-center">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-black uppercase tracking-[0.25em] text-fuchsia-400 mb-3">
              Tech Architecture
            </p>
            <h2 className="text-[2.2rem] sm:text-6xl md:text-7xl font-black tracking-tighter leading-[0.92] mb-8">
              STACK <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-400">
                HIGHLIGHTS.
              </span>
            </h2>
            <div className="space-y-6">
              <SpecRow
                title="Unified Axios Client & Guards"
                desc="Centralized request/response interceptors handle Bearer tokens, expiry logouts, and suspended-account checks cleanly."
              />
              <SpecRow
                title="Single-Use Reset Flow & Rate Limits"
                desc="Password recovery uses signed 10-minute reset tokens tied to the current hash plus IP-based recovery throttling."
              />
              <SpecRow
                title="MongoDB Aggregation Engine"
                desc="Optimized analytics queries using aggregation pipelines to cut admin dashboard load times by ~40%."
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-5 min-w-0">
            <BentoBox
              icon={<Server size={24} className="text-cyan-400" />}
              title="MERN"
              subtitle="Node • Express • React"
              bg="from-cyan-500/20 to-transparent"
            />
            <BentoBox
              icon={<Database size={24} className="text-fuchsia-400" />}
              title="MongoDB"
              subtitle="Atlas • Mongoose ODM"
              bg="from-fuchsia-500/20 to-transparent"
            />
            <BentoBox
              icon={<Shield size={24} className="text-emerald-400" />}
              title="JWT"
              subtitle="Signed Session Auth"
              bg="from-emerald-500/20 to-transparent"
            />
            <BentoBox
              icon={<Cpu size={24} className="text-amber-400" />}
              title="Gemini"
              subtitle="API + RegEx Fallback"
              bg="from-amber-500/20 to-transparent"
            />
          </div>
        </div>
      </ScrollScene>

      {/* Honest Interactive Guide (Replaces Generic Fake Reviews) */}
      <ScrollScene className="py-16 sm:py-28 lg:py-32 relative z-10">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 sm:mb-14 gap-5">
            <div>
              <p className="text-[11px] sm:text-xs font-black uppercase tracking-[0.25em] text-cyan-400 mb-3">
                Try It Yourself
              </p>
              <h2 className="text-[2rem] sm:text-5xl lg:text-6xl font-black tracking-tighter leading-none">
                TEST IN 60 SECONDS.
              </h2>
            </div>
            <div className="flex items-center gap-2.5 bg-white/[0.03] border border-white/10 px-4 py-3 rounded-2xl w-max">
              <ClipboardCheck size={18} className="text-emerald-400" />
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-white/75">
                No Signup Needed for Sandbox
              </span>
            </div>
          </div>

          <div className="flex items-center justify-end gap-1 text-[10px] font-mono text-white/40 uppercase tracking-widest mb-3 md:hidden">
            <span>Swipe Steps</span> <ChevronRight size={13} />
          </div>

          <div className="flex md:grid md:grid-cols-3 gap-4 sm:gap-6 overflow-x-auto md:overflow-visible snap-x snap-mandatory pb-3 md:pb-0 -mx-4 px-4 md:mx-0 md:px-0 no-scrollbar">
            {VERIFICATION_STEPS.map((item) => (
              <VerificationCard
                key={item.step}
                item={item}
                onSelect={() => handleDemoSelect(item.role)}
              />
            ))}
          </div>
        </div>
      </ScrollScene>

      {/* Bottom CTA (Sign In + Sandbox Pair) */}
      <ScrollScene className="py-24 sm:py-32 relative z-10 overflow-hidden">
        <div className="hidden md:block absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[720px] aspect-square bg-gradient-to-b from-cyan-500/20 to-fuchsia-500/20 rounded-full blur-[110px] -z-10" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[11px] sm:text-xs font-black uppercase tracking-[0.25em] text-cyan-300 mb-5">
            Live Portal & Demo Sandbox
          </p>
          <h2 className="text-[3rem] sm:text-7xl md:text-[104px] font-black tracking-tighter leading-[0.88] mb-8 sm:mb-10">
            EXPLORE{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500">
              IT LIVE.
            </span>
          </h2>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3.5 max-w-xl mx-auto">
            <MagneticButton
              onClick={handleSignIn}
              className="justify-center bg-white text-black px-8 sm:px-10 py-4 sm:py-5 rounded-full font-black text-xs sm:text-base uppercase tracking-widest hover:bg-cyan-300 hover:shadow-[0_0_50px_rgba(34,211,238,0.4)] transition-all inline-flex items-center gap-2.5"
            >
              <LogIn size={18} /> Sign In to Portal <ArrowRight size={18} />
            </MagneticButton>
            <MagneticButton
              onClick={() => setDemoOpen(true)}
              className="justify-center bg-cyan-500/15 hover:bg-cyan-400/25 border border-cyan-400/40 text-cyan-200 hover:text-white px-8 sm:px-10 py-4 sm:py-5 rounded-full font-black text-xs sm:text-base uppercase tracking-widest transition-all inline-flex items-center gap-2.5"
            >
              <Globe size={18} /> Try Live Sandbox
            </MagneticButton>
          </div>
        </div>
      </ScrollScene>

      {/* Footer */}
      <footer className="border-t border-white/[0.06] py-8 px-4 sm:px-6 relative z-10 bg-black/75">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center text-[11px] sm:text-xs font-bold uppercase tracking-widest text-white/35 text-center md:text-left">
          <div>H&P Solutions © {new Date().getFullYear()} • MERN Service Portal</div>
          <div className="flex flex-wrap justify-center gap-6 sm:gap-8 mt-4 md:mt-0">
            <Link to="/login" className="hover:text-white transition-colors">
              Sign In
            </Link>
            <button
              type="button"
              onClick={() => setDemoOpen(true)}
              className="hover:text-cyan-300 transition-colors"
            >
              Sandbox
            </button>
            <button
              type="button"
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-white transition-colors"
            >
              Privacy
            </button>
            <button
              type="button"
              onClick={() => setTermsOpen(true)}
              className="hover:text-white transition-colors"
            >
              Terms
            </button>
          </div>
        </div>
      </footer>

      {/* Live Sandbox Role Picker Modal */}
      <AnimatePresence>
        {demoOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Live Sandbox Role Picker"
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
              onClick={() => setDemoOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 16 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-5xl bg-[#060811] border border-white/15 rounded-3xl overflow-hidden shadow-[0_0_100px_rgba(34,211,238,0.18)] max-h-[90vh] flex flex-col"
            >
              <div className="p-5 sm:p-9 border-b border-white/[0.07] flex justify-between items-start gap-4 bg-gradient-to-b from-cyan-950/30 to-transparent shrink-0">
                <div className="min-w-0">
                  <h2 className="text-2xl sm:text-5xl font-black tracking-tighter text-white">
                    LIVE <span className="text-cyan-400">SANDBOX.</span>
                  </h2>
                  <p className="text-white/45 mt-1.5 text-[11px] sm:text-sm uppercase tracking-wider font-bold">
                    Pick a role to auto-login into the isolated 4-Tier RBAC demo
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDemoOpen(false)}
                  aria-label="Close modal"
                  className="text-white/40 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-2 sm:p-2.5 transition-colors shrink-0"
                >
                  <X size={22} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.06] overflow-y-auto">
                <HoloCard
                  icon={<User size={26} />}
                  title="Client Node"
                  badge="TIER 01"
                  desc="Browse services, test coupons/GST checkout, and chat with Gemini support."
                  onClick={() => handleDemoSelect("user")}
                  theme="cyan"
                />
                <HoloCard
                  icon={<Users size={26} />}
                  title="Manager Node"
                  badge="TIER 02"
                  desc="Review orders, approve workflows, and update operational notes."
                  onClick={() => handleDemoSelect("manager")}
                  theme="fuchsia"
                />
                <HoloCard
                  icon={<Shield size={26} />}
                  title="Admin Node"
                  badge="TIER 03"
                  desc="Manage catalog, user activations, reviews, and analytics stats."
                  onClick={() => handleDemoSelect("admin")}
                  theme="emerald"
                />
                <HoloCard
                  icon={<Key size={26} />}
                  title="Super Admin"
                  badge="TIER 04"
                  desc="Global audit logs, role controls, and demo-only white-label mode switcher."
                  onClick={() => handleDemoSelect("superadmin")}
                  theme="rose"
                />
              </div>

              <div className="px-5 sm:px-9 py-3.5 border-t border-white/[0.08] bg-black/50 flex flex-col sm:flex-row items-center justify-between gap-2.5 shrink-0">
                <span className="text-xs text-white/50 font-medium">
                  Have a registered production account?
                </span>
                <button
                  type="button"
                  onClick={handleSignIn}
                  className="text-xs font-black uppercase tracking-widest text-cyan-300 hover:text-white inline-flex items-center gap-1.5 transition-colors"
                >
                  <LogIn size={14} /> Sign In Normally <ArrowRight size={14} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Privacy & Terms Modals */}
      <AnimatePresence>
        {privacyOpen && (
          <Modal title="Privacy Policy" close={() => setPrivacyOpen(false)}>
            <p>
              H&P Solutions uses Bcrypt password hashing, signed JWT authentication, and demo-scoped session controls to keep sandbox walkthroughs separate from registered account data.
            </p>
          </Modal>
        )}
        {termsOpen && (
          <Modal title="Terms of Service" close={() => setTermsOpen(false)}>
            <p>
              By accessing the H&P Solutions portal and sandbox environment, you agree to respect role-based access rules. Demo accounts run on isolated sample records and may be reset periodically.
            </p>
          </Modal>
        )}
      </AnimatePresence>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        html { scroll-behavior: smooth; }
        body { overscroll-behavior-y: none; -webkit-overflow-scrolling: touch; }
        .no-scrollbar::-webkit-scrollbar { display: none; }
        .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
        .custom-bullet { width: 32px; height: 3px; background: rgba(255,255,255,0.22); display: inline-block; margin: 0 4px; cursor: pointer; transition: all 0.35s ease; border-radius: 999px; }
        .swiper-pagination-bullet-active.custom-bullet { background: #22d3ee; width: 48px; box-shadow: 0 0 14px #22d3ee; }
        @media (min-width: 640px) {
          .custom-bullet { width: 42px; margin: 0 5px; }
          .swiper-pagination-bullet-active.custom-bullet { width: 58px; }
        }
        @keyframes marquee { 0% { transform: translateX(0%); } 100% { transform: translateX(-50%); } }
        .animate-marquee { animation: marquee 24s linear infinite; }
        @media (prefers-reduced-motion: reduce) {
          .animate-marquee { animation: none; }
        }
        @keyframes scanLine { 0% { top: 0%; } 100% { top: 100%; } }
        .animate-scan { animation: scanLine 2.2s linear infinite; }
        .preserve-3d { transform-style: preserve-3d; }
        .perspective-1000 { perspective: 1200px; }
      `
        }}
      />
    </div>
  );
}

function UltraCard({ num, icon, title, desc }) {
  return (
    <div className="w-[82vw] max-w-[320px] shrink-0 snap-center md:w-auto md:max-w-none flex">
      <SpotlightCard className="p-6 sm:p-8 rounded-3xl border border-white/[0.08] bg-[#080B14] md:bg-white/[0.025] hover:border-cyan-400/35 md:hover:-translate-y-1.5 transition-transform group flex flex-col justify-between">
        <div className="flex justify-between items-start mb-8 sm:mb-12">
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-white/60 group-hover:text-cyan-300 group-hover:scale-110 transition-all duration-300">
            {icon}
          </div>
          <div className="text-xs font-mono font-black text-white/20 group-hover:text-cyan-400/60 transition-colors">
            {num}
          </div>
        </div>
        <div>
          <h3 className="text-xl sm:text-2xl font-black mb-2.5 uppercase tracking-tight">
            {title}
          </h3>
          <p className="text-white/50 text-sm font-medium leading-relaxed">
            {desc}
          </p>
        </div>
      </SpotlightCard>
    </div>
  );
}

function SpecRow({ title, desc }) {
  return (
    <div className="flex items-start gap-3.5 border-b border-white/[0.07] pb-5 group">
      <CheckCircle2
        className="text-cyan-400 shrink-0 mt-1 group-hover:scale-110 transition-transform"
        size={19}
      />
      <div className="min-w-0">
        <h4 className="text-lg sm:text-xl font-bold uppercase tracking-tight mb-1 group-hover:text-cyan-300 transition-colors">
          {title}
        </h4>
        <p className="text-white/50 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function BentoBox({ icon, title, subtitle, bg }) {
  return (
    <SpotlightCard
      className={`p-5 sm:p-8 border border-white/[0.08] bg-gradient-to-b ${bg} rounded-2xl sm:rounded-3xl md:hover:-translate-y-1 transition-transform group`}
    >
      <div className="flex flex-col justify-center items-center text-center">
        <div className="mb-3 p-3 rounded-2xl bg-black/50 border border-white/10 group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        <h3 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter">
          {title}
        </h3>
        <p className="text-white/45 text-[9px] sm:text-[10px] font-black uppercase tracking-widest mt-1.5">
          {subtitle}
        </p>
      </div>
    </SpotlightCard>
  );
}

function VerificationCard({ item, onSelect }) {
  const t = ROLE_THEMES[item.theme] || ROLE_THEMES.cyan;
  return (
    <div className="w-[84vw] max-w-[330px] shrink-0 snap-center md:w-auto md:max-w-none flex">
      <SpotlightCard
        glowColor="rgba(34,211,238,0.14)"
        className={`p-6 sm:p-8 rounded-3xl border border-white/[0.08] bg-[#080B14] md:bg-white/[0.025] ${t.border} md:hover:-translate-y-1.5 transition-transform group flex flex-col justify-between`}
      >
        <div>
          <div className="flex items-center justify-between gap-2 mb-5">
            <span
              className={`px-2.5 py-1 rounded-full border text-[10px] font-mono font-bold uppercase tracking-wider ${t.badge}`}
            >
              {item.badge}
            </span>
            <span className="text-[10px] font-mono text-white/35 font-bold">
              {item.step}
            </span>
          </div>
          <h3 className="text-xl font-black text-white tracking-tight mb-2.5">
            {item.title}
          </h3>
          <p className="text-white/55 text-sm font-medium leading-relaxed mb-6">
            {item.desc}
          </p>
        </div>

        <button
          type="button"
          onClick={onSelect}
          className="pt-4 border-t border-white/[0.07] w-full flex items-center justify-between text-xs font-black uppercase tracking-wider text-white/80 group-hover:text-cyan-300 transition-colors"
        >
          <span>{item.cta}</span>
          <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </SpotlightCard>
    </div>
  );
}

function HoloCard({ icon, title, badge, desc, onClick, theme }) {
  const t = ROLE_THEMES[theme] || ROLE_THEMES.cyan;
  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`p-5 sm:p-10 cursor-pointer group relative overflow-hidden bg-[#060811] hover:bg-white/[0.03] transition-colors border-b border-white/[0.05] ${t.border}`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${t.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div className={`${t.icon} group-hover:scale-110 transition-all duration-300`}>
            {icon}
          </div>
          <span
            className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${t.badge}`}
          >
            {badge}
          </span>
        </div>
        <h4 className="text-xl sm:text-3xl font-black uppercase tracking-tighter text-white/80 group-hover:text-white transition-colors mb-1.5">
          {title}
        </h4>
        <p className="text-white/45 text-xs sm:text-sm font-medium leading-relaxed">
          {desc}
        </p>
      </div>
      <div
        className={`hidden md:block absolute top-0 left-0 w-full h-[2px] opacity-0 group-hover:opacity-100 group-hover:animate-scan ${t.laser}`}
      />
    </motion.div>
  );
}

function Modal({ title, children, close }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[110] flex items-center justify-center p-4"
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={close}
      />
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 16, scale: 0.96 }}
        className="bg-[#090B14] p-6 sm:p-10 border border-white/15 max-w-lg w-full relative z-10 rounded-3xl shadow-2xl"
      >
        <h2 className="font-black text-2xl sm:text-3xl uppercase tracking-tighter mb-4">
          {title}
        </h2>
        <div className="text-white/60 font-medium leading-relaxed mb-7 text-sm sm:text-base">
          {children}
        </div>
        <button
          type="button"
          onClick={close}
          className="w-full bg-white text-black font-black py-3.5 sm:py-4 rounded-xl uppercase tracking-widest text-xs hover:bg-slate-200 transition-colors"
        >
          Acknowledge
        </button>
      </motion.div>
    </div>
  );
}