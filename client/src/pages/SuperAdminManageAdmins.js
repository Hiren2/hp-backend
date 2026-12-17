import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import api from "../utils/api";
import useToast from "../components/useToast";
import Toast from "../components/Toast";
import Swal from "sweetalert2";
import {
  ShieldCheck,
  Search,
  Sparkles,
  Users,
  Crown,
  Briefcase,
  User,
  Key,
  ArrowUpRight,
  ArrowDownRight,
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
  glowColor = "rgba(244,63,94,0.14)"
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

export default function SuperAdminManageAdmins() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const { toast, showToast } = useToast();

  useEffect(() => {
    fetchUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get("/superadmin/users");
      setUsers((res.data || []).filter((u) => u.role !== "superadmin"));
    } catch (err) {
      showToast("Failed to fetch users", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, userName, currentRole, newRole) => {
    Swal.fire({
      title: "Confirm Role Change",
      html: `Change <b style="color:#ffffff">${userName}</b> from <span style="text-transform:uppercase;color:#94a3b8;font-weight:700">${currentRole}</span> to <span style="text-transform:uppercase;color:#22d3ee;font-weight:900">${newRole}</span>?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#1e293b",
      confirmButtonText: "Yes, update role",
      background: "#080B14",
      color: "#f8fafc",
      customClass: {
        popup: "border border-white/15 rounded-3xl shadow-2xl"
      }
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          await api.put(`/superadmin/users/${userId}/role`, { role: newRole });
          showToast(`User is now successfully set to ${newRole}`, "success");
          fetchUsers();
        } catch (error) {
          showToast(error.response?.data?.message || "Action failed", "error");
        }
      }
    });
  };

  const adminCount = users.filter((u) => u.role === "admin").length;
  const managerCount = users.filter((u) => u.role === "manager").length;
  const userCount = users.filter((u) => u.role === "user").length;

  const filterTabs = [
    { id: "all", label: `All (${users.length})` },
    { id: "admin", label: `Admins (${adminCount})` },
    { id: "manager", label: `Managers (${managerCount})` },
    { id: "user", label: `Clients (${userCount})` }
  ];

  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === "all" ? true : u.role === roleFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      u.name?.toLowerCase().includes(q) ||
      u.email?.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const getRoleBadge = (role) => {
    if (role === "admin")
      return "bg-cyan-500/15 text-cyan-300 border border-cyan-500/35";
    if (role === "manager")
      return "bg-fuchsia-500/15 text-fuchsia-300 border border-fuchsia-500/35";
    return "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35";
  };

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
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-rose-500/40 selection:text-rose-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-rose-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
      </div>

      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="show"
        className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-16 space-y-6"
      >
        {/* V25 Root Header + Filter Pills + Search */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(244,63,94,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.8)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-rose-500 via-white to-cyan-400" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 04 :: Access Governance
                </div>
                <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500/20 to-cyan-400/20 border border-rose-400/30 flex items-center justify-center shrink-0">
                    <ShieldCheck size={22} className="text-rose-300" />
                  </span>
                  GLOBAL ROLE{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-white to-cyan-300">
                    MANAGEMENT.
                  </span>
                </h1>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium max-w-xl">
                  Elevate or revoke organizational privileges across Admin, Manager, and Client nodes.
                </p>
              </div>

              <div className="bg-rose-500/10 backdrop-blur-md px-4 py-2.5 rounded-xl border border-rose-500/25 flex items-center gap-2.5 shrink-0 w-fit">
                <Key size={15} className="text-rose-400" />
                <span className="text-xs font-mono font-bold tracking-wider uppercase text-rose-300">
                  Root Privilege Active
                </span>
              </div>
            </div>

            {/* Talmo Instant Pill Filters + Search */}
            <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="inline-flex flex-wrap items-center p-1.5 rounded-2xl sm:rounded-full bg-black/60 border border-white/[0.08] backdrop-blur-xl w-fit">
                {filterTabs.map((tab) => {
                  const isActive = roleFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setRoleFilter(tab.id)}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                        isActive
                          ? "text-black"
                          : "text-white/55 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="superRoleFilterPill"
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 30
                          }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-rose-400 via-white to-cyan-300 shadow-[0_0_20px_rgba(244,63,94,0.35)]"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full md:w-80">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-black/50 border border-white/[0.1] focus:border-rose-400/50 focus:ring-2 focus:ring-rose-500/15 outline-none text-xs font-medium text-white placeholder-white/30 transition-all"
                />
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* 4-Column Role KPI Strip */}
        <motion.div
          variants={fadeUp}
          className="grid grid-cols-2 lg:grid-cols-4 gap-4"
        >
          <RoleStatCard
            title="Managed Accounts"
            value={users.length}
            icon={<Users size={18} />}
            theme="rose"
          />
          <RoleStatCard
            title="Active Admins"
            value={adminCount}
            icon={<Crown size={18} />}
            theme="cyan"
          />
          <RoleStatCard
            title="Managers"
            value={managerCount}
            icon={<Briefcase size={18} />}
            theme="fuchsia"
          />
          <RoleStatCard
            title="Client Users"
            value={userCount}
            icon={<User size={18} />}
            theme="emerald"
          />
        </motion.div>

        {/* Obsidian Glass Role Control Table */}
        <motion.div variants={fadeUp}>
          <div className="bg-[#080B14]/85 backdrop-blur-2xl rounded-[2rem] border border-white/[0.08] shadow-[0_25px_80px_rgba(0,0,0,0.75)] overflow-hidden">
            {filteredUsers.length === 0 ? (
              <div className="py-20 text-center text-white/40 px-4">
                <Inbox size={56} className="mx-auto mb-4 opacity-25 text-rose-300" />
                <p className="text-lg font-black text-white/75">
                  No matching accounts found
                </p>
                <p className="text-xs text-white/40 mt-1">
                  Try clearing your search or switching the role filter.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto custom-scrollbar">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-white/[0.03] border-b border-white/[0.07]">
                      <th className="px-6 py-4 text-[10px] font-mono font-bold uppercase tracking-widest text-white/45">
                        User Identity
                      </th>
                      <th className="px-6 py-4 text-[10px] font-mono font-bold uppercase tracking-widest text-white/45">
                        Platform Role
                      </th>
                      <th className="px-6 py-4 text-[10px] font-mono font-bold uppercase tracking-widest text-white/45 text-right">
                        Access Control Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredUsers.map((user) => (
                      <tr
                        key={user._id}
                        className="group hover:bg-white/[0.03] transition-colors"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3.5">
                            {user.image ? (
                              <img
                                src={user.image}
                                alt={user.name}
                                className="h-10 w-10 rounded-full object-cover border border-white/15 bg-[#0B101D] shrink-0"
                              />
                            ) : (
                              <div className="h-10 w-10 rounded-full bg-gradient-to-br from-rose-500/30 to-cyan-500/30 border border-white/15 text-white flex items-center justify-center font-black text-sm shrink-0">
                                {user.name?.charAt(0)?.toUpperCase() || "U"}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-bold text-white text-sm truncate">
                                {user.name}
                              </p>
                              <p className="text-xs font-mono text-white/45 truncate">
                                {user.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-4">
                          <span
                            className={`px-3 py-1 rounded-xl text-[10px] font-mono font-black uppercase tracking-wider inline-block ${getRoleBadge(
                              user.role
                            )}`}
                          >
                            {user.role}
                          </span>
                        </td>

                        <td className="px-6 py-4 text-right">
                          <div className="flex justify-end flex-wrap gap-2">
                            {user.role === "user" && (
                              <>
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() =>
                                    handleRoleChange(
                                      user._id,
                                      user.name,
                                      user.role,
                                      "manager"
                                    )
                                  }
                                  className="px-3.5 py-2 bg-fuchsia-500/15 text-fuchsia-300 hover:bg-fuchsia-500 hover:text-white rounded-xl text-[11px] font-black uppercase tracking-wider transition-all border border-fuchsia-500/30 inline-flex items-center gap-1"
                                >
                                  <ArrowUpRight size={13} /> Make Manager
                                </motion.button>
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() =>
                                    handleRoleChange(
                                      user._id,
                                      user.name,
                                      user.role,
                                      "admin"
                                    )
                                  }
                                  className="px-3.5 py-2 bg-cyan-400 text-black hover:bg-cyan-300 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(34,211,238,0.25)] inline-flex items-center gap-1"
                                >
                                  <ArrowUpRight size={13} /> Make Admin
                                </motion.button>
                              </>
                            )}

                            {user.role === "manager" && (
                              <>
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() =>
                                    handleRoleChange(
                                      user._id,
                                      user.name,
                                      user.role,
                                      "user"
                                    )
                                  }
                                  className="px-3.5 py-2 bg-rose-500/15 text-rose-300 hover:bg-rose-500 hover:text-white rounded-xl text-[11px] font-black uppercase tracking-wider transition-all border border-rose-500/30 inline-flex items-center gap-1"
                                >
                                  <ArrowDownRight size={13} /> Demote to User
                                </motion.button>
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() =>
                                    handleRoleChange(
                                      user._id,
                                      user.name,
                                      user.role,
                                      "admin"
                                    )
                                  }
                                  className="px-3.5 py-2 bg-cyan-400 text-black hover:bg-cyan-300 rounded-xl text-[11px] font-black uppercase tracking-wider transition-all shadow-[0_0_20px_rgba(34,211,238,0.25)] inline-flex items-center gap-1"
                                >
                                  <ArrowUpRight size={13} /> Promote to Admin
                                </motion.button>
                              </>
                            )}

                            {user.role === "admin" && (
                              <>
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() =>
                                    handleRoleChange(
                                      user._id,
                                      user.name,
                                      user.role,
                                      "user"
                                    )
                                  }
                                  className="px-3.5 py-2 bg-rose-500/15 text-rose-300 hover:bg-rose-500 hover:text-white rounded-xl text-[11px] font-black uppercase tracking-wider transition-all border border-rose-500/30 inline-flex items-center gap-1"
                                >
                                  <ArrowDownRight size={13} /> Demote to User
                                </motion.button>
                                <motion.button
                                  whileTap={{ scale: 0.95 }}
                                  onClick={() =>
                                    handleRoleChange(
                                      user._id,
                                      user.name,
                                      user.role,
                                      "manager"
                                    )
                                  }
                                  className="px-3.5 py-2 bg-amber-500/15 text-amber-300 hover:bg-amber-400 hover:text-black rounded-xl text-[11px] font-black uppercase tracking-wider transition-all border border-amber-500/30 inline-flex items-center gap-1"
                                >
                                  <ArrowDownRight size={13} /> Demote to Manager
                                </motion.button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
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

function RoleStatCard({ title, value, icon, theme }) {
  const themeMap = {
    rose: {
      iconBox: "bg-rose-500/10 text-rose-400 border-rose-500/25",
      glow: "rgba(244,63,94,0.16)",
      hoverBorder: "hover:border-rose-400/40"
    },
    cyan: {
      iconBox: "bg-cyan-500/10 text-cyan-400 border-cyan-500/25",
      glow: "rgba(34,211,238,0.16)",
      hoverBorder: "hover:border-cyan-400/40"
    },
    fuchsia: {
      iconBox: "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/25",
      glow: "rgba(217,70,239,0.16)",
      hoverBorder: "hover:border-fuchsia-400/40"
    },
    emerald: {
      iconBox: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
      glow: "rgba(52,211,153,0.16)",
      hoverBorder: "hover:border-emerald-400/40"
    }
  };
  const t = themeMap[theme] || themeMap.rose;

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