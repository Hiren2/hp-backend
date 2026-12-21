import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Swal from "sweetalert2";
import api from "../api/api";
import GlobalLoader from "../components/GlobalLoader";
import EmptyState from "../components/EmptyState";
import { generateInvoice } from "../utils/generateInvoice";
import { getUser } from "../utils/auth";
import { useDomain } from "../context/DomainContext";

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
  FileText,
  Receipt,
  ChevronRight,
  ShieldCheck
} from "lucide-react";

const STEPS = ["Pending", "Approved", "Processing", "Shipped", "Completed"];

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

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
            {activeRating === 1 && (
              <>
                <path d="M20 26L33 32" stroke={mood.stroke} strokeWidth="3.5" strokeLinecap="round" />
                <path d="M60 26L47 32" stroke={mood.stroke} strokeWidth="3.5" strokeLinecap="round" />
                <circle cx="28" cy="37" r="3.5" fill={mood.stroke} />
                <circle cx="52" cy="37" r="3.5" fill={mood.stroke} />
                <path d="M27 56C32 48 48 48 53 56" stroke={mood.stroke} strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}

            {activeRating === 2 && (
              <>
                <path d="M22 30L32 27" stroke={mood.stroke} strokeWidth="3" strokeLinecap="round" />
                <path d="M58 30L48 27" stroke={mood.stroke} strokeWidth="3" strokeLinecap="round" />
                <circle cx="28" cy="37" r="3.5" fill={mood.stroke} />
                <circle cx="52" cy="37" r="3.5" fill={mood.stroke} />
                <path d="M29 55C34 50 46 50 51 55" stroke={mood.stroke} strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}

            {(activeRating === 0 || activeRating === 3) && (
              <>
                <circle cx="28" cy="35" r="4" fill={mood.stroke} />
                <circle cx="52" cy="35" r="4" fill={mood.stroke} />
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
                <path d="M23 36C25 31 31 31 33 36" stroke={mood.stroke} strokeWidth="3.5" strokeLinecap="round" />
                <path d="M47 36C49 31 55 31 57 36" stroke={mood.stroke} strokeWidth="3.5" strokeLinecap="round" />
                <path d="M26 49C31 58 49 58 54 49" stroke={mood.stroke} strokeWidth="3.5" strokeLinecap="round" />
              </>
            )}

            {activeRating === 5 && (
              <>
                <path d="M28 28L30 33L35 35L30 37L28 42L26 37L21 35L26 33L28 28Z" fill={mood.stroke} />
                <path d="M52 28L54 33L59 35L54 37L52 42L50 37L45 35L50 33L52 28Z" fill={mood.stroke} />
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
  const [filterTab, setFilterTab] = useState("all");
  const [selectedOrderId, setSelectedOrderId] = useState(null);

  const currentUser = getUser();
  const currentUserId = currentUser?._id || currentUser?.id;
  const { domain } = useDomain();
  const labels = domain.labels;

  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [ratedServices, setRatedServices] = useState(new Set());

  useEffect(() => {
    let active = true;

    const loadOrders = async () => {
      try {
        const res = await api.get("/orders/my");
        const fetchedOrders = res.data || [];
        if (!active) return;

        setOrders(fetchedOrders);
        if (fetchedOrders.length > 0) {
          setSelectedOrderId(fetchedOrders[0]._id);
        }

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
              (r) => String(r.user?._id || r.user) === String(currentUserId)
            );
            if (hasRated) {
              ratedSet.add(String(sId));
            }
          } catch {
            console.warn(`Could not check reviews for service ${sId}`);
          }
        }

        if (active) {
          setRatedServices(ratedSet);
        }
      } catch {
        if (active) setOrders([]);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadOrders();
    return () => {
      active = false;
    };
  }, [currentUserId]);

  const filteredOrders = orders.filter((o) => {
    if (filterTab === "all") return true;
    if (filterTab === "active")
      return ["Pending", "Approved", "Processing", "Shipped"].includes(o.status);
    if (filterTab === "completed") return o.status === "Completed";
    if (filterTab === "rejected") return o.status === "Rejected";
    return true;
  });

  const activeOrder =
    filteredOrders.find((o) => o._id === selectedOrderId) ||
    filteredOrders[0] ||
    null;

  const getStepIndex = (status) => STEPS.indexOf(status);

  const getDisplayName = () => {
    const raw = currentUser?.name?.trim();
    if (!raw) return labels.roles.user;
    return raw.split(" ")[0];
  };

  const handleDownload = async (order) => {
    try {
      const doc = await generateInvoice(order);
      const shortId = order._id.slice(-6).toUpperCase();
      const safeName = currentUser?.name
        ? currentUser.name.trim().replace(/\s+/g, "_")
        : labels.roles.user;

      if (typeof doc.setProperties === "function") {
        doc.setProperties({
          title: `${getDisplayName()}'s ${labels.orders} Invoice #${shortId}`
        });
      }

      doc.save(`${safeName}_Invoice_${shortId}.pdf`);
    } catch (err) {
      console.error("Download error:", err);
    }
  };

  const handleView = async (order) => {
    try {
      const doc = await generateInvoice(order);
      const shortId = order._id.slice(-6).toUpperCase();
      const firstName = getDisplayName();
      const tabTitle = `${firstName}'s ${labels.orders} Invoice #${shortId} | H&P Solutions`;
      const safeTitle = escapeHtml(tabTitle);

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
              <title>${safeTitle}</title>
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
              <iframe src="${blobUrl}" title="${safeTitle}"></iframe>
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
    if (rating === 0) {
      Swal.fire({
        toast: true,
        position: "top-end",
        icon: "warning",
        title: "Select a star rating first",
        showConfirmButton: false,
        timer: 2600,
        timerProgressBar: true,
        background: "#080B14",
        color: "#f8fafc",
        customClass: {
          popup: "border border-amber-400/35 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.85)]"
        }
      });
      return;
    }

    setSubmitting(true);
    try {
      await api.post("/reviews", {
        serviceId: selectedService,
        rating,
        comment
      });

      setRatedServices((prev) => new Set(prev).add(String(selectedService)));
      closeModal();

      Swal.fire({
        icon: "success",
        title: "Review Published",
        text: "Thank you for sharing your experience with H&P Solutions.",
        confirmButtonText: "Done",
        confirmButtonColor: "#22d3ee",
        background: "#080B14",
        color: "#f8fafc",
        customClass: {
          popup: "border border-cyan-400/30 rounded-3xl shadow-[0_25px_90px_rgba(0,0,0,0.9)]",
          confirmButton: "text-black font-black uppercase tracking-widest text-xs px-6 py-3 rounded-xl"
        }
      });
    } catch {
      Swal.fire({
        icon: "error",
        title: "Unable to Submit",
        text: "You may have already rated this service.",
        confirmButtonText: "Okay",
        confirmButtonColor: "#e11d48",
        background: "#080B14",
        color: "#f8fafc",
        customClass: {
          popup: "border border-rose-500/30 rounded-3xl shadow-[0_25px_90px_rgba(0,0,0,0.9)]",
          confirmButton: "font-black uppercase tracking-widest text-xs px-6 py-3 rounded-xl"
        }
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030308] flex items-center justify-center">
        <GlobalLoader text={`Loading your ${labels.orders.toLowerCase()}...`} />
      </div>
    );
  }

  const activeRating = hoverRating || rating;
  const filterTabs = [
    { id: "all", label: "All" },
    { id: "active", label: "Active" },
    { id: "completed", label: "Delivered" },
    { id: "rejected", label: "Rejected" }
  ];

  const activeStepIndex = activeOrder ? getStepIndex(activeOrder.status) : 0;
  const activeIsRejected = activeOrder?.status === "Rejected";
  const activeProgressWidth = Math.max(
    0,
    (activeStepIndex / (STEPS.length - 1)) * 100
  );
  const activeServiceId = activeOrder
    ? typeof activeOrder.service === "object"
      ? activeOrder.service?._id
      : activeOrder.service
    : null;
  const activeHasRated = activeServiceId
    ? ratedServices.has(String(activeServiceId))
    : false;

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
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
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(34,211,238,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.75)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> {labels.roles.user} Ledger
                </div>
                <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white uppercase">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-fuchsia-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                    <Package size={22} className="text-cyan-300" />
                  </span>
                  {labels.orders}{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-400">
                    HISTORY.
                  </span>
                </h1>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium">
                  Select any record to inspect live fulfillment milestones and instant PDF invoices.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center p-1.5 rounded-full bg-black/60 border border-white/[0.08] backdrop-blur-xl">
                  {filterTabs.map((tab) => {
                    const isActive = filterTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setFilterTab(tab.id)}
                        className={`relative px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                          isActive
                            ? "text-black"
                            : "text-white/55 hover:text-white"
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="myOrdersFilterPill"
                            transition={{
                              type: "spring",
                              stiffness: 350,
                              damping: 30
                            }}
                            className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300 shadow-[0_0_20px_rgba(34,211,238,0.35)]"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="bg-white/[0.04] backdrop-blur-md px-4 py-2.5 rounded-full border border-white/10 flex items-center gap-2 shrink-0">
                  <FileText size={14} className="text-cyan-400" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-white/80">
                    {filteredOrders.length}
                  </span>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {orders.length === 0 ? (
          <motion.div variants={fadeUp} className="pt-6">
            <EmptyState
              title={`No ${labels.orders.toLowerCase()} found`}
              description={`Head over to ${labels.servicesLong} to get started.`}
            />
          </motion.div>
        ) : filteredOrders.length === 0 ? (
          <motion.div
            variants={fadeUp}
            className="bg-[#080B14]/80 border border-white/[0.08] rounded-[2rem] p-12 text-center text-white/45"
          >
            <Package size={36} className="mx-auto mb-3 opacity-50" />
            <p className="font-bold text-white/70">
              No {labels.orders.toLowerCase()} in this filter
            </p>
            <button
              onClick={() => setFilterTab("all")}
              className="mt-4 px-5 py-2 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-300 text-xs font-mono font-bold hover:bg-cyan-500/25 transition-colors"
            >
              Show All {labels.orders}
            </button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              {filteredOrders.map((order) => {
                const isSelected = activeOrder?._id === order._id;
                const isRejected = order.status === "Rejected";

                return (
                  <motion.div
                    key={order._id}
                    variants={fadeUp}
                    onClick={() => setSelectedOrderId(order._id)}
                    className={`relative cursor-pointer rounded-2xl p-5 border transition-all duration-300 overflow-hidden group ${
                      isSelected
                        ? "bg-gradient-to-r from-cyan-500/[0.12] via-[#0B101D] to-fuchsia-500/[0.08] border-cyan-400/45 shadow-[0_12px_40px_rgba(34,211,238,0.12)]"
                        : "bg-[#080B14]/80 border-white/[0.07] hover:border-white/20 hover:bg-white/[0.03]"
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="activeOrderBar"
                        className="absolute left-0 top-3 bottom-3 w-[3px] rounded-r-full bg-gradient-to-b from-cyan-300 via-white to-fuchsia-400 shadow-[0_0_12px_#22d3ee]"
                      />
                    )}

                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div
                          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border transition-colors ${
                            isSelected
                              ? "bg-cyan-400/15 border-cyan-400/40 text-cyan-300"
                              : isRejected
                              ? "bg-rose-500/10 border-rose-500/25 text-rose-400"
                              : "bg-white/[0.04] border-white/[0.08] text-white/50 group-hover:text-cyan-300"
                          }`}
                        >
                          <Package size={19} />
                        </div>

                        <div className="min-w-0">
                          <h3 className="text-base font-black text-white truncate tracking-tight group-hover:text-cyan-200 transition-colors">
                            {order.service?.name || `${labels.services} Request`}
                          </h3>
                          <div className="flex items-center gap-2.5 mt-1 text-[11px] font-mono text-white/45">
                            <span className="text-cyan-300/80 font-bold">
                              #{order._id.slice(-6).toUpperCase()}
                            </span>
                            <span>•</span>
                            <span className="flex items-center gap-1">
                              <CalendarDays size={11} />
                              {new Date(order.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        <StatusBadge status={order.status} />
                        <ChevronRight
                          size={16}
                          className={`transition-transform ${
                            isSelected
                              ? "text-cyan-300 translate-x-0.5"
                              : "text-white/25 group-hover:translate-x-1"
                          }`}
                        />
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            <div className="lg:col-span-5 lg:sticky lg:top-24">
              <AnimatePresence mode="wait">
                {activeOrder && (
                  <motion.div
                    key={activeOrder._id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.22 }}
                  >
                    <SpotlightCard
                      glowColor={
                        activeIsRejected
                          ? "rgba(244,63,94,0.16)"
                          : "rgba(34,211,238,0.16)"
                      }
                      className="bg-[#080B14]/95 backdrop-blur-3xl rounded-[2rem] border border-white/[0.12] shadow-[0_25px_80px_rgba(0,0,0,0.85)] overflow-hidden"
                    >
                      <div className="h-[2px] w-full bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />

                      <div className="p-6 sm:p-7 space-y-6">
                        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-5">
                          <div>
                            <div className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-cyan-300 mb-1.5">
                              <Receipt size={12} /> Live Receipt Preview
                            </div>
                            <h2 className="text-xl font-black text-white tracking-tight leading-snug">
                              {activeOrder.service?.name || `${labels.services} Request`}
                            </h2>
                            <p className="text-xs font-mono text-white/45 mt-1">
                              REF: #{activeOrder._id.slice(-6).toUpperCase()}
                            </p>
                          </div>
                          <StatusBadge status={activeOrder.status} />
                        </div>

                        <div className="grid grid-cols-2 gap-3 bg-black/45 p-4 rounded-2xl border border-white/[0.06]">
                          <div>
                            <p className="text-[10px] font-mono uppercase tracking-widest text-white/35">
                              Booking Date
                            </p>
                            <p className="text-xs font-mono font-bold text-white mt-1">
                              {new Date(activeOrder.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <p className="text-[10px] font-mono uppercase tracking-widest text-white/35">
                              {labels.roles.user}
                            </p>
                            <p className="text-xs font-bold text-white mt-1 truncate">
                              {currentUser?.name || labels.roles.user}
                            </p>
                          </div>
                          {(activeOrder.totalAmount !== undefined ||
                            activeOrder.service?.price !== undefined) && (
                            <div className="col-span-2 pt-2.5 mt-1 border-t border-white/[0.06] flex items-center justify-between">
                              <span className="text-[10px] font-mono uppercase tracking-widest text-white/40">
                                Billed Amount
                              </span>
                              <span className="text-lg font-mono font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-emerald-300">
                                ₹
                                {Number(
                                  activeOrder.totalAmount ??
                                    activeOrder.service?.price ??
                                    0
                                ).toLocaleString("en-IN")}
                              </span>
                            </div>
                          )}
                        </div>

                        {activeIsRejected ? (
                          <div className="space-y-3">
                            {activeOrder.managerNotes && (
                              <div className="p-4 bg-rose-500/10 border border-rose-500/25 rounded-2xl flex items-start gap-3">
                                <XCircle
                                  className="text-rose-400 mt-0.5 shrink-0"
                                  size={17}
                                />
                                <div>
                                  <p className="text-[10px] font-mono font-bold text-rose-300 uppercase tracking-widest">
                                    {labels.roles.manager}'s Note
                                  </p>
                                  <p className="text-xs font-medium text-rose-100/85 mt-1 leading-relaxed">
                                    {activeOrder.managerNotes}
                                  </p>
                                </div>
                              </div>
                            )}

                            <div className="bg-amber-500/10 border border-amber-500/25 p-4 rounded-2xl flex items-start gap-3">
                              <AlertCircle
                                size={17}
                                className="text-amber-300 mt-0.5 shrink-0"
                              />
                              <div>
                                <p className="text-[11px] font-black uppercase tracking-wider text-amber-300">
                                  Refund Notice
                                </p>
                                <p className="text-xs font-medium text-amber-100/75 mt-1 leading-relaxed">
                                  If payment was completed, a full refund is automatically initiated to your original source within 24-48 hours.
                                </p>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div>
                            <div className="flex items-center justify-between text-[10px] font-mono uppercase tracking-widest text-white/45 mb-2.5">
                              <span>Fulfillment Progress</span>
                              <span className="text-cyan-300 font-bold">
                                {Math.round(activeProgressWidth)}%
                              </span>
                            </div>
                            <div className="relative w-full bg-white/[0.06] h-2.5 rounded-full overflow-hidden border border-white/[0.05]">
                              <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${activeProgressWidth}%` }}
                                transition={{
                                  duration: 0.9,
                                  ease: [0.16, 1, 0.3, 1]
                                }}
                                className="absolute top-0 left-0 h-full bg-gradient-to-r from-cyan-400 via-blue-400 to-fuchsia-400 rounded-full shadow-[0_0_16px_rgba(34,211,238,0.5)]"
                              />
                            </div>
                            <div className="grid grid-cols-5 gap-1 mt-3 text-center">
                              {STEPS.map((step, idx) => (
                                <span
                                  key={step}
                                  className={`text-[9px] font-mono font-bold uppercase tracking-tight truncate ${
                                    idx <= activeStepIndex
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

                        {!activeIsRejected && (
                          <div className="space-y-2.5 pt-2">
                            <div className="grid grid-cols-2 gap-3">
                              <motion.button
                                whileTap={{ scale: 0.96 }}
                                onClick={() => handleView(activeOrder)}
                                className="flex items-center justify-center gap-2 bg-white/[0.05] hover:bg-white/[0.1] border border-white/15 hover:border-cyan-400/50 text-white py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all"
                              >
                                <Eye size={15} className="text-cyan-400" /> View PDF
                              </motion.button>

                              <motion.button
                                whileTap={{ scale: 0.96 }}
                                onClick={() => handleDownload(activeOrder)}
                                className="flex items-center justify-center gap-2 bg-white text-black hover:bg-cyan-300 py-3 rounded-xl text-xs font-black uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                              >
                                <Download size={15} /> Download
                              </motion.button>
                            </div>

                            {activeOrder.status === "Completed" &&
                              (activeHasRated ? (
                                <div className="w-full flex items-center justify-center gap-2 bg-emerald-500/10 text-emerald-300 py-3 rounded-xl text-xs font-mono font-bold border border-emerald-500/25">
                                  <CheckCircle size={15} /> Experience Rated
                                </div>
                              ) : (
                                <motion.button
                                  whileTap={{ scale: 0.97 }}
                                  onClick={() => {
                                    setSelectedService(activeServiceId);
                                    setShowModal(true);
                                  }}
                                  className="w-full flex items-center justify-center gap-2 bg-amber-400/15 text-amber-300 py-3 rounded-xl text-xs font-black uppercase tracking-wider border border-amber-400/35 hover:bg-amber-400 hover:text-black transition-all shadow-[0_0_20px_rgba(251,191,36,0.15)]"
                                >
                                  <Star size={15} fill="currentColor" /> Rate Experience
                                </motion.button>
                              ))}
                          </div>
                        )}

                        <div className="pt-3 border-t border-white/[0.06] flex items-center justify-center gap-2 text-[10px] font-mono text-white/35">
                          <ShieldCheck size={13} className="text-emerald-400" />
                          Verified H&P {domain.shortLabel} Invoice
                        </div>
                      </div>
                    </SpotlightCard>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
      </motion.div>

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
                {labels.feedback}
              </p>
              <h2 className="text-2xl font-black text-white tracking-tight mb-5 text-center">
                Rate Experience
              </h2>

              <MoodCharacter activeRating={activeRating} />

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
      className={`px-3 py-1 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider border ${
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