import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/api";
import GlobalLoader from "../components/GlobalLoader";
import EmptyState from "../components/EmptyState";
import { generateInvoice } from "../utils/generateInvoice";
import { getUser } from "../utils/auth";

import {
  Package,
  CheckCircle,
  XCircle,
  Eye,
  Download,
  CalendarDays,
  Star,
  X,
  Send,
  AlertCircle,
  Sparkles,
  FileText
} from "lucide-react";

const STEPS = ["Pending", "Approved", "Processing", "Shipped", "Completed"];

const staggerContainer = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.08 }
  }
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 70, damping: 16 }
  }
};

const MOOD_CONFIG = {
  0: {
    label: "Tap a Star",
    sub: "Your feedback shapes our quality",
    ring: "border-cyan-400/30 shadow-[0_0_35px_rgba(34,211,238,0.18)]",
    bg: "from-cyan-500/15 via-[#0B101D] to-fuchsia-500/10",
    stroke: "#22d3ee",
    text: "text-cyan-300"
  },
  1: {
    label: "Frustrated",
    sub: "We're sorry! Tell us what went wrong.",
    ring: "border-rose-500/60 shadow-[0_0_45px_rgba(244,63,94,0.35)]",
    bg: "from-rose-600/25 via-[#14080E] to-red-900/20",
    stroke: "#fb7185",
    text: "text-rose-400"
  },
  2: {
    label: "Disappointed",
    sub: "Not up to the mark — we'll fix this.",
    ring: "border-orange-500/55 shadow-[0_0_40px_rgba(249,115,22,0.3)]",
    bg: "from-orange-500/20 via-[#140D08] to-amber-900/20",
    stroke: "#fb923c",
    text: "text-orange-400"
  },
  3: {
    label: "Decent",
    sub: "Good, with room to make it even better.",
    ring: "border-indigo-400/55 shadow-[0_0_40px_rgba(129,140,248,0.3)]",
    bg: "from-indigo-500/20 via-[#0B0D1A] to-blue-900/20",
    stroke: "#818cf8",
    text: "text-indigo-300"
  },
  4: {
    label: "Very Happy",
    sub: "Awesome! Glad you loved the experience.",
    ring: "border-emerald-400/60 shadow-[0_0_45px_rgba(52,211,153,0.35)]",
    bg: "from-emerald-500/25 via-[#071410] to-cyan-900/20",
    stroke: "#34d399",
    text: "text-emerald-300"
  },
  5: {
    label: "Pure Luxury!",
    sub: "5-Star perfection! Thank you for trusting us.",
    ring: "border-amber-400/80 shadow-[0_0_60px_rgba(251,191,36,0.45)]",
    bg: "from-amber-400/30 via-[#151007] to-fuchsia-500/25",
    stroke: "#fbbf24",
    text: "text-amber-300"
  }
};

