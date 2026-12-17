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
  Star,
  Zap,
  X,
  Code,
  LineChart,
  MessageSquareQuote,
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
  ShoppingCart
} from "lucide-react";

// --- Framer Motion Variants ---
const textReveal = {
  hidden: { y: "120%", opacity: 0, rotate: 2 },
  show: {
    y: 0,
    opacity: 1,
    rotate: 0,
    transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] }
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.15 }
  }
};

const fadeUpVariant = {
  hidden: { opacity: 0, y: 36, scale: 0.98 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 65, damping: 18 }
  }
};

const floatAnim = {
  y: [0, -14, 0],
  transition: { duration: 6, repeat: Infinity, ease: "easeInOut" }
};

const floatVariantReverse = {
  y: [0, 14, 0],
  transition: { duration: 5, repeat: Infinity, ease: "easeInOut" }
};

// --- Explicit Theme Map (Prevents Tailwind Purge in Production) ---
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

// --- Scroll-Glide Luxury Section Wrapper ---
function ScrollScene({ children, className = "", id }) {
  return (
    <motion.section
      id={id}
      initial={{ opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

// --- 1. Live Interactive Neural Wallpaper (HTML5 Canvas) ---
function LiveConstellationCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: -1000, y: -1000, radius: 170 };
    const particleCount = Math.min(75, Math.floor((width * height) / 18000));
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        size: Math.random() * 1.8 + 0.8,
        hue: Math.random() > 0.5 ? "34, 211, 238" : "217, 70, 239"
      });
    }

    const handleResize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };

    const handleMouseMove = (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener("resize", handleResize);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseleave", handleMouseLeave);

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        const dxMouse = mouse.x - p.x;
        const dyMouse = mouse.y - p.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);

        let alpha = 0.35;
        if (distMouse < mouse.radius) {
          const force = (mouse.radius - distMouse) / mouse.radius;
          p.x -= dxMouse * force * 0.015;
          p.y -= dyMouse * force * 0.015;
          alpha = 0.85;

          ctx.beginPath();
          ctx.strokeStyle = `rgba(34, 211, 238, ${force * 0.35})`;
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
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 130) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - dist / 130) * 0.08})`;
            ctx.lineWidth = 0.6;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 z-0 pointer-events-none opacity-80"
    />
  );
}

// --- 2. Global Cursor Aura & Click Ripple Layer ---
function LuxuryCursorLayer() {
  const mouseX = useMotionValue(-400);
  const mouseY = useMotionValue(-400);
  const smoothX = useSpring(mouseX, { stiffness: 120, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 120, damping: 24 });
  const [ripples, setRipples] = useState([]);

  useEffect(() => {
    const onMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };

    const onClick = (e) => {
      const id = Date.now() + Math.random();
      setRipples((prev) => [
        ...prev.slice(-4),
        { id, x: e.clientX, y: e.clientY }
      ]);
      setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 700);
    };

    window.addEventListener("mousemove", onMove);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("click", onClick);
    };
  }, [mouseX, mouseY]);

  return (
    <div className="fixed inset-0 z-[5] pointer-events-none overflow-hidden">
      <motion.div
        style={{ x: smoothX, y: smoothY }}
        className="hidden md:block fixed -top-[220px] -left-[220px] w-[440px] h-[440px] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.11)_0%,rgba(217,70,239,0.05)_40%,transparent_72%)] blur-2xl"
      />

      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.7, scale: 0 }}
            animate={{ opacity: 0, scale: 2.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
            style={{ left: r.x - 24, top: r.y - 24 }}
            className="fixed w-12 h-12 rounded-full border border-cyan-400/70 shadow-[0_0_20px_rgba(34,211,238,0.45)]"
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// --- 3. Magnetic Luxury Button ---
function MagneticButton({ children, onClick, className = "" }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 16 });
  const springY = useSpring(y, { stiffness: 220, damping: 16 });

  const handleMouseMove = (e) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    x.set(relX * 0.22);
    y.set(relY * 0.22);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.94 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.button>
  );
}

// --- 4. Mouse-Tracking 3D Tilt Stage ---
function Tilt3DStage({ children, className = "" }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [14, -14]), {
    stiffness: 140,
    damping: 18
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-16, 16]), {
    stiffness: 140,
    damping: 18
  });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    x.set(px);
    y.set(py);
  };

  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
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

// --- 5. Stripe-Style Spotlight Glass Card ---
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
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

// --- CINEMA UPGRADE 1: Apple-Style Scroll-Lift Auto-Playing 4-Role Product Movie ---
function InteractiveProductMovie({ onOpenDemo }) {
  const stageRef = useRef(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ["start end", "center center"]
  });

  const rawRotateX = useTransform(scrollYProgress, [0, 1], [15, 0]);
  const rawScale = useTransform(scrollYProgress, [0, 1], [0.91, 1]);
  const rotateX = useSpring(rawRotateX, { stiffness: 120, damping: 24 });
  const scale = useSpring(rawScale, { stiffness: 120, damping: 24 });

  const scenes = [
    {
      id: "client",
      tier: "TIER 01",
      role: "Client Portal",
      url: "portal.hpsolutions.io/services",
      color: "cyan",
      cursorPos: { x: "72%", y: "66%" },
      headline: "Instant Service & Cart Checkout",
      statusText: "Order #HP-4092 Dispatched • UPI Verified",
      icon: <ShoppingCart size={15} />
    },
    {
      id: "manager",
      tier: "TIER 02",
      role: "Manager Ops",
      url: "portal.hpsolutions.io/manager/orders",
      color: "fuchsia",
      cursorPos: { x: "78%", y: "50%" },
      headline: "One-Click Workflow Approvals",
      statusText: "Pipeline Status Updated → Processing",
      icon: <Users size={15} />
    },
    {
      id: "admin",
      tier: "TIER 03",
      role: "Admin Analytics",
      url: "portal.hpsolutions.io/admin/stats",
      color: "emerald",
      cursorPos: { x: "60%", y: "42%" },
      headline: "Live Revenue & Role Control",
      statusText: "MongoDB Aggregation • -40% Latency",
      icon: <LineChart size={15} />
    },
    {
      id: "superadmin",
      tier: "TIER 04",
      role: "SuperAdmin Vault",
      url: "portal.hpsolutions.io/superadmin/audit-logs",
      color: "rose",
      cursorPos: { x: "66%", y: "58%" },
      headline: "Immutable Security Audit Stream",
      statusText: "Forensic Hash Sealed • Zero Tampering",
      icon: <Key size={15} />
    }
  ];

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(() => {
      setSceneIdx((prev) => (prev + 1) % scenes.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [isPlaying, scenes.length]);

  const active = scenes[sceneIdx];
  const t = ROLE_THEMES[active.color] || ROLE_THEMES.cyan;

  return (
    <section ref={stageRef} className="py-24 sm:py-32 relative z-10">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/25 text-fuchsia-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
              <Play size={12} className="fill-fuchsia-300" /> Auto-Playing Product Walkthrough
            </div>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-[0.95]">
              WATCH THE 4-TIER{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400">
                ENGINE MORPH.
              </span>
            </h2>
          </div>

          <p className="text-white/50 text-sm max-w-md font-medium leading-relaxed">
            Our live service & order cart is a{" "}
            <span className="text-white font-semibold">working RBAC blueprint</span>—watch how one user action ripples seamlessly across all 4 isolated dashboards.
          </p>
        </div>

        {/* Scroll-Driven 3D Lift Container */}
        <div className="perspective-1000">
          <motion.div
            style={{ rotateX, scale }}
            className="bg-[#070A14]/95 backdrop-blur-3xl rounded-[2.25rem] border border-white/[0.12] shadow-[0_40px_120px_rgba(0,0,0,0.92)] overflow-hidden relative"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 z-20" />

            {/* Browser Chrome Top Bar */}
            <div className="px-5 sm:px-7 py-4 bg-white/[0.03] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                <span className="w-3 h-3 rounded-full bg-amber-400/80" />
                <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
              </div>

              <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/60 border border-white/[0.08] font-mono text-[11px] text-white/65 max-w-full truncate">
                <Lock size={11} className="text-emerald-400 shrink-0" />
                <span className="truncate">{active.url}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsPlaying((p) => !p)}
                  className="px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[10px] font-mono font-bold uppercase tracking-wider text-white/80 inline-flex items-center gap-1.5 transition-colors"
                >
                  {isPlaying ? <Pause size={12} /> : <Play size={12} />}
                  {isPlaying ? "Playing" : "Paused"}
                </button>
              </div>
            </div>

            {/* Browser Interior: Sidebar + Morphing Screen */}
            <div className="grid lg:grid-cols-12 min-h-[420px] relative">
              {/* Left Interactive Role Rail */}
              <div className="lg:col-span-3 border-b lg:border-b-0 lg:border-r border-white/[0.07] p-4 sm:p-5 bg-black/30 flex lg:flex-col gap-2 overflow-x-auto">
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
                      className={`text-left px-3.5 py-3 rounded-2xl border transition-all shrink-0 lg:w-full relative overflow-hidden ${
                        isCurrent
                          ? "bg-white/[0.07] border-white/20 text-white"
                          : "bg-transparent border-transparent text-white/45 hover:text-white/80 hover:bg-white/[0.03]"
                      }`}
                    >
                      {isCurrent && (
                        <motion.span
                          layoutId="movieSidebarAccent"
                          className={`absolute left-0 top-2 bottom-2 w-1 rounded-full ${st.dot}`}
                        />
                      )}
                      <div className="flex items-center justify-between gap-2 mb-1 pl-1">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-widest opacity-65">
                          {sc.tier}
                        </span>
                        {sc.icon}
                      </div>
                      <p className="text-xs sm:text-sm font-black pl-1 whitespace-nowrap">
                        {sc.role}
                      </p>
                    </button>
                  );
                })}
              </div>

              {/* Right Morphing Live UI Stage */}
              <div className="lg:col-span-9 p-6 sm:p-8 relative overflow-hidden flex flex-col justify-between bg-[radial-gradient(ellipse_75%_65%_at_65%_20%,rgba(34,211,238,0.09),transparent_70%)]">
                {/* Animated Demo Cursor (Video-Walkthrough Illusion) */}
                <motion.div
                  animate={{ left: active.cursorPos.x, top: active.cursorPos.y }}
                  transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
                  className="hidden sm:flex pointer-events-none absolute z-30 items-center gap-1.5"
                >
                  <div className="relative">
                    <MousePointer2
                      size={20}
                      className="text-cyan-300 fill-cyan-400/40 drop-shadow-[0_0_12px_rgba(34,211,238,0.9)]"
                    />
                    <span className="absolute -inset-2 rounded-full border border-cyan-300/60 animate-ping" />
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-cyan-400 text-black font-mono text-[9px] font-black uppercase shadow-lg">
                    {active.role}
                  </span>
                </motion.div>

                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -16, scale: 0.98 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="space-y-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest border ${t.badge}`}
                        >
                          {active.tier} • {active.role}
                        </span>
                        <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tight mt-2">
                          {active.headline}
                        </h3>
                      </div>

                      <div className="px-3.5 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-mono font-bold flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        {active.statusText}
                      </div>
                    </div>

                    {/* Role-Specific Animated Mini-Screen */}
                    {active.id === "client" && (
                      <div className="grid sm:grid-cols-3 gap-4">
                        {[
                          { name: "Enterprise Cloud Setup", price: "₹14,999", badge: "IN CART" },
                          { name: "RBAC Security Audit", price: "₹8,499", badge: "POPULAR" },
                          { name: "24/7 SLA Support Pack", price: "₹4,999", badge: "VERIFIED" }
                        ].map((item, i) => (
                          <div
                            key={i}
                            className={`p-4 rounded-2xl border ${
                              i === 0
                                ? "bg-cyan-500/10 border-cyan-400/40"
                                : "bg-black/50 border-white/[0.08]"
                            }`}
                          >
                            <span className="text-[9px] font-mono font-bold text-cyan-300 uppercase tracking-widest">
                              {item.badge}
                            </span>
                            <p className="text-sm font-black text-white mt-1.5">
                              {item.name}
                            </p>
                            <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/[0.07]">
                              <span className="font-mono text-xs font-bold text-white/85">
                                {item.price}
                              </span>
                              <span className="px-2.5 py-1 rounded-lg bg-cyan-400 text-black text-[10px] font-black uppercase">
                                {i === 0 ? "Booked ✓" : "Add"}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {active.id === "manager" && (
                      <div className="space-y-3">
                        {[
                          { id: "#HP-4092", client: "rahul@enterprise.in", svc: "Enterprise Cloud Setup", st: "Approved" },
                          { id: "#HP-4091", client: "meera@campus.edu", svc: "RBAC Security Audit", st: "Processing" },
                          { id: "#HP-4089", client: "ops@citycare.org", svc: "24/7 SLA Support Pack", st: "Dispatched" }
                        ].map((ord, i) => (
                          <div
                            key={ord.id}
                            className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
                              i === 0
                                ? "bg-fuchsia-500/10 border-fuchsia-400/40"
                                : "bg-black/50 border-white/[0.08]"
                            }`}
                          >
                            <div>
                              <p className="text-sm font-black text-white">
                                <span className="font-mono text-fuchsia-300 mr-2">
                                  {ord.id}
                                </span>
                                {ord.svc}
                              </p>
                              <p className="text-[11px] font-mono text-white/45 mt-0.5">
                                {ord.client}
                              </p>
                            </div>
                            <span className="px-3 py-1 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-mono font-black uppercase">
                              {ord.st}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}

                    {active.id === "admin" && (
                      <div className="grid sm:grid-cols-3 gap-4">
                        {[
                          { k: "Gross Volume", v: "₹4,82,500", sub: "+28% this month" },
                          { k: "Active Nodes", v: "148 Users", sub: "12 Managers • 3 Admins" },
                          { k: "Avg Fulfillment", v: "14 mins", sub: "99.9% SLA Met" }
                        ].map((stat, i) => (
                          <div
                            key={i}
                            className="p-5 rounded-2xl bg-black/55 border border-emerald-400/25"
                          >
                            <p className="text-[10px] font-mono uppercase tracking-widest text-white/45">
                              {stat.k}
                            </p>
                            <p className="text-2xl font-black text-white mt-2">
                              {stat.v}
                            </p>
                            <p className="text-[11px] font-mono text-emerald-300 mt-1.5">
                              {stat.sub}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    {active.id === "superadmin" && (
                      <div className="p-4 rounded-2xl bg-black/65 border border-rose-500/30 font-mono text-xs space-y-2.5">
                        {[
                          { ev: "ROLE_ELEVATED", by: "root@hpsolutions.com", st: "INFO" },
                          { ev: "ORDER_APPROVED", by: "manager@hpsolutions.com", st: "INFO" },
                          { ev: "AUDIT_EXPORT_CSV", by: "superadmin@hpsolutions.com", st: "VERIFIED" }
                        ].map((row, i) => (
                          <div
                            key={i}
                            className="flex flex-wrap items-center justify-between gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]"
                          >
                            <div className="flex items-center gap-2.5">
                              <span className="text-rose-400 font-bold">
                                [{row.ev}]
                              </span>
                              <span className="text-white/70">{row.by}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
                              {row.st}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Bottom Timeline Scrubber + Open Sandbox Button */}
                <div className="mt-8 pt-5 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-2 w-full sm:w-64">
                    {scenes.map((sc, idx) => (
                      <div
                        key={sc.id}
                        onClick={() => setSceneIdx(idx)}
                        className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden cursor-pointer"
                      >
                        <motion.div
                          key={`${sc.id}-${sceneIdx}-${isPlaying}`}
                          initial={{ width: idx < sceneIdx ? "100%" : "0%" }}
                          animate={{
                            width:
                              idx === sceneIdx
                                ? "100%"
                                : idx < sceneIdx
                                ? "100%"
                                : "0%"
                          }}
                          transition={{
                            duration: idx === sceneIdx && isPlaying ? 3.4 : 0.25,
                            ease: "linear"
                          }}
                          className="h-full bg-gradient-to-r from-cyan-400 to-fuchsia-400"
                        />
                      </div>
                    ))}
                  </div>

                  <MagneticButton
                    onClick={onOpenDemo}
                    className="px-6 py-3 rounded-full bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 text-black font-black text-xs uppercase tracking-widest inline-flex items-center gap-2 shrink-0 w-fit"
                  >
                    Try This Live <ArrowRight size={14} />
                  </MagneticButton>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// --- CINEMA UPGRADE 2: Interactive Live Domain Morph Simulator ---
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
      desc: "Demonstrated live in our sandbox: catalogs, cart/orders, fulfillment pipelines, reviews, and multi-role oversight.",
      liveEvent: "LIVE BLUEPRINT: Order #HP-4092 → Manager Approved → Audit Sealed",
      pipeline: [
        { tier: "TIER 01", role: "Client / Buyer", action: "Browse services, checkout cart & track status" },
        { tier: "TIER 02", role: "Ops Manager", action: "Approve requests, update dispatch & add notes" },
        { tier: "TIER 03", role: "Platform Admin", action: "Manage catalog, coupons, users & revenue KPIs" },
        { tier: "TIER 04", role: "SuperAdmin", action: "Global role hierarchy & immutable forensic logs" }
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
      desc: "Structured role access for admissions, academic coordinators, faculty operations, and student/parent portals.",
      liveEvent: "CAMPUS FLOW: Admission Request → Coordinator Verified → Principal Log",
      pipeline: [
        { tier: "TIER 01", role: "Student / Parent", action: "Submit requests, track fees & view updates" },
        { tier: "TIER 02", role: "Faculty / Coordinator", action: "Verify submissions, schedules & approvals" },
        { tier: "TIER 03", role: "Campus Admin", action: "Manage departments, staff roles & analytics" },
        { tier: "TIER 04", role: "Trustee / SuperAdmin", action: "Multi-branch governance & compliance audit" }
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
      desc: "Role-separated queues, appointments & care workflows, ward coordination, and accountable activity trails.",
      liveEvent: "CARE FLOW: Booking #CR-118 → Desk Triage → Clinical Audit Logged",
      pipeline: [
        { tier: "TIER 01", role: "Patient", action: "Book appointments, lab services & view status" },
        { tier: "TIER 02", role: "Ward / Desk Lead", action: "Assign slots, manage queues & care notes" },
        { tier: "TIER 03", role: "Hospital Admin", action: "Oversee services, staff access & load stats" },
        { tier: "TIER 04", role: "Medical Director", action: "Strict access governance & security trail" }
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
      desc: "Ready-made RBAC guardrails, approval chains, analytics, and immutable audit trails for fast enterprise rollout.",
      liveEvent: "OPS FLOW: Procurement Ticket → Lead Sign-off → Executive Telemetry",
      pipeline: [
        { tier: "TIER 01", role: "Team Member", action: "Raise service/IT tickets & monitor SLAs" },
        { tier: "TIER 02", role: "Department Lead", action: "Approve workflows, budgets & escalations" },
        { tier: "TIER 03", role: "Operations Admin", action: "Control accounts, policies & live metrics" },
        { tier: "TIER 04", role: "Root Governance", action: "Enterprise-wide role override & CSV audit" }
      ]
    }
  ];

  useEffect(() => {
    if (!autoCycle) return;
    const t = setInterval(() => {
      setSelectedDomain((prev) => (prev + 1) % domains.length);
    }, 4500);
    return () => clearInterval(t);
  }, [autoCycle, domains.length]);

  const active = domains[selectedDomain];
  const t = ROLE_THEMES[active.theme] || ROLE_THEMES.cyan;

  return (
    <ScrollScene className="py-24 sm:py-32 relative z-10 border-t border-white/[0.06]">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-12 gap-6">
          <div>
            <p className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-cyan-400 mb-3">
              One Ready RBAC Core • Any Industry
            </p>
            <h2 className="text-4xl sm:text-6xl font-black tracking-tighter leading-[0.95]">
              WHERE H&P RBAC{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400">
                DELIVERS.
              </span>
            </h2>
          </div>

          {/* Interactive Pill Switcher */}
          <div className="inline-flex flex-wrap items-center p-1.5 rounded-2xl sm:rounded-full bg-[#080B14]/90 border border-white/[0.1] backdrop-blur-xl w-fit">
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
                  className={`relative px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-colors ${
                    isCurrent ? "text-black" : "text-white/55 hover:text-white"
                  }`}
                >
                  {isCurrent && (
                    <motion.span
                      layoutId="domainMorphPill"
                      transition={{ type: "spring", stiffness: 320, damping: 28 }}
                      className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300 shadow-[0_0_20px_rgba(34,211,238,0.35)]"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {d.icon} {d.shortLabel}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Animated Domain Architecture Stage */}
        <SpotlightCard
          glowColor={active.glow}
          className="rounded-[2.25rem] border border-white/[0.1] bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-10 shadow-[0_30px_100px_rgba(0,0,0,0.85)]"
        >
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Domain Pitch */}
            <div className="lg:col-span-5 space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -16 }}
                  transition={{ duration: 0.35 }}
                  className="space-y-5"
                >
                  <span
                    className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-widest border ${t.badge}`}
                  >
                    {active.icon} {active.code}
                  </span>

                  <h3 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-none">
                    {active.title}
                  </h3>

                  <p className="text-white/55 text-sm sm:text-base leading-relaxed">
                    {active.desc}
                  </p>

                  <div className="p-3.5 rounded-xl bg-black/60 border border-white/[0.08] font-mono text-[11px] text-cyan-300 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full animate-pulse ${t.dot}`} />
                    <span className="truncate">{active.liveEvent}</span>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <MagneticButton
                  onClick={onOpenDemo}
                  className="px-7 py-3.5 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-cyan-300 transition-colors inline-flex items-center gap-2"
                >
                  Launch Blueprint Sandbox <ArrowRight size={15} />
                </MagneticButton>
                {!autoCycle && (
                  <button
                    type="button"
                    onClick={() => setAutoCycle(true)}
                    className="text-xs font-mono text-white/45 hover:text-cyan-300 uppercase tracking-wider transition-colors"
                  >
                    Resume Auto-Tour
                  </button>
                )}
              </div>
            </div>

            {/* Right Animated 4-Tier Pipeline Morph */}
            <div className="lg:col-span-7">
              <div className="relative p-5 sm:p-6 rounded-3xl bg-black/55 border border-white/[0.08] overflow-hidden">
                {/* Animated Vertical Signal Beam */}
                <motion.div
                  animate={{ top: ["0%", "100%"] }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    ease: "linear"
                  }}
                  className="hidden sm:block absolute left-9 w-[2px] h-20 bg-gradient-to-b from-transparent via-cyan-400 to-transparent pointer-events-none z-0"
                />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={active.id}
                    initial={{ opacity: 0, x: 16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.35 }}
                    className="space-y-3 relative z-10"
                  >
                    {active.pipeline.map((step, i) => (
                      <motion.div
                        key={step.tier}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.08 }}
                        className="p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-2 transition-colors"
                      >
                        <div className="flex items-center gap-3.5">
                          <span
                            className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-black border shrink-0 ${t.badge}`}
                          >
                            {step.tier}
                          </span>
                          <div>
                            <p className="text-sm font-black text-white">
                              {step.role}
                            </p>
                            <p className="text-xs text-white/45">
                              {step.action}
                            </p>
                          </div>
                        </div>

                        <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider shrink-0">
                          RBAC GUARDED ✓
                        </span>
                      </motion.div>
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

// --- 6. Live Animated 4-Tier Workflow Handoff Graph (Relay-Style) ---
function LiveWorkflowOrchestrator({ onOpenDemo }) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % 4);
    }, 2200);
    return () => clearInterval(timer);
  }, []);

  const nodes = [
    {
      step: "01",
      role: "CLIENT NODE",
      action: "Order #HP-4092 Placed",
      meta: "UPI + GST Validated • 18ms",
      color: "cyan",
      icon: <User size={18} />
    },
    {
      step: "02",
      role: "MANAGER NODE",
      action: "Workflow Approved",
      meta: "State/City Guard Passed • 31ms",
      color: "fuchsia",
      icon: <Users size={18} />
    },
    {
      step: "03",
      role: "ADMIN ENGINE",
      action: "Aggregation Synced",
      meta: "MongoDB Pipeline (-40% latency)",
      color: "emerald",
      icon: <LineChart size={18} />
    },
    {
      step: "04",
      role: "SUPERADMIN VAULT",
      action: "Audit Trail Sealed",
      meta: "JWT + Immutable Log • 12ms",
      color: "rose",
      icon: <Key size={18} />
    }
  ];

  const liveEvents = [
    {
      time: "09:14:02",
      tag: "order.created",
      detail: "Client checkout #HP-4092 verified",
      ms: "18 ms"
    },
    {
      time: "09:14:03",
      tag: "rbac.guard",
      detail: "Manager role token authenticated",
      ms: "11 ms"
    },
    {
      time: "09:14:04",
      tag: "gemini.nlp",
      detail: "ServiceBot answered SLA query (0 errors)",
      ms: "42 ms"
    },
    {
      time: "09:14:05",
      tag: "audit.sealed",
      detail: "SuperAdmin immutable entry committed",
      ms: "12 ms"
    }
  ];

  return (
    <ScrollScene className="py-24 sm:py-32 relative z-10">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          {/* Left Narrative */}
          <div className="lg:col-span-5 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em]">
              <Radio size={12} className="animate-pulse" /> Automated Handoffs
            </div>

            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter leading-[0.94]">
              THE HANDOFFS <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-emerald-400">
                RUN THEMSELVES.
              </span>
            </h2>

            <p className="text-white/55 text-base sm:text-lg leading-relaxed">
              Every order, approval, notification, and audit event flows seamlessly across 4 isolated tiers—with zero manual glue code and zero data bleed.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <MagneticButton
                onClick={onOpenDemo}
                className="px-7 py-3.5 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-cyan-300 transition-colors inline-flex items-center gap-2"
              >
                Test Live Handoffs <ArrowRight size={15} />
              </MagneticButton>
            </div>
          </div>

          {/* Right Live Node Graph + Stream */}
          <div className="lg:col-span-7">
            <SpotlightCard
              glowColor="rgba(34,211,238,0.14)"
              className="bg-[#070A14]/90 backdrop-blur-3xl rounded-[2rem] border border-white/[0.1] p-6 sm:p-8 shadow-[0_30px_100px_rgba(0,0,0,0.9)]"
            >
              {/* Top Bar */}
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-4 mb-6">
                <div className="flex items-center gap-2.5 text-xs font-mono text-white/70">
                  <GitBranch size={15} className="text-cyan-400" />
                  <span>hp_orchestrator / 4-tier-pipeline</span>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 text-[10px] font-mono font-bold text-emerald-300">
                  4 NODES • LIVE
                </span>
              </div>

              {/* Animated Node Grid */}
              <div className="grid sm:grid-cols-2 gap-4 relative mb-6">
                {nodes.map((node, idx) => {
                  const isCurrent = activeStep === idx;
                  const t = ROLE_THEMES[node.color];
                  return (
                    <motion.div
                      key={node.step}
                      animate={{
                        scale: isCurrent ? 1.02 : 1,
                        borderColor: isCurrent
                          ? "rgba(34,211,238,0.55)"
                          : "rgba(255,255,255,0.08)"
                      }}
                      transition={{ duration: 0.35 }}
                      className={`p-4 rounded-2xl border relative overflow-hidden transition-colors ${
                        isCurrent ? "bg-white/[0.06]" : "bg-black/40"
                      }`}
                    >
                      {isCurrent && (
                        <motion.div
                          layoutId="workflowPulseBar"
                          className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400"
                        />
                      )}
                      <div className="flex items-center justify-between mb-2.5">
                        <span
                          className={`inline-flex items-center gap-1.5 text-[10px] font-mono font-black px-2 py-0.5 rounded-md border ${t.badge}`}
                        >
                          {node.icon} {node.role}
                        </span>
                        <span className="text-[10px] font-mono text-white/30">
                          {node.step}
                        </span>
                      </div>
                      <p className="text-sm font-black text-white tracking-tight">
                        {node.action}
                      </p>
                      <p className="text-[11px] font-mono text-white/45 mt-1">
                        {node.meta}
                      </p>
                    </motion.div>
                  );
                })}
              </div>

              {/* Live Latency Stream */}
              <div className="bg-black/60 rounded-2xl border border-white/[0.07] p-4 space-y-2 font-mono text-[11px]">
                {liveEvents.map((ev, i) => (
                  <div
                    key={i}
                    className={`flex items-center justify-between py-1.5 px-2.5 rounded-lg transition-colors ${
                      activeStep === i
                        ? "bg-cyan-500/10 text-white"
                        : "text-white/45"
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate pr-2">
                      <span className="text-white/30">{ev.time}</span>
                      <span className="text-cyan-300 font-bold">{ev.tag}</span>
                      <span className="truncate hidden sm:inline">
                        {ev.detail}
                      </span>
                    </div>
                    <span className="text-emerald-400 shrink-0 font-bold">
                      {ev.ms}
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

// --- 7. Live Telemetry & Circular Gauge Section ---
function LiveTelemetrySection() {
  const hourlyBars = [
    { hr: "09:00", val: 58 },
    { hr: "11:00", val: 76 },
    { hr: "13:00", val: 64 },
    { hr: "15:00", val: 92 },
    { hr: "17:00", val: 85 },
    { hr: "19:00", val: 72 },
    { hr: "21:00", val: 88 }
  ];

  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const progressOffset = circumference - (99.9 / 100) * circumference;

  return (
    <ScrollScene className="py-24 sm:py-32 relative z-10 border-t border-white/[0.06] bg-white/[0.01]">
      <div className="max-w-[1400px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-14 gap-6">
          <div>
            <p className="text-xs font-mono font-bold uppercase tracking-[0.28em] text-emerald-400 mb-3">
              Production Telemetry
            </p>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tighter">
              A DAY, SEEN FROM{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-emerald-400">
                H&P CORE.
              </span>
            </h2>
          </div>
          <p className="text-white/45 text-sm max-w-md font-medium leading-relaxed">
            Real-time MongoDB aggregation pipelines and resilient Gemini NLP fallbacks keep enterprise operations fast and predictable under load.
          </p>
        </div>

        <div className="grid lg:grid-cols-12 gap-6">
          {/* Hourly Activity Bar Chart */}
          <SpotlightCard
            glowColor="rgba(52,211,153,0.12)"
            className="lg:col-span-8 bg-[#070A14]/90 border border-white/[0.09] rounded-[2rem] p-6 sm:p-8 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-[10px] font-mono uppercase tracking-[0.22em] text-white/40">
                  API Throughput • Live Cluster
                </p>
                <h3 className="text-xl font-black text-white mt-1">
                  Automated Workflow Resolution
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold">
                -40% QUERY LATENCY
              </span>
            </div>

            <div className="grid grid-cols-7 gap-3 sm:gap-5 items-end h-52 pt-4">
              {hourlyBars.map((b, i) => (
                <div
                  key={b.hr}
                  className="flex flex-col items-center gap-3 h-full justify-end"
                >
                  <div className="w-full bg-white/[0.04] rounded-xl h-full flex items-end overflow-hidden border border-white/[0.06] p-1">
                    <motion.div
                      initial={{ height: 0 }}
                      whileInView={{ height: `${b.val}%` }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.9,
                        delay: i * 0.08,
                        ease: "easeOut"
                      }}
                      className="w-full rounded-lg bg-gradient-to-t from-cyan-500/40 via-cyan-400/80 to-emerald-300 shadow-[0_0_20px_rgba(34,211,238,0.25)]"
                    />
                  </div>
                  <span className="text-[10px] font-mono text-white/40">
                    {b.hr}
                  </span>
                </div>
              ))}
            </div>
          </SpotlightCard>

          {/* Glowing Circular Uptime Ring */}
          <SpotlightCard
            glowColor="rgba(34,211,238,0.16)"
            className="lg:col-span-4 bg-[#070A14]/90 border border-white/[0.09] rounded-[2rem] p-6 sm:p-8 flex flex-col items-center justify-center text-center"
          >
            <div className="relative w-36 h-36 flex items-center justify-center mb-5">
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
                  stroke="url(#uptimeGrad)"
                  strokeWidth="8"
                  strokeLinecap="round"
                  fill="none"
                  strokeDasharray={circumference}
                  initial={{ strokeDashoffset: circumference }}
                  whileInView={{ strokeDashoffset: progressOffset }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                />
                <defs>
                  <linearGradient id="uptimeGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" />
                    <stop offset="100%" stopColor="#34D399" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-white tracking-tighter">
                  99.9%
                </span>
                <span className="text-[9px] font-mono uppercase tracking-widest text-emerald-400">
                  Uptime SLA
                </span>
              </div>
            </div>

            <h3 className="text-lg font-black text-white">
              Zero-Downtime Architecture
            </h3>
            <p className="text-xs text-white/45 mt-2 leading-relaxed max-w-xs">
              Local RegEx fallback keeps AI support online even during external API rate limits.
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
  const navigate = useNavigate();

  const { scrollYProgress } = useScroll();
  const topProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001
  });

  const scrollToExpertise = () => {
    const section = document.getElementById("expertise-section");
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleDemoSelect = (role) => {
    setDemoOpen(false);
    navigate("/login", { state: { autoLoginRole: role } });
  };

  return (
    <div className="min-h-screen bg-[#030308] font-sans overflow-x-hidden text-white selection:bg-cyan-500/40 selection:text-cyan-100 relative">
      {/* Top Scroll Progress Beam */}
      <motion.div
        style={{ scaleX: topProgress }}
        className="fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 origin-left z-[60] pointer-events-none shadow-[0_0_15px_rgba(34,211,238,0.65)]"
      />

      {/* Deep Ambient Gradient Orbs + Luxury Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#030308]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_20%,#000_65%,transparent_100%)]" />
        <motion.div
          animate={{ rotate: 360, scale: [1, 1.18, 1] }}
          transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
          className="absolute top-[-30%] left-[-20%] w-[68vw] h-[68vw] bg-fuchsia-600/12 rounded-full blur-[160px] mix-blend-screen"
        />
        <motion.div
          animate={{ rotate: -360, scale: [1, 1.35, 1] }}
          transition={{ duration: 52, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[-35%] right-[-20%] w-[75vw] h-[75vw] bg-cyan-600/12 rounded-full blur-[180px] mix-blend-screen"
        />
      </div>

      {/* Live Interactive Canvas & Cursor Effects */}
      <LiveConstellationCanvas />
      <LuxuryCursorLayer />

      {/* Ultra-Minimal Floating Glass Pill Navbar */}
      <nav className="fixed w-full z-50 top-5 px-4 flex justify-center transition-all duration-500">
        <div className="w-full max-w-5xl bg-[#090B14]/70 backdrop-blur-3xl border border-white/[0.08] rounded-full px-5 sm:px-6 py-3 flex justify-between items-center shadow-[0_25px_60px_-15px_rgba(0,0,0,0.9)]">
          <div
            className="flex items-center gap-3 cursor-pointer group"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          >
            <div className="relative w-10 h-10 bg-white text-black flex items-center justify-center rounded-full overflow-hidden group-hover:scale-95 transition-transform duration-500 shadow-[0_0_25px_rgba(34,211,238,0.25)]">
              <ShieldCheck className="w-5 h-5 relative z-10" />
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-300 to-fuchsia-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
            <span className="font-black text-xl tracking-tighter text-white">
              H&P<span className="text-cyan-400">.</span>
              <span className="hidden sm:inline text-white/40 font-semibold text-sm tracking-widest ml-1">
                SOLUTIONS
              </span>
            </span>
          </div>

          <div className="flex items-center gap-5 sm:gap-6">
            <button
              onClick={scrollToExpertise}
              className="hidden md:block text-xs font-bold uppercase tracking-widest text-white/50 hover:text-cyan-300 transition-colors"
            >
              Architecture
            </button>
            <Link
              to="/login"
              className="hidden sm:block text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white transition-colors"
            >
              Client Login
            </Link>
            <MagneticButton
              onClick={() => setDemoOpen(true)}
              className="relative overflow-hidden bg-white text-black px-5 sm:px-6 py-2.5 rounded-full font-black text-xs uppercase tracking-widest transition-shadow hover:shadow-[0_0_30px_rgba(34,211,238,0.45)] group"
            >
              <span className="relative z-10 flex items-center gap-2">
                <Globe
                  size={14}
                  className="group-hover:rotate-180 transition-transform duration-700"
                />
                Live Sandbox
              </span>
              <div className="absolute inset-0 bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            </MagneticButton>
          </div>
        </div>
      </nav>

      {/* Cinematic 4-Slide Full-Screen Hero */}
      <div className="relative z-10 min-h-screen w-full">
        <Swiper
          modules={[Autoplay, EffectFade, Pagination, Parallax]}
          effect="fade"
          parallax={true}
          fadeEffect={{ crossFade: true }}
          autoplay={{ delay: 7500, disableOnInteraction: false }}
          pagination={{
            clickable: true,
            renderBullet: (index, className) =>
              `<span class="${className} custom-bullet"></span>`
          }}
          className="h-screen min-h-[700px] w-full custom-swiper"
        >
          {/* SLIDE 1: Ready RBAC Platforms & Live Commerce Blueprint */}
          <SwiperSlide>
            <div className="relative w-full h-full flex flex-col md:flex-row items-center justify-between px-6 lg:px-20 pt-20 overflow-hidden">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[50vw] h-[100vh] bg-gradient-to-l from-cyan-900/20 to-transparent blur-3xl pointer-events-none" />

              <motion.div
                initial="hidden"
                whileInView="show"
                variants={staggerContainer}
                className="w-full md:w-[54%] z-10"
              >
                <div className="overflow-hidden mb-5">
                  <motion.div
                    variants={textReveal}
                    className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-cyan-500/30 text-cyan-300 text-[11px] font-black uppercase tracking-[0.28em] bg-cyan-950/40 backdrop-blur-md"
                  >
                    <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_12px_#22d3ee]" />
                    Ready RBAC Platforms • Live Blueprint
                  </motion.div>
                </div>

                <h1
                  className="text-5xl sm:text-7xl lg:text-[104px] xl:text-[120px] font-black tracking-tighter leading-[0.88] mb-7"
                  data-swiper-parallax="-300"
                >
                  <div className="overflow-hidden py-1">
                    <motion.div variants={textReveal}>READY RBAC</motion.div>
                  </div>
                  <div className="overflow-hidden py-1">
                    <motion.div
                      variants={textReveal}
                      className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400"
                    >
                      PLATFORMS.
                    </motion.div>
                  </div>
                </h1>

                <motion.p
                  variants={fadeUpVariant}
                  className="text-base sm:text-xl lg:text-2xl text-white/55 font-light max-w-2xl mb-10 leading-relaxed"
                  data-swiper-parallax="-200"
                >
                  Role-based access platforms built for marketplaces, schools, hospitals, and enterprises—with our live service & order sandbox acting as a working blueprint.
                </motion.p>

                <motion.div
                  variants={fadeUpVariant}
                  className="flex flex-wrap gap-4"
                  data-swiper-parallax="-100"
                >
                  <MagneticButton
                    onClick={() => setDemoOpen(true)}
                    className="h-14 md:h-16 px-8 md:px-10 rounded-full bg-cyan-400 text-black font-black text-sm uppercase tracking-widest flex items-center gap-3 hover:bg-cyan-300 hover:shadow-[0_0_45px_rgba(34,211,238,0.55)] transition-all"
                  >
                    Initialize Demo <ArrowRight size={18} />
                  </MagneticButton>
                  <MagneticButton
                    onClick={scrollToExpertise}
                    className="h-14 md:h-16 px-8 rounded-full bg-white/[0.04] hover:bg-white/[0.1] border border-white/15 text-white font-bold text-sm uppercase tracking-widest transition-all backdrop-blur-md"
                  >
                    Explore Stack
                  </MagneticButton>
                </motion.div>
              </motion.div>

              {/* Right Interactive 3D Telemetry Dashboard */}
              <Tilt3DStage className="hidden md:flex w-full md:w-[44%] justify-center items-center z-10">
                <motion.div
                  variants={floatAnim}
                  animate="animate"
                  className="relative w-full max-w-[430px] aspect-square"
                >
                  <div className="absolute inset-0 bg-[#0A0F1D]/80 backdrop-blur-2xl border border-white/10 rounded-[2rem] shadow-[0_30px_90px_rgba(34,211,238,0.16)] flex flex-col p-6 overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />
                    <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-5">
                      <div className="flex gap-2">
                        <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                        <span className="w-3 h-3 rounded-full bg-amber-400/80" />
                        <span className="w-3 h-3 rounded-full bg-emerald-400/80" />
                      </div>
                      <span className="text-[11px] font-mono text-cyan-300 font-bold bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-full">
                        RBAC_CLUSTER :: LIVE
                      </span>
                    </div>

                    <div className="flex-1 flex flex-col gap-5 justify-center">
                      {[
                        {
                          label: "Super Admin Override",
                          pct: "96%",
                          grad: "from-cyan-500/50 to-cyan-300"
                        },
                        {
                          label: "Admin Metrics Pipeline",
                          pct: "84%",
                          grad: "from-fuchsia-500/50 to-fuchsia-300"
                        },
                        {
                          label: "Manager Approval Sync",
                          pct: "72%",
                          grad: "from-blue-500/50 to-indigo-300"
                        },
                        {
                          label: "Commerce Blueprint Flow",
                          pct: "91%",
                          grad: "from-emerald-500/50 to-teal-300"
                        }
                      ].map((bar, idx) => (
                        <div key={idx}>
                          <div className="flex justify-between text-[11px] font-mono text-white/60 mb-1.5">
                            <span>{bar.label}</span>
                            <span className="text-white font-bold">
                              {bar.pct}
                            </span>
                          </div>
                          <div className="w-full h-2.5 bg-white/[0.05] rounded-full overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: bar.pct }}
                              transition={{
                                duration: 1.3,
                                delay: 0.25 + idx * 0.15
                              }}
                              className={`h-full rounded-full bg-gradient-to-r ${bar.grad}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="mt-4 pt-4 border-t border-white/10 flex justify-between text-[11px] font-mono text-white/45">
                      <span>LATENCY: 18ms</span>
                      <span className="text-emerald-400">JWT_VERIFIED</span>
                    </div>
                  </div>

                  {/* Floating Telemetry Pill */}
                  <motion.div
                    variants={floatVariantReverse}
                    animate="animate"
                    className="absolute -bottom-6 -left-10 bg-[#05070E]/90 backdrop-blur-xl border border-cyan-400/30 px-5 py-4 rounded-2xl flex items-center gap-4 shadow-[0_20px_50px_rgba(0,0,0,0.8)]"
                  >
                    <div className="w-11 h-11 rounded-xl bg-cyan-500/15 flex items-center justify-center border border-cyan-400/30">
                      <Activity
                        className="text-cyan-300 animate-pulse"
                        size={22}
                      />
                    </div>
                    <div>
                      <div className="text-[10px] text-white/45 uppercase tracking-widest font-bold">
                        4-Tier Isolation
                      </div>
                      <div className="text-xl font-black text-white">
                        100% Active
                      </div>
                    </div>
                  </motion.div>
                </motion.div>
              </Tilt3DStage>
            </div>
          </SwiperSlide>

          {/* SLIDE 2: Gemini NLP AI Engine */}
          <SwiperSlide>
            <div className="relative w-full h-full flex flex-col md:flex-row items-center justify-between px-6 lg:px-20 pt-20 overflow-hidden">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[50vw] h-[100vh] bg-gradient-to-l from-fuchsia-900/20 to-transparent blur-3xl pointer-events-none" />

              <motion.div
                initial="hidden"
                whileInView="show"
                variants={staggerContainer}
                className="w-full md:w-[54%] z-10"
              >
                <div className="overflow-hidden mb-5">
                  <motion.div
                    variants={textReveal}
                    className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-fuchsia-500/30 text-fuchsia-300 text-[11px] font-black uppercase tracking-[0.28em] bg-fuchsia-950/40 backdrop-blur-md"
                  >
                    <Cpu size={14} /> Architecture Pillar 02
                  </motion.div>
                </div>

                <h1
                  className="text-5xl sm:text-7xl lg:text-[104px] xl:text-[124px] font-black tracking-tighter leading-[0.88] mb-7"
                  data-swiper-parallax="-300"
                >
                  <div className="overflow-hidden py-1">
                    <motion.div variants={textReveal}>GEMINI NLP</motion.div>
                  </div>
                  <div className="overflow-hidden py-1">
                    <motion.div
                      variants={textReveal}
                      className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 via-pink-200 to-amber-300"
                    >
                      INTEGRATED.
                    </motion.div>
                  </div>
                </h1>

                <motion.p
                  variants={fadeUpVariant}
                  className="text-base sm:text-xl lg:text-2xl text-white/55 font-light max-w-2xl mb-10 leading-relaxed"
                  data-swiper-parallax="-200"
                >
                  Autonomous customer & role support powered by Google Gemini NLP with a resilient local RegEx fallback layer for uninterrupted uptime.
                </motion.p>

                <motion.div variants={fadeUpVariant} data-swiper-parallax="-100">
                  <MagneticButton
                    onClick={() => setDemoOpen(true)}
                    className="h-14 md:h-16 px-8 md:px-10 rounded-full bg-fuchsia-500 text-white font-black text-sm uppercase tracking-widest flex items-center gap-3 hover:bg-fuchsia-400 hover:shadow-[0_0_45px_rgba(217,70,239,0.55)] transition-all"
                  >
                    Launch AI Core <ArrowRight size={18} />
                  </MagneticButton>
                </motion.div>
              </motion.div>

              {/* Right Interactive 3D AI Terminal */}
              <Tilt3DStage className="hidden md:flex w-full md:w-[44%] justify-center items-center z-10">
                <motion.div
                  variants={floatAnim}
                  animate="animate"
                  className="w-full max-w-[460px] bg-[#080A12]/90 backdrop-blur-2xl rounded-[1.75rem] border border-fuchsia-500/25 shadow-[0_30px_100px_rgba(217,70,239,0.18)] overflow-hidden"
                >
                  <div className="bg-white/[0.04] px-5 py-3.5 flex items-center justify-between border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                      <Terminal size={16} className="text-fuchsia-400" />
                      <span className="text-xs font-mono text-white/60">
                        gemini_nlp_router.js
                      </span>
                    </div>
                    <span className="flex items-center gap-1.5 text-[10px] font-mono text-emerald-400">
                      <Sparkles size={12} /> FALLBACK READY
                    </span>
                  </div>
                  <div className="p-6 font-mono text-xs sm:text-sm leading-relaxed text-white/75 space-y-2.5">
                    <p className="text-emerald-400">
                      {">"} Initializing Gemini NLP ServiceBot...
                    </p>
                    <p className="text-white/50">
                      {">"} Authenticating role context [CLIENT_NODE]
                    </p>
                    <p className="text-cyan-300">
                      {">"} Pipeline status: 200 OK (Fallback Armed)
                    </p>
                    <div className="mt-3 p-4 rounded-xl bg-black/60 border border-fuchsia-500/20 text-fuchsia-200">
                      {"{"}
                      <br />
                      &nbsp;&nbsp;"intent": "track_order_status",
                      <br />
                      &nbsp;&nbsp;"engine": "gemini-nlp-primary",
                      <br />
                      &nbsp;&nbsp;"fallback": "local-regex-engine",
                      <br />
                      &nbsp;&nbsp;"confidence": 0.99
                      <br />
                      {"}"}
                    </div>
                    <div className="flex items-center gap-2 pt-2 text-fuchsia-300">
                      <span>{">"} Awaiting prompt</span>
                      <motion.span
                        animate={{ opacity: [0, 1, 0] }}
                        transition={{ duration: 0.9, repeat: Infinity }}
                        className="inline-block w-2.5 h-4 bg-fuchsia-400"
                      />
                    </div>
                  </div>
                </motion.div>
              </Tilt3DStage>
            </div>
          </SwiperSlide>

          {/* SLIDE 3: Isolated Multi-Tenant Sandbox */}
          <SwiperSlide>
            <div className="relative w-full h-full flex flex-col md:flex-row items-center justify-between px-6 lg:px-20 pt-20 overflow-hidden">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[50vw] h-[100vh] bg-gradient-to-l from-indigo-900/25 to-transparent blur-3xl pointer-events-none" />

              <motion.div
                initial="hidden"
                whileInView="show"
                variants={staggerContainer}
                className="w-full md:w-[54%] z-10"
              >
                <div className="overflow-hidden mb-5">
                  <motion.div
                    variants={textReveal}
                    className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-indigo-400/30 text-indigo-300 text-[11px] font-black uppercase tracking-[0.28em] bg-indigo-950/40 backdrop-blur-md"
                  >
                    <Layers size={14} /> Architecture Pillar 03
                  </motion.div>
                </div>

                <h1 className="text-5xl sm:text-7xl lg:text-[104px] xl:text-[124px] font-black tracking-tighter leading-[0.88] mb-7">
                  <div className="overflow-hidden py-1">
                    <motion.div variants={textReveal}>ISOLATED</motion.div>
                  </div>
                  <div className="overflow-hidden py-1">
                    <motion.div
                      variants={textReveal}
                      className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-300 via-purple-300 to-cyan-300"
                    >
                      SANDBOX.
                    </motion.div>
                  </div>
                </h1>

                <motion.p
                  variants={fadeUpVariant}
                  className="text-base sm:text-xl lg:text-2xl text-white/55 font-light max-w-2xl mb-10 leading-relaxed"
                >
                  Zero leakage between blueprint demos and live production data. Multi-tenant isolation firewalls keep every workspace sealed.
                </motion.p>

                <motion.div variants={fadeUpVariant}>
                  <MagneticButton
                    onClick={() => setDemoOpen(true)}
                    className="h-14 md:h-16 px-8 md:px-10 rounded-full bg-white text-black font-black text-sm uppercase tracking-widest flex items-center gap-3 hover:bg-slate-200 hover:shadow-[0_0_45px_rgba(255,255,255,0.35)] transition-all"
                  >
                    Test Firewall <Shield size={18} />
                  </MagneticButton>
                </motion.div>
              </motion.div>

              {/* Right Interactive 3D Rotating Hologram */}
              <Tilt3DStage className="hidden md:flex w-full md:w-[44%] justify-center items-center z-10">
                <div className="relative w-[340px] h-[340px] flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                      duration: 22,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                    className="absolute inset-0 rounded-full border border-dashed border-indigo-400/50"
                  />
                  <motion.div
                    animate={{ rotate: -360 }}
                    transition={{
                      duration: 16,
                      repeat: Infinity,
                      ease: "linear"
                    }}
                    className="absolute inset-6 rounded-full border-2 border-purple-500/40 shadow-[0_0_45px_rgba(129,140,248,0.25)]"
                  />
                  <motion.div
                    animate={{ scale: [1, 1.08, 1] }}
                    transition={{
                      duration: 4,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                    className="w-28 h-28 bg-indigo-500/20 rounded-full flex items-center justify-center border border-indigo-300/60 shadow-[0_0_60px_rgba(129,140,248,0.6)] backdrop-blur-md"
                  >
                    <Database size={36} className="text-white" />
                  </motion.div>

                  <motion.div
                    variants={floatAnim}
                    animate="animate"
                    className="absolute -top-2 right-0 bg-[#070A14]/90 border border-emerald-400/30 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2"
                  >
                    <Lock className="text-emerald-400" size={15} />
                    <span className="text-[11px] font-mono font-bold uppercase text-emerald-300">
                      AES + JWT Sealed
                    </span>
                  </motion.div>

                  <motion.div
                    variants={floatVariantReverse}
                    animate="animate"
                    className="absolute -bottom-2 left-0 bg-[#070A14]/90 border border-indigo-400/30 px-4 py-2.5 rounded-xl shadow-2xl flex items-center gap-2"
                  >
                    <ShieldCheck className="text-indigo-300" size={15} />
                    <span className="text-[11px] font-mono font-bold uppercase text-indigo-200">
                      Zero Prod Bleed
                    </span>
                  </motion.div>
                </div>
              </Tilt3DStage>
            </div>
          </SwiperSlide>

          {/* SLIDE 4: Immutable Audit Logs & Live Telemetry */}
          <SwiperSlide>
            <div className="relative w-full h-full flex flex-col md:flex-row items-center justify-between px-6 lg:px-20 pt-20 overflow-hidden">
              <div className="absolute right-0 top-1/2 -translate-y-1/2 w-[50vw] h-[100vh] bg-gradient-to-l from-rose-900/20 to-transparent blur-3xl pointer-events-none" />

              <motion.div
                initial="hidden"
                whileInView="show"
                variants={staggerContainer}
                className="w-full md:w-[54%] z-10"
              >
                <div className="overflow-hidden mb-5">
                  <motion.div
                    variants={textReveal}
                    className="inline-flex items-center gap-3 px-4 py-1.5 rounded-full border border-rose-500/30 text-rose-300 text-[11px] font-black uppercase tracking-[0.28em] bg-rose-950/40 backdrop-blur-md"
                  >
                    <Activity size={14} /> Architecture Pillar 04
                  </motion.div>
                </div>

                <h1 className="text-5xl sm:text-7xl lg:text-[104px] xl:text-[124px] font-black tracking-tighter leading-[0.88] mb-7">
                  <div className="overflow-hidden py-1">
                    <motion.div variants={textReveal}>IMMUTABLE</motion.div>
                  </div>
                  <div className="overflow-hidden py-1">
                    <motion.div
                      variants={textReveal}
                      className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-orange-300 to-amber-200"
                    >
                      TELEMETRY.
                    </motion.div>
                  </div>
                </h1>

                <motion.p
                  variants={fadeUpVariant}
                  className="text-base sm:text-xl lg:text-2xl text-white/55 font-light max-w-2xl mb-10 leading-relaxed"
                >
                  Track every privileged action, role switch, and order state mutation in real time with MongoDB aggregation analytics.
                </motion.p>

                <motion.div variants={fadeUpVariant}>
                  <MagneticButton
                    onClick={() => setDemoOpen(true)}
                    className="h-14 md:h-16 px-8 md:px-10 rounded-full bg-rose-500 text-white font-black text-sm uppercase tracking-widest flex items-center gap-3 hover:bg-rose-400 hover:shadow-[0_0_45px_rgba(244,63,94,0.5)] transition-all"
                  >
                    Inspect Audit Logs <ArrowRight size={18} />
                  </MagneticButton>
                </motion.div>
              </motion.div>

              {/* Right Interactive 3D Audit Feed */}
              <Tilt3DStage className="hidden md:flex w-full md:w-[44%] justify-center items-center z-10">
                <motion.div
                  variants={floatAnim}
                  animate="animate"
                  className="w-full max-w-[440px] bg-[#0A0B12]/90 backdrop-blur-2xl rounded-[1.75rem] border border-rose-500/25 shadow-[0_30px_90px_rgba(244,63,94,0.16)] p-6 space-y-3"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-2">
                    <span className="text-xs font-mono font-bold text-rose-300">
                      LIVE_AUDIT_STREAM
                    </span>
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
                  </div>
                  {[
                    {
                      tag: "SUPERADMIN",
                      msg: "Policy override verified",
                      time: "0.2s ago"
                    },
                    {
                      tag: "ADMIN",
                      msg: "User role elevated securely",
                      time: "1.4s ago"
                    },
                    {
                      tag: "MANAGER",
                      msg: "Order #4092 approved",
                      time: "3.1s ago"
                    },
                    {
                      tag: "AGGREGATOR",
                      msg: "Dashboard query (-40% latency)",
                      time: "5.0s ago"
                    }
                  ].map((log, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/[0.06] font-mono text-xs"
                    >
                      <div>
                        <span className="text-rose-400 font-bold mr-2">
                          [{log.tag}]
                        </span>
                        <span className="text-white/75">{log.msg}</span>
                      </div>
                      <span className="text-white/35 text-[10px]">
                        {log.time}
                      </span>
                    </div>
                  ))}
                </motion.div>
              </Tilt3DStage>
            </div>
          </SwiperSlide>
        </Swiper>
      </div>

      {/* Tilted Luxury Marquee Ribbon */}
      <div className="w-full bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 text-black py-4 overflow-hidden flex whitespace-nowrap rotate-[-1deg] scale-105 z-20 relative shadow-[0_0_40px_rgba(34,211,238,0.25)]">
        <div className="animate-marquee font-black uppercase tracking-[0.22em] text-xs sm:text-sm flex gap-10">
          <span>Ready RBAC Platforms</span>
          <span>•</span>
          <span>Marketplaces • Schools • Hospitals</span>
          <span>•</span>
          <span>Google Gemini NLP + Fallback</span>
          <span>•</span>
          <span>JWT & Bcrypt Security</span>
          <span>•</span>
          <span>MongoDB Aggregation Pipelines</span>
          <span>•</span>
          <span>Ready RBAC Platforms</span>
          <span>•</span>
          <span>Marketplaces • Schools • Hospitals</span>
          <span>•</span>
          <span>Google Gemini NLP + Fallback</span>
          <span>•</span>
        </div>
      </div>

      {/* CINEMA UPGRADE 1: Apple-Style Scroll-Tilt Auto-Playing 4-Role Product Movie */}
      <InteractiveProductMovie onOpenDemo={() => setDemoOpen(true)} />

      {/* CINEMA UPGRADE 2: Interactive Live Domain Morph Simulator */}
      <DomainBlueprintsSection onOpenDemo={() => setDemoOpen(true)} />

      {/* Live Animated 4-Tier Workflow Handoff Graph (Relay-Style) */}
      <LiveWorkflowOrchestrator onOpenDemo={() => setDemoOpen(true)} />

      {/* Luminous Kinetic Statement Banner */}
      <ScrollScene className="py-24 sm:py-32 relative z-10 overflow-hidden border-y border-white/[0.06]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_50%_50%,rgba(34,211,238,0.12),transparent_70%)] pointer-events-none" />
        <div className="max-w-5xl mx-auto px-6 text-center relative z-10">
          <p className="text-[11px] font-mono font-bold uppercase tracking-[0.3em] text-cyan-300 mb-6">
            Engineering Philosophy
          </p>
          <motion.h2
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.1] text-white/90"
          >
            Most platforms break under{" "}
            <span className="text-white/30">custom role chaos.</span>{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400">
              H&P Solutions ships the RBAC foundation ready.
            </span>
          </motion.h2>
        </div>
      </ScrollScene>

      {/* Feature Grid with Mouse-Tracking Spotlight Cards */}
      <ScrollScene
        id="expertise-section"
        className="py-28 sm:py-36 relative z-10 scroll-mt-20"
      >
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="mb-20 md:flex justify-between items-end">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400 mb-4">
                Enterprise Core
              </p>
              <h2 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter leading-none max-w-2xl">
                BUILT FOR <br />
                <span className="text-white/30">GLOBAL SCALE.</span>
              </h2>
            </div>
            <p className="text-white/50 font-medium max-w-md mt-6 md:mt-0 leading-relaxed">
              A full-stack MERN ecosystem engineered for low-latency performance, clean separation of concerns, and unbreakable security boundaries.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            <UltraCard
              num="01"
              icon={<Code size={26} />}
              title="Ready Blueprints"
              desc="Launch service marketplaces or role-driven portals with ready-to-use workflows and order pipelines."
            />
            <UltraCard
              num="02"
              icon={<ShieldCheck size={26} />}
              title="4-Tier RBAC"
              desc="Strict role middleware preventing unauthorized access across enterprise tiers."
            />
            <UltraCard
              num="03"
              icon={<Zap size={26} />}
              title="Gemini AI Core"
              desc="Embedded NLP ServiceBot with local RegEx fallback for zero-downtime support."
            />
            <UltraCard
              num="04"
              icon={<LineChart size={26} />}
              title="Live Telemetry"
              desc="Real-time operational metrics backed by optimized MongoDB aggregations."
            />
          </div>
        </div>
      </ScrollScene>

      {/* Live Telemetry & Circular Gauge Section */}
      <LiveTelemetrySection />

      {/* Holographic Core Blueprint & Tech Bento */}
      <ScrollScene className="py-28 sm:py-36 relative z-10 bg-white/[0.015] border-y border-white/[0.06] backdrop-blur-xl">
        <div className="max-w-[1400px] mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.3em] text-fuchsia-400 mb-4">
              System Architecture
            </p>
            <h2 className="text-4xl sm:text-6xl md:text-7xl font-black tracking-tighter leading-[0.9] mb-10">
              CORE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-400">
                BLUEPRINT.
              </span>
            </h2>
            <div className="space-y-7">
              <SpecRow
                title="Express Secure REST API"
                desc="Modular controller architecture with isolated JWT verification and role-guard middleware."
              />
              <SpecRow
                title="Multi-Tab State Synchronizer"
                desc="Contextual storage synchronization keeping client state aligned with backend mutations."
              />
              <SpecRow
                title="MongoDB Aggregation Engine"
                desc="Indexed aggregation pipelines cutting admin analytics dashboard load times by 40%."
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-5">
            <BentoBox
              icon={<Server size={28} className="text-cyan-400" />}
              title="MERN"
              subtitle="Full-Stack Base"
              bg="from-cyan-500/20 to-transparent"
            />
            <BentoBox
              icon={<Database size={28} className="text-fuchsia-400" />}
              title="NoSQL"
              subtitle="Data Isolation"
              bg="from-fuchsia-500/20 to-transparent"
            />
            <BentoBox
              icon={<Shield size={28} className="text-emerald-400" />}
              title="JWT"
              subtitle="Cryptographic Auth"
              bg="from-emerald-500/20 to-transparent"
            />
            <BentoBox
              icon={<Cpu size={28} className="text-amber-400" />}
              title="LLM"
              subtitle="Gemini + Fallback"
              bg="from-amber-500/20 to-transparent"
            />
          </div>
        </div>
      </ScrollScene>

      {/* Validated Engineering Reviews */}
      <ScrollScene className="py-28 sm:py-36 relative z-10">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.3em] text-cyan-400 mb-3">
                Trusted Infrastructure
              </p>
              <h2 className="text-4xl sm:text-6xl font-black tracking-tighter">
                VALIDATED BY LEADERS.
              </h2>
            </div>
            <div className="flex items-center gap-4 bg-white/[0.03] border border-white/10 px-6 py-4 rounded-2xl w-max backdrop-blur-md">
              <span className="font-black text-3xl text-white">4.9</span>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star
                    key={i}
                    size={16}
                    className="text-amber-400"
                    fill="#FBBF24"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <ReviewCard
              name="David Mitchell"
              role="Tech Lead, Silicon Valley"
              text="The automated workflows and the 4-tier MERN RBAC system are cleanly architected. Built like a real production SaaS platform."
            />
            <ReviewCard
              name="Sarah Jenkins"
              role="Product Manager, UK"
              text="Strict data isolation inside the live sandbox makes stakeholder demos effortless without ever risking live records."
            />
            <ReviewCard
              name="Amit Patel"
              role="Managing Director, India"
              text="The Gemini ServiceBot with fallback handling cut repetitive support tickets dramatically while keeping response times fast."
            />
          </div>
        </div>
      </ScrollScene>

      {/* Massive Luxury CTA */}
      <ScrollScene className="py-36 relative z-10 overflow-hidden">
        <motion.div
          variants={floatAnim}
          animate="animate"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[750px] h-[750px] bg-gradient-to-b from-cyan-500/20 to-fuchsia-500/20 rounded-full blur-[120px] -z-10"
        />
        <div className="max-w-5xl mx-auto px-6 text-center">
          <p className="text-xs font-black uppercase tracking-[0.35em] text-cyan-300 mb-6">
            Interactive Live Environment
          </p>
          <h2 className="text-6xl sm:text-7xl md:text-[104px] font-black tracking-tighter leading-[0.86] mb-10">
            SYSTEM{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500">
              READY.
            </span>
          </h2>
          <MagneticButton
            onClick={() => setDemoOpen(true)}
            className="bg-white text-black px-10 sm:px-14 py-5 sm:py-6 rounded-full font-black text-lg sm:text-xl uppercase tracking-widest hover:shadow-[0_0_70px_rgba(34,211,238,0.45)] transition-shadow inline-flex items-center gap-3"
          >
            Initialize Sandbox <ArrowRight size={22} />
          </MagneticButton>
        </div>
      </ScrollScene>

      {/* Minimal Footer */}
      <footer className="border-t border-white/[0.06] py-8 px-6 relative z-10 bg-black/60 backdrop-blur-md">
        <div className="max-w-[1400px] mx-auto flex flex-col md:flex-row justify-between items-center text-xs font-bold uppercase tracking-widest text-white/35">
          <div>H&P Solutions © {new Date().getFullYear()} • RBAC Platforms</div>
          <div className="flex gap-8 mt-4 md:mt-0">
            <button
              onClick={() => setDemoOpen(true)}
              className="hover:text-cyan-300 transition-colors"
            >
              Sandbox
            </button>
            <button
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-white transition-colors"
            >
              Privacy
            </button>
            <button
              onClick={() => setTermsOpen(true)}
              className="hover:text-white transition-colors"
            >
              Terms
            </button>
          </div>
        </div>
      </footer>

      {/* --- HOLOGRAPHIC ACCESS PORTAL MODAL --- */}
      <AnimatePresence>
        {demoOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/85 backdrop-blur-2xl"
              onClick={() => setDemoOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className="relative w-full max-w-5xl bg-[#060811] border border-white/15 rounded-3xl overflow-hidden shadow-[0_0_120px_rgba(34,211,238,0.18)] max-h-[90vh] flex flex-col"
            >
              <div className="p-8 sm:p-10 border-b border-white/[0.07] flex justify-between items-start bg-gradient-to-b from-cyan-950/30 to-transparent shrink-0">
                <div>
                  <h2 className="text-3xl sm:text-5xl font-black tracking-tighter text-white">
                    ACCESS <span className="text-cyan-400">PORTAL.</span>
                  </h2>
                  <p className="text-white/45 mt-2 text-xs sm:text-sm uppercase tracking-widest font-bold">
                    Select a node to auto-login into the 4-Tier RBAC sandbox
                  </p>
                </div>
                <button
                  onClick={() => setDemoOpen(false)}
                  className="text-white/40 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-2.5 transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.06] overflow-y-auto">
                <HoloCard
                  icon={<User size={30} />}
                  title="Client Node"
                  badge="TIER 01"
                  desc="Browse catalog, manage cart, and test Gemini AI ServiceBot."
                  onClick={() => handleDemoSelect("user")}
                  theme="cyan"
                />
                <HoloCard
                  icon={<Users size={30} />}
                  title="Manager Node"
                  badge="TIER 02"
                  desc="Review orders, approve workflows, and update operational notes."
                  onClick={() => handleDemoSelect("manager")}
                  theme="fuchsia"
                />
                <HoloCard
                  icon={<Shield size={30} />}
                  title="Admin Node"
                  badge="TIER 03"
                  desc="Manage user accounts, role activations, and analytics telemetry."
                  onClick={() => handleDemoSelect("admin")}
                  theme="emerald"
                />
                <HoloCard
                  icon={<Key size={30} />}
                  title="Super Admin"
                  badge="TIER 04"
                  desc="Full system override and Immutable Audit Log inspection."
                  onClick={() => handleDemoSelect("superadmin")}
                  theme="rose"
                />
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
              At H&P Solutions, your privacy is our priority. We employ enterprise-grade JWT authentication, password hashing, and strict sandbox isolation to protect operational data.
            </p>
          </Modal>
        )}
        {termsOpen && (
          <Modal title="Terms of Service" close={() => setTermsOpen(false)}>
            <p>
              By accessing the H&P Solutions Enterprise Portal and Sandbox Environment, you agree to comply with our organizational security policies.
            </p>
          </Modal>
        )}
      </AnimatePresence>

      {/* Global Luxury Keyframes */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .custom-bullet { width: 42px; height: 3px; background: rgba(255,255,255,0.22); display: inline-block; margin: 0 5px; cursor: pointer; transition: all 0.35s ease; border-radius: 999px; }
        .swiper-pagination-bullet-active.custom-bullet { background: #22d3ee; width: 58px; box-shadow: 0 0 14px #22d3ee; }
        @keyframes marquee { 0% { transform: translateX(0%); } 100% { transform: translateX(-50%); } }
        .animate-marquee { animation: marquee 18s linear infinite; }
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

// --- SUB-COMPONENTS ---

function UltraCard({ num, icon, title, desc }) {
  return (
    <SpotlightCard className="p-8 rounded-3xl border border-white/[0.07] bg-white/[0.02] hover:border-cyan-400/35 hover:-translate-y-1.5 group">
      <div className="flex justify-between items-start mb-12">
        <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/10 flex items-center justify-center text-white/60 group-hover:text-cyan-300 group-hover:scale-110 transition-all duration-300">
          {icon}
        </div>
        <div className="text-xs font-mono font-black text-white/20 group-hover:text-cyan-400/60 transition-colors">
          {num}
        </div>
      </div>
      <h3 className="text-2xl font-black mb-3 uppercase tracking-tight">
        {title}
      </h3>
      <p className="text-white/45 text-sm font-medium leading-relaxed">{desc}</p>
    </SpotlightCard>
  );
}

function SpecRow({ title, desc }) {
  return (
    <div className="flex items-start gap-4 border-b border-white/[0.07] pb-6 group">
      <CheckCircle2
        className="text-cyan-400 shrink-0 mt-1 group-hover:scale-110 transition-transform"
        size={20}
      />
      <div>
        <h4 className="text-xl font-bold uppercase tracking-tight mb-1.5 group-hover:text-cyan-300 transition-colors">
          {title}
        </h4>
        <p className="text-white/45 text-sm leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

function BentoBox({ icon, title, subtitle, bg }) {
  return (
    <SpotlightCard
      className={`p-8 border border-white/[0.08] bg-gradient-to-b ${bg} rounded-3xl hover:-translate-y-1 group`}
    >
      <div className="flex flex-col justify-center items-center text-center">
        <div className="mb-4 p-3.5 rounded-2xl bg-black/50 border border-white/10 group-hover:scale-110 transition-transform duration-300">
          {icon}
        </div>
        <h3 className="text-3xl font-black uppercase tracking-tighter">
          {title}
        </h3>
        <p className="text-white/45 text-[10px] font-black uppercase tracking-widest mt-2">
          {subtitle}
        </p>
      </div>
    </SpotlightCard>
  );
}

function ReviewCard({ name, role, text }) {
  return (
    <SpotlightCard
      glowColor="rgba(217,70,239,0.14)"
      className="p-8 rounded-3xl border border-white/[0.07] bg-white/[0.02] hover:border-white/20 hover:-translate-y-1.5 group"
    >
      <MessageSquareQuote
        size={36}
        className="absolute top-6 right-6 text-white/[0.06] group-hover:text-cyan-400/20 transition-colors"
      />
      <div className="flex gap-1 mb-5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star key={i} size={14} className="text-amber-400" fill="#FBBF24" />
        ))}
      </div>
      <p className="text-white/75 text-base font-medium leading-relaxed mb-8">
        "{text}"
      </p>
      <div className="flex items-center gap-3.5 pt-5 border-t border-white/[0.07]">
        <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-cyan-500 to-fuchsia-500 flex items-center justify-center font-black text-black">
          {name.charAt(0)}
        </div>
        <div>
          <h4 className="font-bold text-white text-sm">{name}</h4>
          <p className="text-xs text-white/45">{role}</p>
        </div>
      </div>
    </SpotlightCard>
  );
}

function HoloCard({ icon, title, badge, desc, onClick, theme }) {
  const t = ROLE_THEMES[theme] || ROLE_THEMES.cyan;
  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`p-8 sm:p-10 cursor-pointer group relative overflow-hidden bg-[#060811] hover:bg-white/[0.03] transition-colors border-b border-white/[0.05] ${t.border}`}
    >
      <div
        className={`absolute inset-0 bg-gradient-to-br ${t.glow} opacity-0 group-hover:opacity-100 transition-opacity duration-500`}
      />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div
            className={`${t.icon} group-hover:scale-110 transition-all duration-300`}
          >
            {icon}
          </div>
          <span
            className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border ${t.badge}`}
          >
            {badge}
          </span>
        </div>
        <h4 className="text-2xl sm:text-3xl font-black uppercase tracking-tighter text-white/75 group-hover:text-white transition-colors mb-2">
          {title}
        </h4>
        <p className="text-white/40 text-sm font-medium leading-relaxed">
          {desc}
        </p>
      </div>

      {/* Laser Scan Effect */}
      <div
        className={`absolute top-0 left-0 w-full h-[2px] opacity-0 group-hover:opacity-100 group-hover:animate-scan ${t.laser}`}
      />
    </motion.div>
  );
}

function Modal({ title, children, close }) {
  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={close}
      />
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.96 }}
        className="bg-[#090B14] p-8 sm:p-10 border border-white/15 max-w-lg w-full relative z-10 rounded-3xl shadow-2xl"
      >
        <h2 className="font-black text-3xl uppercase tracking-tighter mb-5">
          {title}
        </h2>
        <div className="text-white/60 font-medium leading-relaxed mb-8 text-sm sm:text-base">
          {children}
        </div>
        <button
          onClick={close}
          className="w-full bg-white text-black font-black py-4 rounded-xl uppercase tracking-widest text-xs hover:bg-slate-200 transition-colors"
        >
          Acknowledge
        </button>
      </motion.div>
    </div>
  );
}