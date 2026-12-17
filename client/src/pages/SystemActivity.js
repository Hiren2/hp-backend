import React, { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import api from "../api/api";
import Toast from "../components/Toast";
import useToast from "../components/useToast";
import {
  Radio,
  ShoppingCart,
  ShieldAlert,
  Activity,
  RefreshCw,
  Search,
  Clock,
  Sparkles,
  Lock,
  Inbox
} from "lucide-react";

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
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

export default function SystemActivity() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  const { toast, showToast } = useToast();

  const fetchActivity = useCallback(
    async (isManual = false) => {
      if (isManual) setRefreshing(true);
      try {
        const ordersRes = await api.get("/orders/admin");

        const orderEvents = (ordersRes.data || []).map((o) => ({
          id: o._id,
          type: "order",
          status: o.status || "Pending",
          message: `Order placed for service "${o.service?.name || "Unknown"}"`,
          actor: o.user?.email || "User",
          time: o.createdAt
        }));

        const sorted = orderEvents.sort(
          (a, b) => new Date(b.time) - new Date(a.time)
        );

        setActivities(sorted);
        if (isManual) showToast("Activity stream synced", "success");
      } catch (err) {
        console.error("SYSTEM ACTIVITY ERROR", err);
        showToast("Failed to load system activity", "error");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    fetchActivity();
  }, [fetchActivity]);

  const orderCount = activities.filter((a) => a.type === "order").length;

  const filteredActivities = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return activities;
    return activities.filter(
      (a) =>
        a.actor?.toLowerCase().includes(q) ||
        a.message?.toLowerCase().includes(q) ||
        a.status?.toLowerCase().includes(q)
    );
  }, [activities, search]);

  const statusPill = (status) => {
    const s = String(status || "").toLowerCase();
    if (s === "completed" || s === "approved")
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    if (s === "rejected")
      return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    if (s === "processing" || s === "shipped")
      return "bg-cyan-500/15 text-cyan-300 border-cyan-500/30";
    return "bg-amber-500/15 text-amber-300 border-amber-500/30";
  };

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-emerald-600/10 rounded-full blur-[160px]" />
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-16 space-y-6"
      >
        {/* V25 Liquid Glass Header */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(34,211,238,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.8)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-emerald-400" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 03 :: Telemetry Stream
                </div>
                <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-emerald-400/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                    <Radio size={22} className="text-cyan-300" />
                  </span>
                  SYSTEM{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-emerald-300">
                    ACTIVITY.
                  </span>
                </h1>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium max-w-xl">
                  Real-time monitoring of platform order events and operational pulse.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="bg-emerald-500/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-emerald-500/25 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_#34d399]" />
                  <span className="text-xs font-mono font-bold tracking-wider uppercase text-emerald-300">
                    Live Feed
                  </span>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => fetchActivity(true)}
                  disabled={refreshing}
                  className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 text-xs font-black uppercase tracking-wider text-white flex items-center gap-2 transition-all"
                >
                  <RefreshCw
                    size={14}
                    className={refreshing ? "animate-spin text-cyan-400" : ""}
                  />
                  Sync
                </motion.button>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* 3-Column KPI Bento Strip */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-1 md:grid-cols-3 gap-5"
        >
          <StatCard
            title="Total Events"
            value={loading ? "—" : activities.length}
            icon={<Activity size={20} />}
            theme="cyan"
          />
          <StatCard
            title="Order Events"
            value={loading ? "—" : orderCount}
            icon={<ShoppingCart size={20} />}
            theme="emerald"
            highlight
          />
          <StatCard
            title="Security Logs"
            value="SuperAdmin Only"
            icon={<Lock size={20} />}
            theme="rose"
            isText
          />
        </motion.div>

        {/* Live Activity Feed */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(34,211,238,0.12)"
            className="bg-[#080B14]/85 backdrop-blur-2xl rounded-[2rem] border border-white/[0.08] shadow-[0_25px_80px_rgba(0,0,0,0.8)] p-6 sm:p-8"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 mb-6 border-b border-white/[0.07]">
              <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-white flex items-center gap-2.5">
                <span className="p-2 bg-cyan-500/10 border border-cyan-500/25 rounded-xl text-cyan-400">
                  <Activity size={16} />
                </span>
                Live Activity Feed
              </h2>

              <div className="relative w-full sm:w-80 group">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter by user, service, or status..."
                  className="w-full bg-black/50 border border-white/[0.1] pl-10 pr-4 py-2 rounded-xl focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-500/15 outline-none transition-all text-xs font-medium text-white placeholder-white/30"
                />
              </div>
            </div>

            {loading ? (
              <div className="space-y-4 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="h-20 bg-white/[0.04] rounded-2xl border border-white/[0.06]"
                  />
                ))}
              </div>
            ) : filteredActivities.length === 0 ? (
              <div className="text-center py-16 text-white/40">
                <Inbox size={52} className="mx-auto mb-3 opacity-25 text-cyan-300" />
                <p className="text-base font-black text-white/75">
                  No activity detected
                </p>
                <p className="text-xs text-white/40 mt-1">
                  {search
                    ? "Try clearing your search filter."
                    : "Order events will appear here in real time."}
                </p>
              </div>
            ) : (
              <div className="relative pl-4 sm:pl-6 space-y-4 before:content-[''] before:absolute before:left-[11px] sm:before:left-[15px] before:top-3 before:bottom-3 before:w-[2px] before:bg-gradient-to-b before:from-cyan-400/60 before:via-emerald-400/30 before:to-transparent">
                {filteredActivities.map((a, i) => (
                  <div
                    key={a.id || i}
                    className="relative flex items-start gap-4 p-4 sm:p-5 rounded-2xl bg-white/[0.025] hover:bg-white/[0.05] border border-white/[0.07] hover:border-cyan-400/30 transition-all group"
                  >
                    {/* Timeline Node Dot */}
                    <span className="absolute -left-[22px] sm:-left-[26px] top-6 w-3 h-3 rounded-full bg-[#080B14] border-2 border-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />

                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0 group-hover:scale-105 transition-transform">
                      <ShoppingCart size={18} />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1.5">
                        <span className="px-2.5 py-0.5 text-[10px] font-mono font-black uppercase tracking-wider rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                          ORDER
                        </span>
                        {a.status && (
                          <span
                            className={`px-2.5 py-0.5 text-[10px] font-mono font-bold uppercase tracking-wider rounded-lg border ${statusPill(
                              a.status
                            )}`}
                          >
                            {a.status}
                          </span>
                        )}
                        {a.id && (
                          <span className="text-[10px] font-mono font-bold text-white/35">
                            #{a.id.slice(-6).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <p className="text-sm text-white/85 leading-relaxed">
                        <span className="font-bold text-cyan-300">
                          {a.actor}
                        </span>{" "}
                        <span className="text-white/40">—</span> {a.message}
                      </p>

                      <p className="text-[11px] font-mono text-white/40 mt-2 flex items-center gap-1.5">
                        <Clock size={12} className="text-cyan-400/70" />
                        {new Date(a.time).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SpotlightCard>
        </motion.div>
      </motion.div>
    </div>
  );
}

// --- SUB-COMPONENT ---

function StatCard({ title, value, icon, theme, highlight, isText }) {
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
    rose: {
      iconBox: "bg-rose-500/10 text-rose-400 border-rose-500/25",
      glow: "rgba(244,63,94,0.16)",
      hoverBorder: "hover:border-rose-400/40"
    }
  };
  const t = themeMap[theme] || themeMap.cyan;

  return (
    <SpotlightCard
      glowColor={t.glow}
      className={`bg-[#080B14]/85 backdrop-blur-2xl p-6 rounded-3xl border ${
        highlight ? "border-emerald-400/40" : "border-white/[0.08]"
      } ${t.hoverBorder} hover:-translate-y-0.5 group`}
    >
      <div className="flex justify-between items-start mb-4">
        <p className="text-[11px] font-mono font-bold text-white/45 tracking-widest uppercase">
          {title}
        </p>
        <div
          className={`p-2.5 rounded-xl border ${t.iconBox} group-hover:scale-110 transition-transform`}
        >
          {icon}
        </div>
      </div>
      <h3
        className={`font-black tracking-tighter ${
          isText
            ? "text-xl sm:text-2xl text-rose-300 flex items-center gap-2"
            : "text-3xl sm:text-4xl text-white"
        }`}
      >
        {isText && <ShieldAlert size={20} className="shrink-0" />}
        {value}
      </h3>
    </SpotlightCard>
  );
}