// --- Luxury Reactive Animated Character ---
function MoodCharacter({ activeRating }) {
  const mood = MOOD_CONFIG[activeRating] || MOOD_CONFIG[0];

  const getMotionVariant = () => {
    if (activeRating === 1) {
      return {
        x: [-4, 4, -3, 3, 0],
        rotate: [-3, 3, -2, 2, 0],
        transition: { duration: 0.45 }
      };
    }
    if (activeRating === 5) {
      return {
        y: [0, -8, 0],
        scale: [1, 1.08, 1],
        transition: { duration: 0.6, type: "spring", stiffness: 220 }
      };
    }
    if (activeRating === 4) {
      return {
        y: [0, -5, 0],
        scale: [1, 1.04, 1],
        transition: { duration: 0.4 }
      };
    }
    return {
      y: 0,
      x: 0,
      scale: 1,
      rotate: 0,
      transition: { duration: 0.3 }
    };
  };

  return (
    <div className="flex flex-col items-center justify-center mb-6">
      <div className="relative flex items-center justify-center">
        {/* 5-Star Orbiting Luxury Sparkles */}
        <AnimatePresence>
          {activeRating === 5 && (
            <>
              {[
                { x: -56, y: -32, delay: 0 },
                { x: 58, y: -28, delay: 0.1 },
                { x: -48, y: 34, delay: 0.15 },
                { x: 52, y: 32, delay: 0.05 },
                { x: 0, y: -58, delay: 0.2 }
              ].map((sp, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
                  animate={{
                    opacity: [0, 1, 0.85],
                    scale: [0.4, 1.2, 0.9],
                    x: sp.x,
                    y: sp.y
                  }}
                  exit={{ opacity: 0, scale: 0 }}
                  transition={{ duration: 0.5, delay: sp.delay }}
                  className="absolute pointer-events-none text-amber-300 drop-shadow-[0_0_10px_#fbbf24]"
                >
                  <Sparkles size={16} />
                </motion.div>
              ))}
            </>
          )}
        </AnimatePresence>

        {/* Character Orb */}
        <motion.div
          key={activeRating}
          animate={getMotionVariant()}
          className={`w-24 h-24 rounded-full bg-gradient-to-br ${mood.bg} border-2 ${mood.ring} flex items-center justify-center relative transition-colors duration-300`}
        >
          <svg
            viewBox="0 0 80 80"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-16 h-16"
          >
            {/* Eyebrows / Eyes based on rating */}
            {activeRating === 1 && (
              <>
                <path
                  d="M20 26L33 32"
                  stroke={mood.stroke}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M60 26L47 32"
                  stroke={mood.stroke}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle cx="28" cy="37" r="3.5" fill={mood.stroke} />
                <circle cx="52" cy="37" r="3.5" fill={mood.stroke} />
                {/* Frustrated Frown */}
                <path
                  d="M27 56C32 48 48 48 53 56"
                  stroke={mood.stroke}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </>
            )}

            {activeRating === 2 && (
              <>
                <path
                  d="M22 30L32 27"
                  stroke={mood.stroke}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <path
                  d="M58 30L48 27"
                  stroke={mood.stroke}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle cx="28" cy="37" r="3.5" fill={mood.stroke} />
                <circle cx="52" cy="37" r="3.5" fill={mood.stroke} />
                {/* Sad Mouth */}
                <path
                  d="M29 55C34 50 46 50 51 55"
                  stroke={mood.stroke}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </>
            )}

            {(activeRating === 0 || activeRating === 3) && (
              <>
                <circle cx="28" cy="35" r="4" fill={mood.stroke} />
                <circle cx="52" cy="35" r="4" fill={mood.stroke} />
                {/* Calm Neutral / Slight Smile */}
                <path
                  d={activeRating === 0 ? "M31 52H49" : "M29 52C34 55 46 55 51 52"}
                  stroke={mood.stroke}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </>
            )}

            {activeRating === 4 && (
              <>
                <path
                  d="M23 36C25 31 31 31 33 36"
                  stroke={mood.stroke}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <path
                  d="M47 36C49 31 55 31 57 36"
                  stroke={mood.stroke}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                {/* Happy Smile */}
                <path
                  d="M26 49C31 58 49 58 54 49"
                  stroke={mood.stroke}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
              </>
            )}

            {activeRating === 5 && (
              <>
                {/* Star-Struck Eyes */}
                <path
                  d="M28 28L30 33L35 35L30 37L28 42L26 37L21 35L26 33L28 28Z"
                  fill={mood.stroke}
                />
                <path
                  d="M52 28L54 33L59 35L54 37L52 42L50 37L45 35L50 33L52 28Z"
                  fill={mood.stroke}
                />
                {/* Ecstatic Wide Grin */}
                <path
                  d="M24 48C29 61 51 61 56 48Z"
                  fill={mood.stroke}
                  fillOpacity="0.22"
                  stroke={mood.stroke}
                  strokeWidth="3.2"
                  strokeLinejoin="round"
                />
              </>
            )}
          </svg>
        </motion.div>
      </div>

      {/* Mood Label */}
      <motion.div
        key={`text-${activeRating}`}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2 }}
        className="text-center mt-3.5"
      >
        <p className={`text-sm font-black uppercase tracking-[0.2em] ${mood.text}`}>
          {mood.label}
        </p>
        <p className="text-xs text-white/45 font-medium mt-1">{mood.sub}</p>
      </motion.div>
    </div>
  );
}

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
          background: `radial-gradient(400px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const currentUser = getUser();

  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ratedServices, setRatedServices] = useState(new Set());

  useEffect(() => {
    fetchMyOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchMyOrders = async () => {
    try {
      const res = await api.get("/orders/my");
      const fetchedOrders = res.data || [];
      setOrders(fetchedOrders);

      const completedServiceIds = [
        ...new Set(
          fetchedOrders
            .filter((o) => o.status === "Completed" && o.service)
            .map((o) => (typeof o.service === "object" ? o.service._id : o.service))
        )
      ];

      const ratedSet = new Set();

      for (let sId of completedServiceIds) {
        try {
          const revRes = await api.get(`/reviews/service/${sId}`);
          const hasRated = revRes.data.some(
            (r) =>
              String(r.user?._id || r.user) ===
              String(currentUser?._id || currentUser?.id)
          );
          if (hasRated) {
            ratedSet.add(String(sId));
          }
        } catch {
          console.warn(`Could not check reviews for service ${sId}`);
        }
      }
      setRatedServices(ratedSet);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const getStepIndex = (status) => {
    return STEPS.indexOf(status);
  };

  const getDisplayName = () => {
    const raw = currentUser?.name?.trim();
    if (!raw) return "Customer";
    return raw.split(" ")[0];
  };

  const handleDownload = async (order) => {
    try {
      const doc = await generateInvoice(order);
      const shortId = order._id.slice(-6).toUpperCase();
      const safeName = currentUser?.name
        ? currentUser.name.trim().replace(/\s+/g, "_")
        : "Customer";

      if (typeof doc.setProperties === "function") {
        doc.setProperties({
          title: `${getDisplayName()}'s Order Invoice #${shortId}`
        });
      }

      doc.save(`${safeName}_Order_Invoice_${shortId}.pdf`);
    } catch (err) {
      console.error("Download error:", err);
    }
  };

  const handleView = async (order) => {
    try {
      const doc = await generateInvoice(order);
      const shortId = order._id.slice(-6).toUpperCase();
      const firstName = getDisplayName();
      const tabTitle = `${firstName}'s Order Invoice #${shortId} | H&P Solutions`;

      if (typeof doc.setProperties === "function") {
        doc.setProperties({ title: tabTitle });
      }

      const blobUrl = doc.output("bloburl");
      const invoiceWindow = window.open("", "_blank");

      if (invoiceWindow) {
        invoiceWindow.document.open();
        invoiceWindow.document.write(`
          <!DOCTYPE html>
          <html lang="en">
            <head>
              <meta charset="utf-8" />
              <title>${tabTitle}</title>
              <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=2" />
              <style>
                html, body {
                  margin: 0;
                  padding: 0;
                  width: 100%;
                  height: 100%;
                  background-color: #030308;
                  overflow: hidden;
                }
                iframe {
                  width: 100%;
                  height: 100%;
                  border: none;
                  display: block;
                }
              </style>
            </head>
            <body>
              <iframe src="${blobUrl}" title="${tabTitle}"></iframe>
            </body>
          </html>
        `);
        invoiceWindow.document.close();
      } else {
        window.open(blobUrl, "_blank");
      }
    } catch (err) {
      console.error("View error:", err);
    }
  };

  const closeModal = () => {
    setShowModal(false);
    setRating(0);
    setHoverRating(0);
    setComment("");
  };

  const submitReview = async () => {
    if (rating === 0) return alert("Please select stars");
    setSubmitting(true);
    try {
      await api.post("/reviews", {
        serviceId: selectedService,
        rating,
        comment
      });
      alert("Thank you for your review!");

      setRatedServices((prev) => new Set(prev).add(String(selectedService)));
      closeModal();
    } catch {
      alert("Failed to submit review. You may have already rated this.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030308] flex items-center justify-center">
        <GlobalLoader text="Loading your orders..." />
      </div>
    );
  }

  const activeRating = hoverRating || rating;

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
      {/* Subtle Ambient Background Orbs & Grid */}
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
        {/* Luxury Header */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(34,211,238,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.75)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Client Ledger
                </div>
                <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-fuchsia-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                    <Package size={22} className="text-cyan-300" />
                  </span>
                  ORDER{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-400">
                    HISTORY.
                  </span>
                </h1>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium">
                  Track live fulfillment milestones, inspect invoices, and rate completed services.
                </p>
              </div>

              <div className="bg-white/[0.04] backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10 flex items-center gap-2.5 shrink-0 w-fit">
                <FileText size={15} className="text-cyan-400" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-white/80">
                  {orders.length} {orders.length === 1 ? "Order" : "Orders"}
                </span>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Orders List or Empty State */}
        {orders.length === 0 ? (
          <motion.div variants={fadeUp} className="pt-6">
            <EmptyState
              title="No orders found"
              description="Head over to the Marketplace to get started."
            />
          </motion.div>
        ) : (
          <div className="space-y-5 pt-2">
            {orders.map((order) => {
              const currentStep = getStepIndex(order.status);
              const isRejected = order.status === "Rejected";
              const progressWidth = Math.max(
                0,
                (currentStep / (STEPS.length - 1)) * 100
              );

              const sId =
                typeof order.service === "object"
                  ? order.service?._id
                  : order.service;
              const hasUserRatedThis = ratedServices.has(String(sId));

              return (
                <motion.div key={order._id} variants={fadeUp}>
                  <SpotlightCard
                    glowColor={
                      isRejected
                        ? "rgba(244,63,94,0.14)"
                        : "rgba(34,211,238,0.14)"
                    }
                    className="bg-[#080B14]/85 backdrop-blur-2xl rounded-[1.75rem] border border-white/[0.08] hover:border-white/20 p-6 sm:p-8 shadow-xl"
                  >
                    {/* Top Row */}
                    <div className="flex justify-between items-start flex-wrap gap-4 mb-6">
                      <div>
                        <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                          {order.service?.name || "Service Request"}
                        </h2>
                        <div className="inline-flex items-center gap-2 text-[11px] font-mono font-bold text-cyan-300/80 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-0.5 rounded-md mt-2">
                          ID: #{order._id.slice(-6).toUpperCase()}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 flex-wrap">
                        {order.status === "Completed" &&
                          (hasUserRatedThis ? (
                            <div className="flex items-center gap-1.5 bg-emerald-500/10 text-emerald-300 px-3.5 py-2 rounded-xl text-xs font-mono font-bold border border-emerald-500/25">
                              <CheckCircle size={14} /> Already Rated
                            </div>
                          ) : (
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              onClick={() => {
                                setSelectedService(sId);
                                setShowModal(true);
                              }}
                              className="flex items-center gap-2 bg-amber-400/15 text-amber-300 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider border border-amber-400/30 hover:bg-amber-400 hover:text-black transition-all shadow-[0_0_20px_rgba(251,191,36,0.15)]"
                            >
                              <Star size={14} fill="currentColor" /> Rate Experience
                            </motion.button>
                          ))}

                        <StatusBadge status={order.status} />
                      </div>
                    </div>

                    {/* Manager Rejection Note */}
                    {isRejected && order.managerNotes && (
                      <div className="mb-5 p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl flex items-start gap-3">
                        <XCircle
                          className="text-rose-400 mt-0.5 shrink-0"
                          size={18}
                        />
                        <div>
                          <p className="text-[10px] font-mono font-bold text-rose-300 uppercase tracking-widest">
                            Manager's Note
                          </p>
                          <p className="text-sm font-medium text-rose-100/85 mt-1">
                            {order.managerNotes}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Animated Progress Bar */}
                    {!isRejected && (
                      <div className="mt-7 mb-4">
                        <div className="relative w-full bg-white/[0.06] h-2.5 rounded-full overflow-hidden border border-white/[0.05]">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressWidth}%` }}
                            transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                            className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-fuchsia-400 rounded-full shadow-[0_0_16px_rgba(34,211,238,0.5)]"
                          />
                        </div>
                        <div className="flex justify-between mt-3">
                          {STEPS.map((step, index) => (
                            <span
                              key={step}
                              className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                                index <= currentStep
                                  ? "text-cyan-300"
                                  : "text-white/25"
                              }`}
                            >
                              {formatLabel(step)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Footer Actions */}
                    <div className="mt-7 pt-5 border-t border-white/[0.07] flex flex-col sm:flex-row justify-between items-center gap-4">
                      {isRejected ? (
                        <div className="w-full bg-amber-500/10 border border-amber-500/25 p-4 rounded-2xl flex items-start gap-3">
                          <div className="bg-amber-500/20 p-2 rounded-xl shrink-0">
                            <AlertCircle size={16} className="text-amber-300" />
                          </div>
                          <div>
                            <p className="text-xs font-black uppercase tracking-wider text-amber-300">
                              Order Cancelled & Refund Notice
                            </p>
                            <p className="text-xs font-medium text-amber-100/75 mt-1 leading-relaxed">
                              Since this service request was rejected, if you have already completed the payment, a full refund will be automatically initiated to your original source account within 24-48 hours.
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex gap-3 w-full sm:w-auto">
                          <motion.button
                            whileTap={{ scale: 0.96 }}
                            onClick={() => handleView(order)}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white/[0.04] hover:bg-white/[0.1] border border-white/15 hover:border-cyan-400/50 text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
                          >
                            <Eye size={15} className="text-cyan-400" /> View Invoice
                          </motion.button>

                          <motion.button
                            whileTap={{ scale: 0.96 }}
                            onClick={() => handleDownload(order)}
                            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-white text-black hover:bg-cyan-300 px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                          >
                            <Download size={15} /> Download
                          </motion.button>
                        </div>
                      )}

                      <span className="flex items-center gap-2 text-white/45 text-xs font-mono font-bold bg-white/[0.03] px-3.5 py-2 rounded-xl border border-white/[0.07] shrink-0">
                        <CalendarDays size={14} className="text-cyan-400" />
                        {new Date(order.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Luxury Animated Rating Modal with Reactive Character */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
              onClick={closeModal}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 24 }}
              transition={{ type: "spring", stiffness: 220, damping: 22 }}
              className="bg-[#080B14] border border-white/15 rounded-[2rem] w-full max-w-md p-8 shadow-[0_0_100px_rgba(34,211,238,0.18)] relative z-10 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-amber-300 to-fuchsia-500" />

              <button
                onClick={closeModal}
                className="absolute top-5 right-5 text-white/40 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-2 transition-colors"
              >
                <X size={20} />
              </button>

              <p className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-amber-400 mb-1 text-center">
                Service Feedback
              </p>
              <h2 className="text-2xl font-black text-white tracking-tight mb-5 text-center">
                Rate Experience
              </h2>

              {/* Reactive Animated Character */}
              <MoodCharacter activeRating={activeRating} />

              {/* Interactive Luxury Stars */}
              <div
                className="flex gap-3 mb-7 justify-center"
                onMouseLeave={() => setHoverRating(0)}
              >
                {[1, 2, 3, 4, 5].map((s) => {
                  const isActive = s <= activeRating;
                  return (
                    <motion.button
                      key={s}
                      type="button"
                      whileHover={{ scale: 1.25, rotate: s === 5 ? 12 : 0 }}
                      whileTap={{ scale: 0.9 }}
                      onMouseEnter={() => setHoverRating(s)}
                      onClick={() => setRating(s)}
                      className="focus:outline-none"
                    >
                      <Star
                        size={38}
                        fill={isActive ? "#fbbf24" : "none"}
                        className={`transition-all duration-200 ${
                          isActive
                            ? "text-amber-400 drop-shadow-[0_0_16px_rgba(251,191,36,0.75)]"
                            : "text-white/15 hover:text-white/40"
                        }`}
                      />
                    </motion.button>
                  );
                })}
              </div>

              <textarea
                className="w-full bg-black/60 border border-white/10 rounded-2xl p-4 text-sm font-medium text-white placeholder-white/25 outline-none focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 h-28 mb-6 transition-all resize-none"
                placeholder="Tell us what you loved or what we can elevate..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />

              <motion.button
                whileTap={{ scale: 0.97 }}
                disabled={submitting}
                onClick={submitReview}
                className="w-full bg-gradient-to-r from-cyan-400 via-amber-300 to-fuchsia-400 text-black py-4 rounded-xl font-black text-xs tracking-widest uppercase flex items-center justify-center gap-2 hover:shadow-[0_0_35px_rgba(251,191,36,0.4)] transition-all disabled:opacity-50"
              >
                {submitting ? (
                  "Posting..."
                ) : (
                  <>
                    <Send size={16} /> Post Review
                  </>
                )}
              </motion.button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

function StatusBadge({ status }) {
  const map = {
    Pending: "bg-amber-500/10 text-amber-300 border-amber-500/25",
    Approved: "bg-cyan-500/10 text-cyan-300 border-cyan-500/25",
    Processing: "bg-indigo-500/10 text-indigo-300 border-indigo-500/25",
    Shipped: "bg-fuchsia-500/10 text-fuchsia-300 border-fuchsia-500/25",
    Completed: "bg-emerald-500/10 text-emerald-300 border-emerald-500/25",
    Rejected: "bg-rose-500/10 text-rose-300 border-rose-500/25"
  };

  return (
    <span
      className={`px-3.5 py-1.5 rounded-xl text-[11px] font-mono font-bold uppercase tracking-wider border ${
        map[status] || "bg-white/5 text-white/60 border-white/10"
      }`}
    >
      {formatLabel(status)}
    </span>
  );
}

function formatLabel(label) {
  if (label === "Pending") return "Placed";
  if (label === "Completed") return "Delivered";
  return label;
}