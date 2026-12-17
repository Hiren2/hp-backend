import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/api";
import { getUser } from "../utils/auth";

import {
  ShoppingCart,
  Package,
  CheckCircle,
  Clock,
  TrendingUp,
  Activity,
  ArrowRight,
  XCircle,
  Sparkles,
  Rocket,
  User,
  Layers,
  Heart,
  MessageSquare,
  Zap,
  Calendar
} from "lucide-react";

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 }
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 90, damping: 18 }
  }
};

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
          background: `radial-gradient(380px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

// --- V25 Glowing Circular SVG Ring Gauge ---
function CircularGauge({ percentage, label, sublabel, gradId, fromColor, toColor }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center">
      <div className="relative w-36 h-36 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60"
            cy="60"
            r={radius}
            stroke="rgba(255,255,255,0.07)"
            strokeWidth="8"
            fill="none"
          />
          <motion.circle
            cx="60"
            cy="60"
            r={radius}
            stroke={`url(#${gradId})`}
            strokeWidth="8"
            strokeLinecap="round"
            fill="none"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          />
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={fromColor} />
              <stop offset="100%" stopColor={toColor} />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black text-white tracking-tighter">
            {clamped}%
          </span>
          <span className="text-[9px] font-mono uppercase tracking-[0.2em] text-white/45 mt-0.5">
            {label}
          </span>
        </div>
      </div>
      {sublabel && (
        <p className="text-[11px] font-mono text-white/40 uppercase tracking-widest mt-3 text-center">
          {sublabel}
        </p>
      )}
    </div>
  );
}

