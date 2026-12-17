import React, { useEffect, useState, useMemo } from "react";
import { motion } from "framer-motion";
import api from "../api/api";
import GlobalLoader from "../components/GlobalLoader";
import EmptyState from "../components/EmptyState";
import Toast from "../components/Toast";
import useToast from "../components/useToast";
import Swal from "sweetalert2";
import {
  Star,
  MessageSquareQuote,
  Trash2,
  CheckCircle,
  ShieldAlert,
  Sparkles,
  Search,
  ThumbsUp,
  AlertTriangle,
  TrendingUp,
  MessageSquare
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

export default function AdminReviews() {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterRating, setFilterRating] = useState("all");
  const [search, setSearch] = useState("");
  const { toast, showToast } = useToast();

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchReviews = async () => {
    try {
      const res = await api.get("/reviews/all");
      setReviews(res.data || []);
    } catch (err) {
      showToast("Failed to load feedback.", "error");
    } finally {
      setLoading(false);
    }
  };

  const sentimentStats = useMemo(() => {
    const total = reviews.length;
    const positive = reviews.filter((r) => r.rating >= 4).length;
    const neutral = reviews.filter((r) => r.rating === 3).length;
    const critical = reviews.filter((r) => r.rating <= 2).length;
    const satisfaction =
      total > 0 ? Math.round((positive / total) * 100) : 0;

    return { total, positive, neutral, critical, satisfaction };
  }, [reviews]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reviews.filter((r) => {
      const matchesRating =
        filterRating === "all" || r.rating === parseInt(filterRating, 10);
      const matchesSearch =
        !q ||
        (r.comment || "").toLowerCase().includes(q) ||
        (r.user?.name || "").toLowerCase().includes(q) ||
        (r.service?.name || "").toLowerCase().includes(q);
      return matchesRating && matchesSearch;
    });
  }, [filterRating, search, reviews]);

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Remove Feedback?",
      text: "This review will be permanently deleted from the system.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#1e293b",
      confirmButtonText: "Yes, Delete it",
      background: "#080B14",
      color: "#f8fafc",
      customClass: {
        popup: "border border-white/15 rounded-3xl shadow-2xl"
      }
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/reviews/${id}`);
      showToast("Review deleted successfully", "success");
      fetchReviews();
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to delete review",
        "error"
      );
    }
  };

  const calculateAverage = () => {
    if (reviews.length === 0) return "0.0";
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  const ratingTabs = [
    { id: "all", label: "All" },
    { id: "5", label: "5 ★" },
    { id: "4", label: "4 ★" },
    { id: "3", label: "3 ★" },
    { id: "2", label: "2 ★" },
    { id: "1", label: "1 ★" }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030308] flex items-center justify-center">
        <GlobalLoader text="Loading Customer Insights..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-amber-500/40 selection:text-amber-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-amber-500/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-16 space-y-6"
      >
        {/* V25 Liquid Glass Header + Rating Pills + Search */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(251,191,36,0.16)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.8)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-amber-400 via-white to-cyan-400" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 03 :: Sentiment Intelligence
                </div>
                <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400/20 to-cyan-400/20 border border-amber-400/30 flex items-center justify-center shrink-0">
                    <MessageSquareQuote size={22} className="text-amber-300" />
                  </span>
                  FEEDBACK{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-white to-cyan-300">
                    HUB.
                  </span>
                </h1>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium max-w-xl">
                  Monitor customer sentiment, verified service ratings, and real-time client reviews.
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <div className="bg-black/50 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-white/10 text-center">
                  <p className="text-[9px] font-mono uppercase tracking-widest text-white/45 font-bold mb-0.5">
                    Total Reviews
                  </p>
                  <p className="text-2xl font-black text-white tracking-tighter">
                    {reviews.length}
                  </p>
                </div>

                <div className="bg-amber-500/10 backdrop-blur-md px-5 py-3.5 rounded-2xl border border-amber-400/30 text-center">
                  <p className="text-[9px] font-mono uppercase tracking-widest text-amber-300/80 font-bold mb-0.5">
                    Avg Rating
                  </p>
                  <div className="flex items-center gap-1.5 justify-center">
                    <span className="text-2xl font-black text-amber-300 tracking-tighter">
                      {calculateAverage()}
                    </span>
                    <Star size={18} fill="#fbbf24" className="text-amber-400" />
                  </div>
                </div>
              </div>
            </div>

            {/* Talmo Instant Rating Pills + Search */}
            <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="inline-flex flex-wrap items-center p-1.5 rounded-2xl sm:rounded-full bg-black/60 border border-white/[0.08] backdrop-blur-xl w-fit">
                {ratingTabs.map((tab) => {
                  const isActive = filterRating === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setFilterRating(tab.id)}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                        isActive
                          ? "text-black"
                          : "text-white/55 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="adminReviewsRatingPill"
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 30
                          }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-300 via-white to-cyan-300 shadow-[0_0_20px_rgba(251,191,36,0.35)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-80 group">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-amber-400 transition-colors"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search user, service, or comment..."
                  className="w-full bg-black/50 border border-white/[0.1] pl-10 pr-4 py-2.5 rounded-xl focus:border-amber-400/50 focus:ring-2 focus:ring-amber-500/15 outline-none transition-all text-xs font-medium text-white placeholder-white/30"
                />
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* 4-Column Sentiment KPI Strip */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <SentimentStatCard
            title="Satisfaction"
            value={`${sentimentStats.satisfaction}%`}
            icon={<TrendingUp size={18} />}
            theme="cyan"
          />
          <SentimentStatCard
            title="Positive (4–5★)"
            value={sentimentStats.positive}
            icon={<ThumbsUp size={18} />}
            theme="emerald"
          />
          <SentimentStatCard
            title="Neutral (3★)"
            value={sentimentStats.neutral}
            icon={<MessageSquare size={18} />}
            theme="amber"
          />
          <SentimentStatCard
            title="Critical (1–2★)"
            value={sentimentStats.critical}
            icon={<AlertTriangle size={18} />}
            theme="rose"
          />
        </motion.div>

        {/* Reviews Grid */}
        {filtered.length === 0 ? (
          <motion.div variants={fadeUp} className="pt-4">
            <EmptyState
              title="No Feedback Found"
              description="There are no reviews matching your current criteria."
            />
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filtered.map((r) => {
              const glow =
                r.rating <= 2
                  ? "rgba(244,63,94,0.16)"
                  : r.rating === 5
                  ? "rgba(52,211,153,0.16)"
                  : "rgba(34,211,238,0.14)";

              return (
                <motion.div key={r._id} variants={fadeUp}>
                  <SpotlightCard
                    glowColor={glow}
                    className="bg-[#080B14]/85 backdrop-blur-2xl p-6 rounded-[1.75rem] border border-white/[0.08] hover:border-white/20 shadow-xl flex flex-col h-full group hover:-translate-y-1"
                  >
                    {r.rating <= 2 && (
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-rose-500 to-amber-500" />
                    )}
                    {r.rating === 5 && (
                      <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-400 to-cyan-400" />
                    )}

                    <div className="flex justify-between items-start mb-4">
                      <div className="flex gap-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            size={15}
                            fill={i < r.rating ? "#fbbf24" : "none"}
                            className={
                              i < r.rating
                                ? "text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.45)]"
                                : "text-white/15"
                            }
                          />
                        ))}
                      </div>

                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => handleDelete(r._id)}
                        className="text-white/35 hover:text-rose-400 bg-white/[0.04] hover:bg-rose-500/15 border border-white/[0.07] hover:border-rose-500/30 p-2 rounded-xl transition-all"
                        title="Delete Feedback"
                      >
                        <Trash2 size={14} />
                      </motion.button>
                    </div>

                    <div className="mb-6 flex-1">
                      <p className="text-white/80 font-medium text-sm leading-relaxed italic">
                        "{r.comment || "No written comment provided."}"
                      </p>
                    </div>

                    <div className="mt-auto pt-4 border-t border-white/[0.07] flex items-center justify-between">
                      <div className="flex items-center gap-3 min-w-0">
                        {r.user?.image ? (
                          <img
                            src={r.user.image}
                            alt={r.user?.name || "User"}
                            className="w-10 h-10 rounded-full object-cover border border-white/15 bg-[#0B101D] shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-gradient-to-br from-amber-500/20 to-cyan-500/20 border border-white/15 text-amber-300 rounded-full flex items-center justify-center font-black text-sm shrink-0">
                            {r.user?.name
                              ? r.user.name.charAt(0).toUpperCase()
                              : "U"}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-white text-sm flex items-center gap-1.5 truncate">
                            {r.user?.name || "Unknown User"}
                            {r.user?.isDemo && (
                              <ShieldAlert
                                size={13}
                                className="text-amber-400 shrink-0"
                                title="Sandbox User"
                              />
                            )}
                          </p>
                          <p className="text-[10px] font-mono text-white/40 font-bold uppercase tracking-wider mt-0.5">
                            {new Date(r.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3.5 bg-black/50 p-2.5 rounded-xl border border-white/[0.07] flex items-center gap-2">
                      <CheckCircle
                        size={14}
                        className="text-cyan-400 shrink-0"
                      />
                      <span className="text-xs font-mono font-bold text-white/65 truncate">
                        For: {r.service?.name || "Deleted Service"}
                      </span>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}

// --- SUB-COMPONENT ---

function SentimentStatCard({ title, value, icon, theme }) {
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
      className={`bg-[#080B14]/85 backdrop-blur-2xl p-5 rounded-3xl border border-white/[0.08] ${t.hoverBorder} hover:-translate-y-0.5 group`}
    >
      <div className="flex justify-between items-start mb-3">
        <p className="text-[10px] font-mono font-bold text-white/45 tracking-widest uppercase">
          {title}
        </p>
        <div
          className={`p-2 rounded-xl border ${t.iconBox} group-hover:scale-110 transition-transform`}
        >
          {icon}
        </div>
      </div>
      <h3 className="text-2xl sm:text-3xl font-black text-white tracking-tighter">
        {value}
      </h3>
    </SpotlightCard>
  );
}