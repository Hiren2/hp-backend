import React, { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  motion,
  AnimatePresence,
  useMotionValue,
  useSpring,
  useTransform
} from "framer-motion";
import api from "../api/api";
import Toast from "../components/Toast";
import useToast from "../components/useToast";

import {
  Mail,
  Lock,
  ShieldCheck,
  Layers,
  Cpu,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Activity,
  X,
  User,
  Users,
  Shield,
  Key
} from "lucide-react";

const DEMO_ACCOUNTS = {
  user: { email: "demo_user@hpsolutions.com", password: "demoPassword123" },
  manager: { email: "demo_manager@hpsolutions.com", password: "demoPassword123" },
  admin: { email: "demo_admin@hpsolutions.com", password: "demoPassword123" },
  superadmin: { email: "demo_superadmin@hpsolutions.com", password: "demoPassword123" }
};

// --- 1. Live Interactive Neural Wallpaper (Matches Home.js) ---
function LiveConstellationCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let animationFrameId;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = { x: -1000, y: -1000, radius: 165 };
    const particleCount = Math.min(65, Math.floor((width * height) / 20000));
    const particles = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        size: Math.random() * 1.7 + 0.7,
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

        let alpha = 0.32;
        if (distMouse < mouse.radius) {
          const force = (mouse.radius - distMouse) / mouse.radius;
          p.x -= dxMouse * force * 0.014;
          p.y -= dyMouse * force * 0.014;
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
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 125) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - dist / 125) * 0.07})`;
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
      className="fixed inset-0 z-0 pointer-events-none opacity-75"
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
      setRipples((prev) => [...prev.slice(-4), { id, x: e.clientX, y: e.clientY }]);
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
        className="hidden md:block fixed -top-[210px] -left-[210px] w-[420px] h-[420px] rounded-full bg-[radial-gradient(circle,rgba(34,211,238,0.11)_0%,rgba(217,70,239,0.05)_45%,transparent_72%)] blur-2xl"
      />
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ opacity: 0.7, scale: 0 }}
            animate={{ opacity: 0, scale: 2.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            style={{ left: r.x - 22, top: r.y - 22 }}
            className="fixed w-11 h-11 rounded-full border border-cyan-400/70 shadow-[0_0_20px_rgba(34,211,238,0.45)]"
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

// --- 3. Magnetic Submit Button ---
function MagneticButton({ children, disabled, type = "button", onClick, className = "" }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 220, damping: 16 });
  const springY = useSpring(y, { stiffness: 220, damping: 16 });

  const handleMouseMove = (e) => {
    if (!ref.current || disabled) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.14);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.14);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      disabled={disabled}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: disabled ? 1 : 0.97 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.button>
  );
}

// --- 4. Mouse-Tracking Spotlight Glass Container ---
function SpotlightCard({ children, className = "", glowColor = "rgba(34,211,238,0.14)" }) {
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

// --- 5. Interactive 3D Emblem Stage ---
function TiltEmblem({ children }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [16, -16]), { stiffness: 150, damping: 18 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-16, 16]), { stiffness: 150, damping: 18 });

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
      className="perspective-1000 w-max"
    >
      <motion.div style={{ rotateX, rotateY }} className="preserve-3d">
        {children}
      </motion.div>
    </div>
  );
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { toast, showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [activeAutoRole, setActiveAutoRole] = useState(null);
  const [showPassword, setShowPassword] = useState(false);

  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const [stats, setStats] = useState({
    users: 0,
    services: 0,
    orders: 0
  });

  const performLogin = async (loginEmail, loginPassword) => {
    setLoading(true);
    try {
      const res = await api.post("/auth/login", {
        email: loginEmail,
        password: loginPassword
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data.user));

      showToast("Secure connection established.", "success");

      setTimeout(() => {
        navigate("/dashboard");
      }, 700);
    } catch (err) {
      showToast(
        err.response?.data?.message || "Invalid enterprise credentials.",
        "error"
      );
      setActiveAutoRole(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (location.state?.autoLoginRole) {
      const role = location.state.autoLoginRole;
      const creds = DEMO_ACCOUNTS[role];

      if (creds) {
        setActiveAutoRole(role);
        setEmail(creds.email);
        setPassword(creds.password);
        performLogin(creds.email, creds.password);
        window.history.replaceState({}, document.title);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "GOOD MORNING";
    if (hour >= 12 && hour < 17) return "GOOD AFTERNOON";
    return "GOOD EVENING";
  };

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await api.get("/public/stats");
        setStats({
          users: res.data.users || 0,
          services: res.data.services || 0,
          orders: res.data.orders || 0
        });
      } catch {
        console.log("Stats load failed");
      }
    };

    loadStats();
    const interval = setInterval(loadStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    performLogin(email, password);
  };

  const handleQuickSandbox = (role) => {
    const creds = DEMO_ACCOUNTS[role];
    if (!creds || loading) return;
    setActiveAutoRole(role);
    setEmail(creds.email);
    setPassword(creds.password);
    performLogin(creds.email, creds.password);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#030308] text-white font-sans selection:bg-cyan-500/40 selection:text-cyan-100 relative overflow-x-hidden">
      <Toast message={toast.message} type={toast.type} />

      {/* Deep Ambient Gradient Orbs + Subtle Architectural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#030308]">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_30%,#000_60%,transparent_100%)]" />
        <motion.div
          animate={{ rotate: 360, scale: [1, 1.18, 1] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
          className="absolute top-[-25%] left-[-15%] w-[60vw] h-[60vw] bg-cyan-600/12 rounded-full blur-[160px] mix-blend-screen"
        />
        <motion.div
          animate={{ rotate: -360, scale: [1, 1.3, 1] }}
          transition={{ duration: 48, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-[-30%] right-[-15%] w-[65vw] h-[65vw] bg-fuchsia-600/12 rounded-full blur-[180px] mix-blend-screen"
        />
      </div>

      {/* Interactive Live Background & Cursor Effects */}
      <LiveConstellationCanvas />
      <LuxuryCursorLayer />

      {/* Top Floating Back Bar */}
      <header className="relative z-20 w-full px-6 lg:px-12 pt-6 flex justify-between items-center">
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-xs font-bold uppercase tracking-widest text-white/70 hover:text-white transition-all backdrop-blur-xl group"
        >
          <ArrowLeft size={14} className="group-hover:-translate-x-1 transition-transform" />
          Back to Home
        </button>

        <div className="hidden sm:flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-mono font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
          TLS 1.3 :: RBAC GATEWAY ACTIVE
        </div>
      </header>

      {/* Main Split Portal Content */}
      <main className="flex-1 relative z-10 grid lg:grid-cols-12 items-center max-w-[1400px] w-full mx-auto px-6 lg:px-12 py-10 gap-12">
        {/* LEFT SIDE: Luxury Brand Architecture & Live Telemetry */}
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="hidden lg:flex lg:col-span-6 flex-col justify-center space-y-10 pr-6"
        >
          {/* Brand Header */}
          <div
            className="flex items-center gap-4 cursor-pointer group w-max"
            onClick={() => navigate("/")}
          >
            <div className="relative w-14 h-14 bg-white text-black rounded-2xl flex items-center justify-center overflow-hidden shadow-[0_0_35px_rgba(34,211,238,0.3)] group-hover:scale-95 transition-transform duration-500">
              <ShieldCheck className="w-7 h-7 relative z-10" />
              <div className="absolute inset-0 bg-gradient-to-tr from-cyan-300 to-fuchsia-400 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
            <div>
              <h1 className="text-3xl font-black tracking-tighter text-white leading-none">
                H&P<span className="text-cyan-400">.</span>SOLUTIONS
              </h1>
              <p className="text-[11px] font-mono uppercase tracking-[0.28em] text-white/40 mt-1">
                Enterprise MERN Architecture
              </p>
            </div>
          </div>

          {/* 3D Interactive Vault Emblem */}
          <TiltEmblem>
            <div className="relative p-7 rounded-[2rem] bg-white/[0.025] border border-white/10 backdrop-blur-2xl shadow-[0_25px_70px_rgba(34,211,238,0.12)] flex items-center gap-6">
              <div className="relative w-20 h-20 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-fuchsia-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                <ShieldCheck
                  size={40}
                  className="text-cyan-300 drop-shadow-[0_0_16px_rgba(34,211,238,0.65)]"
                />
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-cyan-400 animate-ping opacity-60" />
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full bg-cyan-400" />
              </div>
              <div>
                <p className="text-xs font-mono text-cyan-300 uppercase tracking-widest font-bold mb-1">
                  Zero-Trust Identity
                </p>
                <p className="text-white/65 text-base font-medium leading-relaxed max-w-sm">
                  Empowering enterprise operations with 4-Tier RBAC authorization and isolated sandbox environments.
                </p>
              </div>
            </div>
          </TiltEmblem>

          {/* 3 Pillar Feature Pills */}
          <div className="grid grid-cols-3 gap-4">
            <Feature icon={<ShieldCheck size={22} />} title="JWT Secured" sub="Bcrypt + RBAC" />
            <Feature icon={<Layers size={22} />} title="Isolated" sub="Multi-Tenant" />
            <Feature icon={<Cpu size={22} />} title="AI-Driven" sub="Gemini + Fallback" />
          </div>

          {/* Live Telemetry Stats Bar */}
          <SpotlightCard className="bg-white/[0.025] backdrop-blur-2xl p-6 rounded-3xl border border-white/[0.08] shadow-2xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/[0.06]">
              <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-white/45 flex items-center gap-2">
                <Activity size={14} className="text-cyan-400 animate-pulse" />
                Live Cluster Metrics
              </span>
              <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 border border-cyan-500/25 px-2.5 py-0.5 rounded-full">
                SYNCED 5s
              </span>
            </div>
            <div className="grid grid-cols-4 gap-4">
              <Stat number={`${stats.users}+`} label="Users" />
              <Stat number={`${stats.services}+`} label="Services" />
              <Stat number={`${stats.orders}+`} label="Orders" />
              <Stat number="4-Tier" label="RBAC" />
            </div>
          </SpotlightCard>
        </motion.div>

        {/* RIGHT SIDE: Luxury Glass Access Portal Card */}
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-6 flex justify-center w-full"
        >
          <SpotlightCard
            glowColor="rgba(34,211,238,0.16)"
            className="w-full max-w-[460px] bg-[#080B14]/85 backdrop-blur-3xl p-8 sm:p-10 rounded-[2.25rem] border border-white/[0.1] shadow-[0_30px_100px_rgba(0,0,0,0.85)]"
          >
            {/* Top Laser Progress Bar During Authentication */}
            {loading && (
              <div className="absolute top-0 left-0 w-full h-[3px] bg-white/5 overflow-hidden">
                <motion.div
                  initial={{ x: "-100%" }}
                  animate={{ x: "100%" }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
                  className="w-1/2 h-full bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 shadow-[0_0_16px_#22d3ee]"
                />
              </div>
            )}

            {/* Mobile Logo */}
            <div className="flex lg:hidden justify-center mb-6">
              <div className="w-12 h-12 rounded-2xl bg-white text-black flex items-center justify-center shadow-[0_0_25px_rgba(34,211,238,0.35)]">
                <ShieldCheck size={24} />
              </div>
            </div>

            <div className="text-center mb-8">
              <p className="inline-flex items-center gap-2 text-[11px] font-mono font-black text-cyan-400 uppercase tracking-[0.28em] mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
                {getGreeting()}
              </p>
              <h2 className="text-3xl sm:text-4xl font-black tracking-tighter text-white">
                ACCESS <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-400">PORTAL.</span>
              </h2>
              <p className="text-white/45 text-sm font-medium mt-2">
                {activeAutoRole
                  ? `Initializing ${activeAutoRole.toUpperCase()} sandbox node...`
                  : "Enterprise Identity Verification"}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Corporate Email */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-[11px] font-bold uppercase tracking-widest text-white/55 mb-2 ml-1"
                >
                  Corporate Email
                </label>
                <div className="relative group">
                  <Mail
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                  />
                  <input
                    id="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 pl-12 pr-4 py-3.5 rounded-2xl focus:bg-black/80 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all font-medium text-white placeholder-white/25 text-sm"
                    placeholder="name@company.com"
                  />
                </div>
              </div>

              {/* Access Key */}
              <div>
                <div className="flex justify-between items-center mb-2 px-1">
                  <label
                    htmlFor="password"
                    className="text-[11px] font-bold uppercase tracking-widest text-white/55"
                  >
                    Access Key
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-bold text-cyan-400 hover:text-cyan-300 transition-colors"
                  >
                    Forgot Key?
                  </Link>
                </div>
                <div className="relative group">
                  <Lock
                    size={18}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                  />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-black/50 border border-white/10 pl-12 pr-12 py-3.5 rounded-2xl focus:bg-black/80 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all font-medium text-white placeholder-white/25 text-sm"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              {/* Magnetic Primary CTA */}
              <div className="pt-2">
                <MagneticButton
                  type="submit"
                  disabled={loading}
                  className="w-full flex justify-center items-center gap-2.5 bg-gradient-to-r from-cyan-400 via-cyan-300 to-fuchsia-400 text-black font-black uppercase tracking-widest text-xs py-4 rounded-2xl hover:shadow-[0_0_40px_rgba(34,211,238,0.45)] transition-all duration-300 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <span className="animate-spin h-4 w-4 border-2 border-black/30 border-t-black rounded-full" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      Authenticate Session <ArrowRight size={16} />
                    </>
                  )}
                </MagneticButton>
              </div>
            </form>

            {/* Instant 1-Click Sandbox Nodes */}
            <div className="mt-7 pt-6 border-t border-white/[0.08]">
              <p className="text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-white/40 text-center mb-3">
                Instant 1-Click Sandbox Nodes
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                <QuickRoleBtn
                  icon={<User size={13} />}
                  label="Client"
                  disabled={loading}
                  onClick={() => handleQuickSandbox("user")}
                  hoverClass="hover:border-cyan-400/50 hover:text-cyan-300"
                />
                <QuickRoleBtn
                  icon={<Users size={13} />}
                  label="Manager"
                  disabled={loading}
                  onClick={() => handleQuickSandbox("manager")}
                  hoverClass="hover:border-fuchsia-400/50 hover:text-fuchsia-300"
                />
                <QuickRoleBtn
                  icon={<Shield size={13} />}
                  label="Admin"
                  disabled={loading}
                  onClick={() => handleQuickSandbox("admin")}
                  hoverClass="hover:border-emerald-400/50 hover:text-emerald-300"
                />
                <QuickRoleBtn
                  icon={<Key size={13} />}
                  label="Super"
                  disabled={loading}
                  onClick={() => handleQuickSandbox("superadmin")}
                  hoverClass="hover:border-rose-400/50 hover:text-rose-300"
                />
              </div>
            </div>

            <p className="text-xs text-center mt-7 text-white/45 font-medium">
              Don’t have a workspace yet?{" "}
              <Link
                to="/register"
                className="text-white font-black hover:text-cyan-300 transition-colors"
              >
                Register Workspace
              </Link>
            </p>
          </SpotlightCard>
        </motion.div>
      </main>

      {/* Clean Non-Overlapping Minimal Footer */}
      <footer className="relative z-10 border-t border-white/[0.06] bg-black/50 backdrop-blur-md py-5 px-6">
        <div className="max-w-[1400px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-white/35">
          <div>© {new Date().getFullYear()} H&P Solutions • Enterprise Portal</div>
          <div className="flex flex-wrap justify-center items-center gap-6">
            <button
              onClick={() => setPrivacyOpen(true)}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <button
              onClick={() => setTermsOpen(true)}
              className="hover:text-white transition-colors"
            >
              Terms of Service
            </button>
            <span className="text-white/25 normal-case tracking-normal font-medium">
              support@hpsolutions.com
            </span>
          </div>
        </div>
      </footer>

      {/* Animated Modals */}
      <AnimatePresence>
        {privacyOpen && (
          <Modal title="Privacy Policy" close={() => setPrivacyOpen(false)}>
            H&P Solutions respects your privacy. All authentication credentials are encrypted using Bcrypt hashing and protected via signed JWT tokens.
          </Modal>
        )}
        {termsOpen && (
          <Modal title="Terms of Service" close={() => setTermsOpen(false)}>
            By using H&P Solutions you agree to comply with RBAC security policies. All privileged actions and sandbox sessions are logged for operational integrity.
          </Modal>
        )}
      </AnimatePresence>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .preserve-3d { transform-style: preserve-3d; }
        .perspective-1000 { perspective: 1000px; }
      `
        }}
      />
    </div>
  );
}

