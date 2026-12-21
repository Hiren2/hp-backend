import React, { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Swal from "sweetalert2";
import api from "../api/api";
import { getToken } from "../utils/auth";
import { useDomain } from "../context/DomainContext";
import Toast from "../components/Toast";
import useToast from "../components/useToast";
import {
  Package,
  Inbox,
  CheckCircle,
  XCircle,
  Clock,
  X,
  Send,
  Truck,
  Settings,
  CheckSquare,
  Sparkles,
  Search,
  Activity,
  Zap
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

function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(217,70,239,0.14)"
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

export default function ManagerOrders() {
  const [orders, setOrders] = useState([]);
  const [filterTab, setFilterTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [streamLive, setStreamLive] = useState(false);
  const { toast, showToast } = useToast();
  const { domain } = useDomain();
  const labels = domain.labels;

  const [rejectModal, setRejectModal] = useState({ show: false, orderId: null });
  const [rejectReason, setRejectReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showToastRef = useRef(showToast);
  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  const getPendingDays = (createdAt) => {
    const created = new Date(createdAt);
    const now = new Date();
    return Math.floor((now - created) / (1000 * 60 * 60 * 24));
  };

  const fetchOrders = useCallback(async () => {
    try {
      const res = await api.get("/manager/orders");
      const sorted = [...res.data].sort((a, b) => {
        const activeStates = ["Pending", "Approved", "Processing", "Shipped"];
        const aActive = activeStates.includes(a.status);
        const bActive = activeStates.includes(b.status);

        if (aActive && !bActive) return -1;
        if (!aActive && bActive) return 1;
        if (aActive && bActive) {
          return getPendingDays(b.createdAt) - getPendingDays(a.createdAt);
        }
        return 0;
      });
      setOrders(sorted);
    } catch {
      showToastRef.current("Failed to load orders", "error");
    }
  }, []);

  useEffect(() => {
    fetchOrders();

    const token = getToken();
    if (!token) return;

    let isMounted = true;
    let reconnectTimer = null;
    let controller = null;

    const connectStream = async () => {
      if (!isMounted) return;
      controller = new AbortController();

      try {
        const streamUrl = `${api.defaults.baseURL}/manager/orders/stream`;
        const response = await fetch(streamUrl, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "text/event-stream"
          },
          signal: controller.signal
        });

        if (!response.ok || !response.body) {
          throw new Error("Stream unavailable");
        }

        if (isMounted) setStreamLive(true);

        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";

        while (isMounted) {
          const { value, done } = await reader.read();
          if (done) break;

          buffer += decoder.decode(value, { stream: true });
          const chunks = buffer.split("\n\n");
          buffer = chunks.pop() || "";

          for (const chunk of chunks) {
            if (!chunk.trim() || chunk.startsWith(":")) continue;

            let eventType = "message";
            let dataStr = "";

            for (const line of chunk.split("\n")) {
              if (line.startsWith("event:")) {
                eventType = line.slice(6).trim();
              } else if (line.startsWith("data:")) {
                dataStr += line.slice(5).trim();
              }
            }

            if (eventType === "order_created") {
              let parsed = {};
              try {
                parsed = JSON.parse(dataStr);
              } catch {
                parsed = {};
              }
              const detail = parsed.serviceName
                ? `${parsed.customerName || "Client"} booked ${parsed.serviceName}`
                : "New live order received!";
              showToastRef.current(`⚡ Live Handoff: ${detail}`, "success");
              fetchOrders();
            } else if (eventType === "order_updated") {
              let parsed = {};
              try {
                parsed = JSON.parse(dataStr);
              } catch {
                parsed = {};
              }
              if (parsed.autoDelivered) {
                showToastRef.current(
                  "📦 Order automatically marked as Delivered",
                  "success"
                );
              }
              fetchOrders();
            }
          }
        }
      } catch (err) {
        if (err?.name === "AbortError") return;
      } finally {
        if (isMounted) {
          setStreamLive(false);
          reconnectTimer = setTimeout(connectStream, 5000);
        }
      }
    };

    connectStream();

    return () => {
      isMounted = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      if (controller) controller.abort();
    };
  }, [fetchOrders]);

  const updateStatus = async (id, status, notes = "") => {
    if (status === "Approved") {
      const result = await Swal.fire({
        title: "Approve Request?",
        text: "This will advance the order into the active fulfillment pipeline.",
        icon: "question",
        showCancelButton: true,
        confirmButtonColor: "#22d3ee",
        cancelButtonColor: "#1e293b",
        confirmButtonText: "Yes, Approve",
        cancelButtonText: "Cancel",
        background: "#080B14",
        color: "#f8fafc",
        customClass: {
          popup: "border border-cyan-400/30 rounded-3xl shadow-[0_25px_90px_rgba(0,0,0,0.9)]",
          confirmButton: "text-black font-black uppercase tracking-widest text-xs px-5 py-2.5 rounded-xl",
          cancelButton: "font-bold uppercase tracking-widest text-xs px-5 py-2.5 rounded-xl"
        }
      });
      if (!result.isConfirmed) return;
    }

    try {
      if (status === "Rejected") setIsSubmitting(true);
      await api.put(`/manager/orders/${id}`, { status, managerNotes: notes });
      showToast(`Order marked as ${status}`, "success");

      if (status === "Rejected") {
        setRejectModal({ show: false, orderId: null });
        setRejectReason("");
      }
      fetchOrders();
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || "Failed to update order", "error");
    } finally {
      if (status === "Rejected") setIsSubmitting(false);
    }
  };

  const badgeStyle = (status) => {
    if (status === "Approved")
      return "bg-cyan-500/15 text-cyan-300 border border-cyan-500/30";
    if (status === "Processing")
      return "bg-indigo-500/15 text-indigo-300 border border-indigo-500/30";
    if (status === "Shipped")
      return "bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30";
    if (status === "Completed")
      return "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30";
    if (status === "Rejected")
      return "bg-rose-500/15 text-rose-300 border border-rose-500/30";
    return "bg-amber-500/15 text-amber-300 border border-amber-500/30";
  };

  const statusIcon = (status) => {
    if (status === "Pending") return <Clock size={13} />;
    if (status === "Approved") return <CheckCircle size={13} />;
    if (status === "Processing") return <Settings size={13} />;
    if (status === "Shipped") return <Truck size={13} />;
    if (status === "Completed") return <CheckSquare size={13} />;
    if (status === "Rejected") return <XCircle size={13} />;
    return <Clock size={13} />;
  };

  const priorityBadge = (order) => {
    if (["Completed"].includes(order.status)) {
      return (
        <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-white/[0.05] text-white/40 border border-white/[0.08]">
          RESOLVED
        </span>
      );
    }
    if (order.status === "Rejected") {
      return (
        <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg bg-white/[0.05] text-white/40 border border-white/[0.08]">
          CLOSED
        </span>
      );
    }

    const days = getPendingDays(order.createdAt);
    if (days >= 5)
      return (
        <span className="text-[10px] font-mono font-black px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-[0_0_12px_rgba(244,63,94,0.25)]">
          HIGH
        </span>
      );
    if (days >= 2)
      return (
        <span className="text-[10px] font-mono font-black px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40">
          MEDIUM
        </span>
      );
    return (
      <span className="text-[10px] font-mono font-black px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
        LOW
      </span>
    );
  };

  const activeWorkflowCount = orders.filter((o) =>
    ["Pending", "Approved", "Processing", "Shipped"].includes(o.status)
  ).length;

  const filterTabs = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "progress", label: "In Progress" },
    { id: "completed", label: "Delivered" },
    { id: "rejected", label: "Rejected" }
  ];

  const filteredOrders = orders.filter((o) => {
    const matchesTab =
      filterTab === "all"
        ? true
        : filterTab === "pending"
        ? o.status === "Pending"
        : filterTab === "progress"
        ? ["Approved", "Processing", "Shipped"].includes(o.status)
        : filterTab === "completed"
        ? o.status === "Completed"
        : o.status === "Rejected";

    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      (o.user?.name || "").toLowerCase().includes(q) ||
      (o.user?.email || "").toLowerCase().includes(q) ||
      (o.service?.name || "").toLowerCase().includes(q);

    return matchesTab && matchesSearch;
  });

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-fuchsia-500/40 selection:text-fuchsia-100">
      <Toast message={toast.message} type={toast.type} />

      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-fuchsia-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-16 space-y-6"
      >
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(217,70,239,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.75)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-fuchsia-500 via-white to-cyan-400" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-fuchsia-500/10 border border-fuchsia-500/25 text-fuchsia-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 02 :: {labels.orders} Queue
                </div>
                <h2 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-fuchsia-500/20 to-cyan-400/20 border border-fuchsia-400/30 flex items-center justify-center shrink-0">
                    <Package size={22} className="text-fuchsia-300" />
                  </span>
                  PIPELINE{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 to-cyan-300">
                    MANAGEMENT.
                  </span>
                </h2>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium">
                  Approve, process, and dispatch {labels.roles.user.toLowerCase()}{" "}
                  {labels.orders.toLowerCase()} in real time.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div
                  className={`backdrop-blur-md px-4 py-2.5 rounded-xl border flex items-center gap-2.5 shrink-0 w-fit ${
                    streamLive
                      ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-300"
                      : "bg-amber-500/10 border-amber-500/30 text-amber-300"
                  }`}
                >
                  <Zap
                    size={14}
                    className={streamLive ? "text-cyan-300 animate-pulse" : "text-amber-300"}
                  />
                  <span className="text-xs font-mono font-bold tracking-wider uppercase">
                    {streamLive ? "Live SSE Stream" : "Reconnecting..."}
                  </span>
                </div>

                <div className="bg-emerald-500/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-emerald-500/25 flex items-center gap-2.5 shrink-0 w-fit">
                  <Activity size={15} className="text-emerald-400 animate-pulse" />
                  <span className="text-xs font-mono font-bold tracking-wider uppercase text-emerald-300">
                    Active Workflow: {activeWorkflowCount}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="inline-flex flex-wrap items-center p-1.5 rounded-2xl sm:rounded-full bg-black/60 border border-white/[0.08] backdrop-blur-xl w-fit">
                {filterTabs.map((tab) => {
                  const isActive = filterTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setFilterTab(tab.id)}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                        isActive
                          ? "text-black"
                          : "text-white/55 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="managerOrdersFilterPill"
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 30
                          }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-fuchsia-300 via-white to-cyan-300 shadow-[0_0_20px_rgba(217,70,239,0.35)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-72">
                <Search
                  size={15}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${labels.roles.user.toLowerCase()} or ${labels.services.toLowerCase()}...`}
                  className="w-full bg-black/50 border border-white/[0.1] pl-10 pr-4 py-2.5 rounded-xl text-xs font-medium text-white placeholder-white/30 outline-none focus:border-fuchsia-400/50 focus:ring-2 focus:ring-fuchsia-500/15 transition-all"
                />
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        <motion.div variants={fadeUp}>
          <div className="bg-[#080B14]/85 backdrop-blur-2xl rounded-[2rem] border border-white/[0.08] shadow-[0_25px_80px_rgba(0,0,0,0.75)] overflow-hidden">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-20 text-white/40 px-4">
                <Inbox size={64} className="mx-auto mb-4 opacity-25 text-fuchsia-300" />
                <h3 className="text-xl font-black text-white/80 tracking-tight">
                  {orders.length === 0 ? "All caught up!" : "No matching records"}
                </h3>
                <p className="text-sm mt-2 text-white/45">
                  {orders.length === 0
                    ? `There are no active ${labels.orders.toLowerCase()} in the pipeline.`
                    : "Try switching the filter tab or clearing your search."}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full border-collapse">
                  <thead className="bg-white/[0.03] text-left text-[11px] font-mono font-bold text-white/45 uppercase tracking-widest border-b border-white/[0.07]">
                    <tr>
                      <th className="p-5">{labels.roles.user}</th>
                      <th className="p-5">{labels.services} Details</th>
                      <th className="p-5">Current Status</th>
                      <th className="p-5">Priority</th>
                      <th className="p-5">Pipeline Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredOrders.map((o) => {
                      const days = getPendingDays(o.createdAt);
                      const status = o.status;

                      return (
                        <tr
                          key={o._id}
                          className="hover:bg-white/[0.03] transition-colors group"
                        >
                          <td className="p-5">
                            <p className="font-bold text-white text-sm sm:text-base">
                              {o.user?.name || "User"}
                            </p>
                            <p className="text-xs font-mono text-white/45 mt-0.5">
                              {o.user?.email}
                            </p>
                          </td>

                          <td className="p-5">
                            <p className="font-bold text-white/90 text-sm sm:text-base">
                              {o.service?.name}
                            </p>
                            {status === "Pending" && (
                              <p className="text-[11px] font-mono font-bold text-amber-400 flex items-center gap-1.5 mt-1">
                                <Clock size={12} /> Waiting{" "}
                                {days > 0 ? `${days} days` : "today"}
                              </p>
                            )}
                          </td>

                          <td className="p-5">
                            <span
                              className={`px-3 py-1.5 rounded-xl text-[10px] font-mono font-bold uppercase tracking-wider flex items-center gap-1.5 w-fit ${badgeStyle(
                                status
                              )}`}
                            >
                              {statusIcon(status)}
                              {status === "Completed" ? "Delivered" : status}
                            </span>
                          </td>

                          <td className="p-5">{priorityBadge(o)}</td>

                          <td className="p-5">
                            {status === "Pending" && (
                              <div className="flex gap-2">
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() => updateStatus(o._id, "Approved")}
                                  className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider text-black bg-cyan-400 hover:bg-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.25)] transition-all"
                                >
                                  Approve
                                </motion.button>
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() =>
                                    setRejectModal({ show: true, orderId: o._id })
                                  }
                                  className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider text-rose-300 bg-rose-500/15 hover:bg-rose-500 hover:text-white border border-rose-500/30 transition-all"
                                >
                                  Reject
                                </motion.button>
                              </div>
                            )}

                            {status === "Approved" && (
                              <motion.button
                                whileTap={{ scale: 0.96 }}
                                onClick={() => updateStatus(o._id, "Processing")}
                                className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider text-white bg-indigo-500/80 hover:bg-indigo-500 border border-indigo-400/40 shadow-[0_0_20px_rgba(99,102,241,0.25)] transition-all flex items-center justify-center gap-2"
                              >
                                <Settings size={14} /> Mark as Processing
                              </motion.button>
                            )}

                            {status === "Processing" && (
                              <motion.button
                                whileTap={{ scale: 0.96 }}
                                onClick={() => updateStatus(o._id, "Shipped")}
                                className="px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider text-black bg-gradient-to-r from-fuchsia-400 to-cyan-300 hover:shadow-[0_0_25px_rgba(217,70,239,0.35)] transition-all flex items-center justify-center gap-2"
                              >
                                <Truck size={14} /> Dispatch Order
                              </motion.button>
                            )}

                            {status === "Shipped" && (
                              <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/25 px-3.5 py-2 rounded-xl text-cyan-300">
                                <Truck size={15} className="animate-pulse" />
                                <span className="text-xs font-mono font-bold tracking-wide">
                                  Out for Delivery... Arriving Shortly
                                </span>
                              </div>
                            )}

                            {status === "Completed" && (
                              <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/25 px-3.5 py-2 rounded-xl text-emerald-300">
                                <CheckCircle size={15} />
                                <span className="text-xs font-mono font-bold tracking-wide">
                                  Successfully Delivered
                                </span>
                              </div>
                            )}

                            {status === "Rejected" && (
                              <span className="text-xs font-mono font-bold text-white/35 uppercase tracking-wider">
                                Pipeline Finished
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {rejectModal.show && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
              onClick={() => setRejectModal({ show: false, orderId: null })}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              transition={{ type: "spring", stiffness: 220, damping: 24 }}
              className="bg-[#080B14] border border-white/15 rounded-[2rem] w-full max-w-md p-8 shadow-[0_0_100px_rgba(244,63,94,0.2)] relative z-10 overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-rose-500 via-amber-400 to-rose-500" />

              <button
                onClick={() => setRejectModal({ show: false, orderId: null })}
                className="absolute top-5 right-5 text-white/40 hover:text-white bg-white/5 hover:bg-white/10 rounded-full p-2 transition-colors"
              >
                <X size={20} />
              </button>

              <p className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-rose-400 mb-1">
                Pipeline Override
              </p>
              <h2 className="text-2xl font-black text-white tracking-tight mb-2">
                Reject Request
              </h2>
              <p className="text-white/45 text-xs sm:text-sm mb-6 leading-relaxed">
                Provide a clear reason for rejecting this request. This note will be visible to the {labels.roles.user.toLowerCase()}.
              </p>

              <textarea
                className="w-full bg-black/60 border border-white/10 rounded-2xl p-4 text-sm font-medium text-white placeholder-white/25 outline-none focus:border-rose-400/60 focus:ring-2 focus:ring-rose-500/20 h-32 mb-6 transition-all resize-none"
                placeholder="e.g. Service not available in your area..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
              />

              <motion.button
                whileTap={{ scale: 0.97 }}
                disabled={isSubmitting || rejectReason.trim() === ""}
                onClick={() =>
                  updateStatus(rejectModal.orderId, "Rejected", rejectReason)
                }
                className="w-full bg-rose-600 hover:bg-rose-500 text-white py-4 rounded-xl font-black text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-[0_0_30px_rgba(244,63,94,0.35)] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  "Processing..."
                ) : (
                  <>
                    <Send size={15} /> Append Note & Reject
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