export default function UserDashboard() {
  const user = getUser();

  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    processing: 0,
    shipped: 0,
    completed: 0,
    rejected: 0
  });

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return "Good Morning";
    if (hour >= 12 && hour < 17) return "Good Afternoon";
    return "Good Evening";
  };

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await api.get("/orders/my");
        const fetched = res.data || [];
        setOrders(fetched);

        const total = fetched.length;
        const pending = fetched.filter((o) => o.status === "Pending").length;
        const approved = fetched.filter((o) => o.status === "Approved").length;
        const processing = fetched.filter((o) => o.status === "Processing").length;
        const shipped = fetched.filter((o) => o.status === "Shipped").length;
        const completed = fetched.filter((o) => o.status === "Completed").length;
        const rejected = fetched.filter((o) => o.status === "Rejected").length;

        setStats({
          total,
          pending,
          approved,
          processing,
          shipped,
          completed,
          rejected
        });
      } catch (err) {
        console.error("USER DASHBOARD ERROR", err);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const validOrders = stats.total - stats.rejected;
  const completionRate =
    validOrders <= 0 ? 0 : Math.round((stats.completed / validOrders) * 100);
  const activeOrders = stats.approved + stats.processing + stats.shipped;

  const tabs = [
    { id: "overview", label: "Overview", icon: <Activity size={14} /> },
    { id: "pipeline", label: "Live Pipeline", icon: <Layers size={14} /> },
    { id: "actions", label: "Quick Vault", icon: <Zap size={14} /> }
  ];

  const getStatusBadge = (status) => {
    const map = {
      Pending: "bg-amber-500/15 text-amber-300 border-amber-500/30",
      Approved: "bg-cyan-500/15 text-cyan-300 border-cyan-500/30",
      Processing: "bg-indigo-500/15 text-indigo-300 border-indigo-500/30",
      Shipped: "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/30",
      Completed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
      Rejected: "bg-rose-500/15 text-rose-300 border-rose-500/30"
    };
    return map[status] || "bg-white/10 text-white/70 border-white/20";
  };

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
        className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-16 space-y-6"
      >
        {/* V25 Liquid Glass Header + Talmo Pill Switcher */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(34,211,238,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.75)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-emerald-400" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 01 :: Client Workspace
                </div>
                <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-emerald-400/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                    <User size={22} className="text-cyan-300" />
                  </span>
                  <span>
                    {getGreeting()},{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-emerald-300">
                      {user?.name?.split(" ")[0] || "Client"}.
                    </span>
                  </span>
                </h1>
                <p className="text-white/45 mt-2 text-sm sm:text-base font-medium max-w-xl">
                  Real-time overview of your enterprise service requests, fulfillment velocity, and order pipeline.
                </p>
              </div>

              {/* Talmo-Style Instant Pill Tab Switcher */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center p-1.5 rounded-full bg-black/60 border border-white/[0.08] backdrop-blur-xl">
                  {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`relative px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-colors ${
                          isActive
                            ? "text-black"
                            : "text-white/55 hover:text-white"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="userDashPill"
                            transition={{
                              type: "spring",
                              stiffness: 350,
                              damping: 30
                            }}
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-300 via-white to-emerald-300 shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                          />
                        )}
                        <span className="relative z-10 flex items-center gap-1.5">
                          {tab.icon} {tab.label}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <Link
                  to="/services"
                  className="px-5 py-2.5 rounded-full bg-white/[0.05] hover:bg-cyan-400 hover:text-black border border-white/15 hover:border-cyan-400 text-xs font-black uppercase tracking-widest transition-all flex items-center gap-2"
                >
                  New Request <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* 4-Column Liquid Glass KPI Bento Strip */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <StatCard
            icon={<Package size={20} />}
            title="Total Orders"
            value={loading ? "—" : stats.total}
            note="All time requests"
            theme="cyan"
          />
          <StatCard
            icon={<Clock size={20} />}
            title="Pending Review"
            value={loading ? "—" : stats.pending}
            note="Awaiting approval"
            theme="amber"
          />
          <StatCard
            icon={<Rocket size={20} />}
            title="Active Pipeline"
            value={loading ? "—" : activeOrders}
            note="Approved & in-progress"
            theme="fuchsia"
          />
          <StatCard
            icon={<CheckCircle size={20} />}
            title="Completed"
            value={loading ? "—" : stats.completed}
            note="Delivered successfully"
            theme="emerald"
          />
        </motion.div>

        {/* Instant Morphing Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === "overview" && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-5"
            >
              {/* Left: V25 Circular Gauge + Pipeline Breakdown */}
              <SpotlightCard
                glowColor="rgba(52,211,153,0.14)"
                className="lg:col-span-5 bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl flex flex-col justify-between"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-emerald-500/10 border border-emerald-500/25 rounded-xl text-emerald-400">
                      <TrendingUp size={18} />
                    </div>
                    <h3 className="font-black uppercase tracking-wider text-white text-sm">
                      Fulfillment Score
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/25">
                    LIVE METRIC
                  </span>
                </div>

                <div className="py-2">
                  <CircularGauge
                    percentage={completionRate}
                    label="Delivered"
                    sublabel="Delivered vs Valid Orders"
                    gradId="clientCompletionGrad"
                    fromColor="#22D3EE"
                    toColor="#34D399"
                  />
                </div>

                {/* Mini Pipeline Distribution Bars */}
                <div className="mt-6 pt-5 border-t border-white/[0.07] space-y-3">
                  {[
                    {
                      label: "Completed",
                      count: stats.completed,
                      color: "bg-emerald-400"
                    },
                    {
                      label: "In Progress",
                      count: activeOrders,
                      color: "bg-cyan-400"
                    },
                    {
                      label: "Pending",
                      count: stats.pending,
                      color: "bg-amber-400"
                    }
                  ].map((item) => {
                    const pct =
                      stats.total > 0
                        ? Math.round((item.count / stats.total) * 100)
                        : 0;
                    return (
                      <div key={item.label} className="space-y-1">
                        <div className="flex justify-between text-[11px] font-mono text-white/55">
                          <span>{item.label}</span>
                          <span className="text-white font-bold">
                            {item.count} ({pct}%)
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-white/[0.05] rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.9 }}
                            className={`h-full rounded-full ${item.color}`}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </SpotlightCard>

              {/* Right: Live Activity Insights + Quick Jump */}
              <SpotlightCard
                glowColor="rgba(34,211,238,0.14)"
                className="lg:col-span-7 bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 bg-cyan-500/10 border border-cyan-500/25 rounded-xl text-cyan-400">
                        <Activity size={18} />
                      </div>
                      <h3 className="font-black uppercase tracking-wider text-white text-sm">
                        Activity Insight
                      </h3>
                    </div>
                    <button
                      onClick={() => setActiveTab("pipeline")}
                      className="text-[11px] font-mono font-bold text-cyan-300 hover:text-cyan-200 transition-colors flex items-center gap-1"
                    >
                      Inspect Orders <ArrowRight size={13} />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {loading ? (
                      <div className="animate-pulse space-y-3">
                        <div className="h-12 bg-white/[0.05] rounded-xl w-full" />
                        <div className="h-12 bg-white/[0.05] rounded-xl w-full" />
                        <div className="h-12 bg-white/[0.05] rounded-xl w-full" />
                      </div>
                    ) : (
                      <>
                        {stats.pending > 0 && (
                          <ActivityRow
                            icon={<Clock size={16} />}
                            text={`${stats.pending} order(s) waiting for manager approval`}
                            color="amber"
                          />
                        )}

                        {activeOrders > 0 && (
                          <ActivityRow
                            icon={<Rocket size={16} />}
                            text={`${activeOrders} order(s) actively being fulfilled`}
                            color="cyan"
                          />
                        )}

                        {stats.completed > 0 && (
                          <ActivityRow
                            icon={<CheckCircle size={16} />}
                            text={`${stats.completed} order(s) delivered successfully`}
                            color="emerald"
                          />
                        )}

                        {stats.rejected > 0 && (
                          <ActivityRow
                            icon={<XCircle size={16} />}
                            text={`${stats.rejected} order(s) rejected`}
                            color="rose"
                          />
                        )}

                        {stats.total === 0 && (
                          <div className="flex flex-col items-center justify-center py-10 text-white/35 border border-dashed border-white/10 rounded-2xl">
                            <Package size={32} className="mb-2 opacity-60" />
                            <p className="text-sm font-bold text-white/60">
                              No service requests yet
                            </p>
                            <p className="text-xs text-white/35 mt-1">
                              Browse the catalog to initialize your first order.
                            </p>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {/* Bottom Quick Links inside Overview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6 pt-6 border-t border-white/[0.07]">
                  <Link
                    to="/services"
                    className="p-4 rounded-2xl bg-white/[0.03] hover:bg-cyan-500/10 border border-white/[0.07] hover:border-cyan-400/35 transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <ShoppingCart size={18} className="text-cyan-400" />
                      <span className="text-xs font-black uppercase tracking-wider">
                        Browse Services
                      </span>
                    </div>
                    <ArrowRight
                      size={15}
                      className="text-white/30 group-hover:text-cyan-300 group-hover:translate-x-1 transition-all"
                    />
                  </Link>

                  <Link
                    to="/my-orders"
                    className="p-4 rounded-2xl bg-white/[0.03] hover:bg-fuchsia-500/10 border border-white/[0.07] hover:border-fuchsia-400/35 transition-all flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <Package size={18} className="text-fuchsia-400" />
                      <span className="text-xs font-black uppercase tracking-wider">
                        All Orders
                      </span>
                    </div>
                    <ArrowRight
                      size={15}
                      className="text-white/30 group-hover:text-fuchsia-300 group-hover:translate-x-1 transition-all"
                    />
                  </Link>
                </div>
              </SpotlightCard>
            </motion.div>
          )}

          {activeTab === "pipeline" && (
            <motion.div
              key="pipeline"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
            >
              <SpotlightCard
                glowColor="rgba(34,211,238,0.12)"
                className="bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-lg font-black text-white tracking-tight">
                      Recent Service Requests
                    </h3>
                    <p className="text-xs text-white/45 mt-0.5">
                      Latest 5 orders synced directly from your account pipeline.
                    </p>
                  </div>
                  <Link
                    to="/my-orders"
                    className="px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-mono font-bold hover:bg-cyan-500/20 transition-colors w-fit"
                  >
                    Open Full Order History →
                  </Link>
                </div>

                {loading ? (
                  <div className="animate-pulse space-y-3">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="h-16 bg-white/[0.04] rounded-2xl" />
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="py-12 text-center border border-dashed border-white/10 rounded-2xl text-white/40">
                    <Package size={36} className="mx-auto mb-3 opacity-50" />
                    <p className="font-bold text-white/65">No orders in pipeline</p>
                    <Link
                      to="/services"
                      className="inline-flex items-center gap-2 mt-4 px-5 py-2.5 rounded-full bg-cyan-400 text-black font-black text-xs uppercase tracking-widest"
                    >
                      Explore Services <ArrowRight size={14} />
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.slice(0, 5).map((order) => (
                      <Link
                        key={order._id}
                        to="/my-orders"
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-2xl bg-white/[0.025] hover:bg-white/[0.05] border border-white/[0.06] hover:border-cyan-400/30 transition-all group"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/25 flex items-center justify-center text-cyan-300 shrink-0">
                            <Package size={18} />
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-black text-white truncate group-hover:text-cyan-300 transition-colors">
                              {order.service?.title ||
                                order.items?.[0]?.service?.title ||
                                `Order #${order._id?.slice(-6)?.toUpperCase()}`}
                            </p>
                            <p className="text-[11px] font-mono text-white/40 flex items-center gap-2 mt-0.5">
                              <Calendar size={11} />
                              {order.createdAt
                                ? new Date(order.createdAt).toLocaleDateString()
                                : "Recent"}
                              <span>•</span>
                              <span>ID: {order._id?.slice(-6)?.toUpperCase()}</span>
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                          {order.totalAmount !== undefined && (
                            <span className="text-sm font-mono font-black text-white">
                              ₹{Number(order.totalAmount).toLocaleString("en-IN")}
                            </span>
                          )}
                          <span
                            className={`px-3 py-1 rounded-full text-[10px] font-mono font-black uppercase tracking-wider border ${getStatusBadge(
                              order.status
                            )}`}
                          >
                            {order.status}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </SpotlightCard>
            </motion.div>
          )}

          {activeTab === "actions" && (
            <motion.div
              key="actions"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.25 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-5"
            >
              <QuickActionCard
                to="/services"
                icon={<ShoppingCart size={24} />}
                title="Browse Services"
                desc="Explore our enterprise catalog and place new service requests."
                color="cyan"
              />
              <QuickActionCard
                to="/my-orders"
                icon={<Package size={24} />}
                title="My Orders"
                desc="Track live fulfillment status and inspect complete order invoices."
                color="fuchsia"
              />
              <QuickActionCard
                to="/wishlist"
                icon={<Heart size={24} />}
                title="Saved Items"
                desc="Review your bookmarked enterprise solutions for quick checkout."
                color="rose"
              />
              <QuickActionCard
                to="/support"
                icon={<MessageSquare size={24} />}
                title="AI Concierge Support"
                desc="Get instant help from our Gemini NLP assistant with zero downtime."
                color="emerald"
              />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function StatCard({ icon, title, value, note, theme }) {
  const themeMap = {
    cyan: {
      iconBox: "bg-cyan-500/10 text-cyan-400 border-cyan-500/25",
      glow: "rgba(34,211,238,0.16)",
      hoverBorder: "hover:border-cyan-400/40"
    },
    emerald: {
      iconBox: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
      glow: "rgba(52,211,153,0.16)",
      hoverBorder: "hover:border-emerald-400/40"
    },
    amber: {
      iconBox: "bg-amber-500/10 text-amber-400 border-amber-500/25",
      glow: "rgba(245,158,11,0.16)",
      hoverBorder: "hover:border-amber-400/40"
    },
    fuchsia: {
      iconBox: "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/25",
      glow: "rgba(217,70,239,0.16)",
      hoverBorder: "hover:border-fuchsia-400/40"
    }
  };
  const t = themeMap[theme] || themeMap.cyan;

  return (
    <SpotlightCard
      glowColor={t.glow}
      className={`bg-[#080B14]/85 backdrop-blur-2xl p-6 rounded-3xl border border-white/[0.08] ${t.hoverBorder} hover:-translate-y-1 group`}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-[11px] font-bold text-white/45 uppercase tracking-widest">
          {title}
        </h3>
        <div
          className={`p-2.5 rounded-xl border ${t.iconBox} group-hover:scale-110 transition-transform duration-300`}
        >
          {icon}
        </div>
      </div>
      <p className="text-3xl sm:text-4xl font-black text-white tracking-tighter">
        {value}
      </p>
      <p className="text-xs font-medium text-white/40 mt-1.5">{note}</p>
    </SpotlightCard>
  );
}

function ActivityRow({ icon, text, color }) {
  const colorClasses = {
    amber: "bg-amber-500/10 text-amber-300 border-amber-500/20",
    cyan: "bg-cyan-500/10 text-cyan-300 border-cyan-500/20",
    emerald: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
    rose: "bg-rose-500/10 text-rose-300 border-rose-500/20"
  };

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3.5 rounded-xl border ${
        colorClasses[color] || colorClasses.cyan
      } text-xs sm:text-sm font-mono font-bold transition-all hover:scale-[1.01]`}
    >
      <span className="shrink-0">{icon}</span>
      <span>{text}</span>
    </div>
  );
}

function QuickActionCard({ to, icon, title, desc, color }) {
  const styles = {
    cyan: {
      glow: "rgba(34,211,238,0.18)",
      border: "group-hover:border-cyan-400/45",
      icon: "bg-cyan-500/10 border-cyan-500/25 text-cyan-400",
      text: "group-hover:text-cyan-300"
    },
    fuchsia: {
      glow: "rgba(217,70,239,0.18)",
      border: "group-hover:border-fuchsia-400/45",
      icon: "bg-fuchsia-500/10 border-fuchsia-500/25 text-fuchsia-400",
      text: "group-hover:text-fuchsia-300"
    },
    rose: {
      glow: "rgba(244,63,94,0.18)",
      border: "group-hover:border-rose-400/45",
      icon: "bg-rose-500/10 border-rose-500/25 text-rose-400",
      text: "group-hover:text-rose-300"
    },
    emerald: {
      glow: "rgba(52,211,153,0.18)",
      border: "group-hover:border-emerald-400/45",
      icon: "bg-emerald-500/10 border-emerald-500/25 text-emerald-400",
      text: "group-hover:text-emerald-300"
    }
  };
  const s = styles[color] || styles.cyan;

  return (
    <Link to={to} className="block group">
      <SpotlightCard
        glowColor={s.glow}
        className={`bg-[#080B14]/85 backdrop-blur-2xl rounded-[1.75rem] p-6 sm:p-7 border border-white/[0.08] ${s.border} group-hover:-translate-y-1 shadow-xl`}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <div
              className={`p-3.5 rounded-2xl border ${s.icon} group-hover:scale-110 transition-transform duration-300`}
            >
              {icon}
            </div>
            <h2
              className={`text-xl sm:text-2xl font-black tracking-tight text-white ${s.text} transition-colors`}
            >
              {title}
            </h2>
          </div>
          <ArrowRight
            className={`text-white/30 ${s.text} group-hover:translate-x-1.5 transition-all`}
          />
        </div>
        <p className="text-sm font-medium text-white/45 pl-16">{desc}</p>
      </SpotlightCard>
    </Link>
  );
}