// --- SUB-COMPONENTS ---

function Feature({ icon, title, sub }) {
  return (
    <SpotlightCard className="p-4 rounded-2xl bg-white/[0.025] border border-white/[0.07] hover:border-cyan-400/35 group">
      <div className="w-10 h-10 rounded-xl bg-black/60 border border-white/10 flex items-center justify-center text-cyan-400 mb-3 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <p className="font-black text-sm text-white tracking-tight">{title}</p>
      <p className="text-[11px] text-white/40 font-medium mt-0.5">{sub}</p>
    </SpotlightCard>
  );
}

function Stat({ number, label }) {
  return (
    <div className="text-center">
      <p className="text-2xl font-black text-white tracking-tight">{number}</p>
      <p className="text-[10px] font-bold text-cyan-400/80 uppercase tracking-widest mt-1">
        {label}
      </p>
    </div>
  );
}

function QuickRoleBtn({ icon, label, onClick, disabled, hoverClass }) {
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.95 }}
      disabled={disabled}
      onClick={onClick}
      className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl bg-white/[0.03] border border-white/10 text-[11px] font-bold text-white/60 transition-all disabled:opacity-40 ${hoverClass}`}
    >
      {icon}
      <span>{label}</span>
    </motion.button>
  );
}

function Modal({ title, children, close }) {
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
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
        className="bg-[#090B14] p-8 rounded-3xl shadow-2xl max-w-lg w-full border border-white/15 relative z-10"
      >
        <div className="flex justify-between items-center mb-5">
          <h2 className="font-black text-2xl uppercase tracking-tight text-white">{title}</h2>
          <button
            onClick={close}
            className="text-white/40 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-2 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        <div className="text-white/55 font-medium leading-relaxed text-sm mb-6">
          {children}
        </div>
        <button
          onClick={close}
          className="w-full bg-white text-black font-black py-3.5 rounded-xl uppercase tracking-widest text-xs hover:bg-slate-200 transition-colors"
        >
          Acknowledge
        </button>
      </motion.div>
    </div>
  );
}