import React, { useEffect, useState, useCallback, useMemo } from "react";
import { motion } from "framer-motion";
import api from "../api/api";
import Toast from "../components/Toast";
import useToast from "../components/useToast";
import { getUser } from "../utils/auth";

import {
  Users,
  Search,
  ShieldCheck,
  Lock,
  TrendingUp,
  TrendingDown,
  Mail,
  UserCircle,
  Shield,
  UserX,
  UserCheck,
  Power,
  Sparkles,
  Briefcase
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

export default function AdminManagers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const { toast, showToast } = useToast();
  const currentUser = getUser();

  const fetchUsers = useCallback(async () => {
    try {
      const res = await api.get("/admin/users");
      setUsers(res.data || []);
    } catch {
      showToast("Failed to load users", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const counts = useMemo(() => {
    let active = 0;
    let suspended = 0;
    let managers = 0;

    users.forEach((u) => {
      if (u.accountStatus === "suspended") suspended++;
      else active++;
      if (u.role === "manager") managers++;
    });

    return { total: users.length, active, suspended, managers };
  }, [users]);

  const filtered = useMemo(() => {
    let data = users;

    if (filter !== "All") {
      data = data.filter((u) => u.role === filter);
    }

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      data = data.filter(
        (u) =>
          u.name?.toLowerCase().includes(q) ||
          u.email?.toLowerCase().includes(q)
      );
    }

    return data;
  }, [users, search, filter]);

  const changeRole = async (id, role) => {
    if (
      !window.confirm(
        `Are you sure you want to change this user's role to ${role.toUpperCase()}?`
      )
    )
      return;

    try {
      await api.put(`/admin/users/${id}/role`, { role });

      setUsers((prev) =>
        prev.map((u) => (u._id === id ? { ...u, role } : u))
      );

      showToast(`Role updated to ${role} ✅`, "success");
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to update role",
        "error"
      );
    }
  };

  const toggleAccountStatus = async (id, currentStatus) => {
    const newStatus = currentStatus === "active" ? "suspended" : "active";
    const actionText =
      newStatus === "suspended" ? "SUSPEND (Block)" : "REACTIVATE (Unblock)";

    if (
      !window.confirm(`⚠️ Are you sure you want to ${actionText} this user?`)
    )
      return;

    try {
      await api.put(`/admin/users/${id}/status`, { status: newStatus });

      setUsers((prev) =>
        prev.map((u) =>
          u._id === id ? { ...u, accountStatus: newStatus } : u
        )
      );

      showToast(
        `Account ${newStatus} successfully!`,
        newStatus === "active" ? "success" : "warning"
      );
    } catch (err) {
      showToast(
        err.response?.data?.message || "Failed to update account status",
        "error"
      );
    }
  };

  const canModify = (user) => {
    const myId = currentUser?._id || currentUser?.id;
    if (user._id === myId) return false;
    if (user.role === "superadmin") return false;

    if (currentUser?.role === "admin") {
      if (user.role === "admin") return false;
      return true;
    }

    if (currentUser?.role === "superadmin") return true;

    return false;
  };

  const roleBadge = (role) => {
    if (role === "superadmin")
      return "bg-rose-500/15 text-rose-300 border-rose-500/35";
    if (role === "admin")
      return "bg-cyan-500/15 text-cyan-300 border-cyan-500/35";
    if (role === "manager")
      return "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/35";
    return "bg-white/[0.06] text-white/70 border-white/15";
  };

  const statusBadge = (status) => {
    if (status === "suspended")
      return "bg-rose-500/15 text-rose-300 border-rose-500/35";
    return "bg-emerald-500/15 text-emerald-300 border-emerald-500/35";
  };

  const filterTabs = ["All", "user", "manager", "admin", "superadmin"];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030308] pt-8 px-4 pb-12">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="h-36 bg-white/[0.04] border border-white/[0.06] animate-pulse rounded-[2rem]" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-28 bg-white/[0.04] border border-white/[0.06] animate-pulse rounded-3xl"
              />
            ))}
          </div>
          <div className="h-96 bg-white/[0.04] border border-white/[0.06] animate-pulse rounded-[2rem]" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
      <Toast message={toast.message} type={toast.type} />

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
        {/* V25 Liquid Glass Header + Filter Pills + Search */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(34,211,238,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.8)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 03 :: Access & Security
                </div>
                <h2 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-fuchsia-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                    <Users size={22} className="text-cyan-300" />
                  </span>
                  USER{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-400">
                    MANAGEMENT.
                  </span>
                </h2>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium max-w-xl">
                  Control platform access, assign manager privileges, and suspend or reactivate accounts securely.
                </p>
              </div>

              <div className="bg-white/[0.04] backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10 flex items-center gap-2.5 shrink-0 w-fit">
                <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-white/50">
                  Showing:
                </span>
                <span className="text-sm font-mono font-black text-cyan-300">
                  {filtered.length}
                </span>
              </div>
            </div>

            {/* Talmo Instant Pill Filters + Search */}
            <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="inline-flex flex-wrap items-center p-1.5 rounded-2xl sm:rounded-full bg-black/60 border border-white/[0.08] backdrop-blur-xl w-fit">
                {filterTabs.map((f) => {
                  const isActive = filter === f;
                  return (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                        isActive
                          ? "text-black"
                          : "text-white/55 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="adminManagersRolePill"
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 30
                          }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300 shadow-[0_0_20px_rgba(34,211,238,0.35)]"
                        />
                      )}
                      <span className="relative z-10">{f}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-96 group">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                />
                <input
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-black/50 border border-white/[0.1] pl-10 pr-4 py-2.5 rounded-xl focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-500/15 outline-none transition-all text-xs font-medium text-white placeholder-white/30"
                />
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* 4-Column Security KPI Strip */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <UserStatCard
            title="Total Accounts"
            value={counts.total}
            icon={<Users size={18} />}
            theme="cyan"
          />
          <UserStatCard
            title="Active Users"
            value={counts.active}
            icon={<UserCheck size={18} />}
            theme="emerald"
          />
          <UserStatCard
            title="Suspended"
            value={counts.suspended}
            icon={<UserX size={18} />}
            theme="rose"
          />
          <UserStatCard
            title="Managers"
            value={counts.managers}
            icon={<Briefcase size={18} />}
            theme="fuchsia"
          />
        </motion.div>

        {/* Obsidian Glass Users Table */}
        <motion.div variants={fadeUp}>
          <div className="bg-[#080B14]/85 backdrop-blur-2xl rounded-[2rem] border border-white/[0.08] shadow-[0_25px_80px_rgba(0,0,0,0.8)] overflow-hidden">
            {filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-white/40 px-4">
                <Shield size={56} className="mb-4 opacity-25 text-cyan-300" />
                <p className="text-lg font-black text-white/75">
                  No users found
                </p>
                <p className="text-xs font-medium mt-1 text-white/40">
                  Try adjusting your search or role filter.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/[0.03] border-b border-white/[0.07] text-[10px] font-mono font-bold text-white/45 uppercase tracking-widest">
                      <th className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <UserCircle size={13} /> Name
                        </div>
                      </th>
                      <th className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Mail size={13} /> Email Account
                        </div>
                      </th>
                      <th className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <ShieldCheck size={13} /> System Role
                        </div>
                      </th>
                      <th className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Power size={13} /> Status
                        </div>
                      </th>
                      <th className="px-6 py-4 whitespace-nowrap text-right">
                        Action Required
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-white/[0.06]">
                    {filtered.map((u) => {
                      const isSuspended = u.accountStatus === "suspended";
                      return (
                        <tr
                          key={u._id}
                          className="hover:bg-white/[0.03] transition-colors group"
                        >
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center gap-3">
                              {u.image ? (
                                <img
                                  src={u.image}
                                  alt={u.name}
                                  className="h-9 w-9 rounded-full object-cover border border-white/15 bg-[#0B101D] shrink-0"
                                />
                              ) : (
                                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-cyan-500/25 to-fuchsia-500/25 border border-white/15 text-white flex items-center justify-center font-black text-xs shrink-0">
                                  {(u.name || "U").charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div className="font-bold text-white text-sm capitalize group-hover:text-cyan-200 transition-colors">
                                {u.name || "Unknown"}
                              </div>
                            </div>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-xs font-mono text-white/60">
                              {u.email}
                            </div>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <span
                              className={`px-3 py-1 rounded-xl text-[10px] font-mono font-black uppercase tracking-wider border inline-block ${roleBadge(
                                u.role
                              )}`}
                            >
                              {u.role}
                            </span>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap">
                            <div
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[10px] font-mono font-black uppercase tracking-wider border ${statusBadge(
                                u.accountStatus || "active"
                              )}`}
                            >
                              {isSuspended ? (
                                <UserX size={13} />
                              ) : (
                                <UserCheck size={13} />
                              )}
                              {u.accountStatus || "active"}
                            </div>
                          </td>

                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            {!canModify(u) ? (
                              <div className="inline-flex items-center justify-end gap-1.5 text-[11px] font-mono font-bold text-white/30 uppercase tracking-wider">
                                <Lock size={13} /> Protected
                              </div>
                            ) : (
                              <div className="flex items-center justify-end gap-2">
                                {u.role === "user" ? (
                                  <motion.button
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => changeRole(u._id, "manager")}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/30 rounded-xl text-[11px] font-black uppercase tracking-wider hover:bg-fuchsia-500 hover:text-white transition-all"
                                  >
                                    <TrendingUp size={13} /> Promote
                                  </motion.button>
                                ) : u.role === "manager" ? (
                                  <motion.button
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => changeRole(u._id, "user")}
                                    className="inline-flex items-center gap-1.5 px-3 py-2 bg-white/[0.06] text-white/75 border border-white/15 rounded-xl text-[11px] font-black uppercase tracking-wider hover:bg-white/15 hover:text-white transition-all"
                                  >
                                    <TrendingDown size={13} /> Demote
                                  </motion.button>
                                ) : null}

                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() =>
                                    toggleAccountStatus(
                                      u._id,
                                      u.accountStatus || "active"
                                    )
                                  }
                                  className={`inline-flex items-center gap-1.5 px-3 py-2 border rounded-xl text-[11px] font-black uppercase tracking-wider transition-all ${
                                    !isSuspended
                                      ? "bg-rose-500/15 text-rose-300 border-rose-500/30 hover:bg-rose-600 hover:text-white"
                                      : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500 hover:text-black"
                                  }`}
                                >
                                  <Power size={13} />
                                  {!isSuspended ? "Suspend" : "Activate"}
                                </motion.button>
                              </div>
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
    </div>
  );
}

// --- SUB-COMPONENT ---

function UserStatCard({ title, value, icon, theme }) {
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