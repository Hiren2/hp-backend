import React, { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../api/api";
import {
  Bell,
  CheckCheck,
  ShoppingBag,
  Zap,
  Clock,
  Inbox,
  Package,
  Truck,
  CheckCircle,
  X,
  Trash2,
  Sparkles
} from "lucide-react";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const dropdownRef = useRef(null);
  const updatingRef = useRef(false);
  const inFlightRef = useRef(false);

  const fetchNotifications = useCallback(async () => {
    if (updatingRef.current || inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      const res = await api.get("/notifications");
      if (!updatingRef.current && Array.isArray(res.data)) {
        setNotifications(res.data);
      }
    } catch (err) {
      console.error("FETCH ERROR:", err);
    } finally {
      inFlightRef.current = false;
    }
  }, []);

  useEffect(() => {
    fetchNotifications();

    const interval = setInterval(() => {
      if (!document.hidden) {
        fetchNotifications();
      }
    }, 45000);

    const handleVisibilityChange = () => {
      if (!document.hidden) {
        fetchNotifications();
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [fetchNotifications]);

  useEffect(() => {
    if (open) {
      fetchNotifications();
    }
  }, [open, fetchNotifications]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllRead = async () => {
    const prevNotifications = [...notifications];
    updatingRef.current = true;
    setIsUpdating(true);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));

    try {
      const res = await api.put("/notifications/read-all");
      if (Array.isArray(res.data?.data)) {
        setNotifications(res.data.data);
      }
    } catch (err) {
      console.error("MARK READ ERROR:", err);
      setNotifications(prevNotifications);
    } finally {
      updatingRef.current = false;
      setIsUpdating(false);
    }
  };

  const deleteNotification = async (id, e) => {
    e.stopPropagation();

    const prevNotifications = [...notifications];
    setNotifications((prev) => prev.filter((n) => n._id !== id));

    try {
      await api.delete(`/notifications/${id}`);
    } catch (err) {
      console.error("DELETE ERROR:", err);
      setNotifications(prevNotifications);
    }
  };

  const clearAllNotifications = async () => {
    const prevNotifications = [...notifications];
    updatingRef.current = true;
    setIsUpdating(true);
    setNotifications([]);
    setOpen(false);

    try {
      await api.delete("/notifications/clear-all");
    } catch (err) {
      console.error("CLEAR ALL ERROR:", err);
      setNotifications(prevNotifications);
    } finally {
      updatingRef.current = false;
      setIsUpdating(false);
    }
  };

  const getIcon = (type = "") => {
    const act = (type || "").toUpperCase();
    const base = "p-2 rounded-xl border shrink-0";

    if (act.includes("ORDER_CREATED"))
      return (
        <div className={`${base} bg-emerald-500/15 border-emerald-400/30 text-emerald-300`}>
          <ShoppingBag size={15} />
        </div>
      );
    if (act.includes("APPROVED"))
      return (
        <div className={`${base} bg-cyan-500/15 border-cyan-400/30 text-cyan-300`}>
          <CheckCircle size={15} />
        </div>
      );
    if (act.includes("SHIPPED"))
      return (
        <div className={`${base} bg-fuchsia-500/15 border-fuchsia-400/30 text-fuchsia-300`}>
          <Truck size={15} />
        </div>
      );
    if (act.includes("DELIVERED"))
      return (
        <div className={`${base} bg-emerald-500/15 border-emerald-400/30 text-emerald-300`}>
          <Package size={15} />
        </div>
      );
    if (act.includes("NEW_ORDER"))
      return (
        <div className={`${base} bg-amber-500/15 border-amber-400/30 text-amber-300`}>
          <Inbox size={15} />
        </div>
      );
    if (act.includes("REJECTED") || act.includes("SUSPENDED"))
      return (
        <div className={`${base} bg-rose-500/15 border-rose-400/30 text-rose-300`}>
          <X size={15} />
        </div>
      );

    return (
      <div className={`${base} bg-white/[0.06] border-white/15 text-cyan-300`}>
        <Zap size={15} />
      </div>
    );
  };

  const timeAgo = (date) => {
    const seconds = Math.floor((new Date() - new Date(date)) / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (seconds < 60) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return new Date(date).toLocaleDateString();
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <motion.button
        whileTap={{ scale: 0.92 }}
        onClick={() => setOpen(!open)}
        aria-label="Notifications"
        className={`relative p-2.5 rounded-xl border transition-all duration-300 group ${
          open
            ? "bg-cyan-500/15 border-cyan-400/40 text-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.25)]"
            : "bg-white/[0.03] border-white/[0.08] text-white/70 hover:text-white hover:bg-white/[0.08] hover:border-white/20"
        }`}
      >
        <Bell
          size={19}
          className={`transition-transform duration-300 group-hover:scale-110 ${
            unreadCount > 0 ? "text-cyan-300" : ""
          }`}
        />

        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75 left-0 top-0" />
            <span className="relative inline-flex rounded-full h-4 min-w-[16px] px-1 bg-gradient-to-r from-rose-500 to-fuchsia-500 text-[9px] text-white font-black items-center justify-center shadow-[0_0_12px_rgba(244,63,94,0.7)]">
              {unreadCount}
            </span>
          </span>
        )}
      </motion.button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95, filter: "blur(6px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 8, scale: 0.96, filter: "blur(6px)" }}
            transition={{ type: "spring", stiffness: 320, damping: 26 }}
            className="fixed sm:absolute right-3 sm:right-0 top-[70px] sm:top-auto sm:mt-3 w-[calc(100vw-24px)] sm:w-[400px] bg-[#080B14]/95 backdrop-blur-3xl shadow-[0_25px_90px_rgba(0,0,0,0.92)] rounded-[1.75rem] border border-white/15 z-50 overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 z-20" />

            <div className="flex justify-between items-center px-5 py-4 border-b border-white/[0.08] bg-white/[0.02]">
              <div className="flex items-center gap-2.5">
                <Sparkles size={14} className="text-cyan-400" />
                <h3 className="font-black text-white text-xs uppercase tracking-[0.2em]">
                  Alerts
                </h3>
                <span className="bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 px-2 py-0.5 rounded-full text-[10px] font-mono font-black">
                  {unreadCount} unread
                </span>
              </div>

              {unreadCount > 0 && (
                <button
                  onClick={markAllRead}
                  disabled={isUpdating}
                  className="text-[10px] font-mono font-black uppercase tracking-wider text-cyan-300 hover:text-white flex items-center gap-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 px-2.5 py-1 rounded-lg border border-cyan-500/25 transition-all disabled:opacity-40"
                >
                  <CheckCheck size={13} /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[390px] overflow-y-auto custom-scrollbar">
              {notifications.length === 0 ? (
                <div className="py-16 px-6 flex flex-col items-center justify-center text-center">
                  <div className="w-16 h-16 rounded-2xl bg-white/[0.03] border border-white/[0.08] flex items-center justify-center mb-4">
                    <Inbox size={28} className="text-white/25" />
                  </div>
                  <p className="text-sm font-black text-white tracking-tight">
                    All Caught Up
                  </p>
                  <p className="text-xs text-white/40 font-medium mt-1">
                    No new notifications in your feed.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-white/[0.06]">
                  <AnimatePresence mode="popLayout">
                    {notifications.map((n) => (
                      <motion.div
                        layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 30, height: 0 }}
                        transition={{ duration: 0.22 }}
                        key={n._id}
                        className={`flex gap-3.5 px-5 py-4 transition-all duration-200 group relative overflow-hidden ${
                          !n.isRead
                            ? "bg-cyan-500/[0.06] hover:bg-cyan-500/[0.1]"
                            : "hover:bg-white/[0.03]"
                        }`}
                      >
                        {!n.isRead && (
                          <div className="absolute left-0 top-0 h-full w-[3px] bg-gradient-to-b from-cyan-400 to-fuchsia-400 shadow-[0_0_12px_#22d3ee]" />
                        )}

                        <div className="group-hover:scale-105 transition-transform duration-200 mt-0.5">
                          {getIcon(n.type)}
                        </div>

                        <div className="flex-1 min-w-0 pr-7">
                          <p
                            className={`text-xs sm:text-sm tracking-tight capitalize leading-snug mb-1 ${
                              !n.isRead
                                ? "text-white font-black"
                                : "text-white/75 font-bold"
                            }`}
                          >
                            {n.title ||
                              (n.type || "Update").replace(/_/g, " ").toLowerCase()}
                          </p>

                          <p
                            className={`text-[11px] line-clamp-2 mb-2 leading-relaxed ${
                              !n.isRead
                                ? "text-white/65 font-medium"
                                : "text-white/40"
                            }`}
                          >
                            {n.message}
                          </p>

                          <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-white/35">
                            <Clock size={10} className="text-cyan-400/70" />
                            {timeAgo(n.createdAt)}
                          </div>
                        </div>

                        <button
                          onClick={(e) => deleteNotification(n._id, e)}
                          className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 bg-white/[0.04] hover:bg-rose-500/20 text-white/35 hover:text-rose-400 border border-white/10 hover:border-rose-500/35 rounded-lg opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-all"
                          title="Delete Notification"
                        >
                          <X size={13} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            <div className="px-5 py-3 border-t border-white/[0.08] bg-black/50 flex items-center justify-between">
              <p className="text-[10px] font-mono font-bold text-white/30 uppercase tracking-[0.2em]">
                {notifications.length} Total
              </p>
              {notifications.length > 0 && (
                <button
                  onClick={clearAllNotifications}
                  disabled={isUpdating}
                  className="text-[10px] font-mono font-black text-white/45 hover:text-rose-400 uppercase tracking-widest flex items-center gap-1.5 transition-colors disabled:opacity-40"
                >
                  <Trash2 size={12} /> Clear All
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}