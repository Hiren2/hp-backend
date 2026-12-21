import React, { useEffect, useState, useCallback } from "react";
import {
  Outlet,
  NavLink,
  Navigate,
  useNavigate,
  useLocation
} from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { getUser, logout, listenToLogout } from "../utils/auth";
import useIdleTimeout from "../utils/useIdleTimeout";
import { useCart } from "../context/CartContext";
import { useDomain } from "../context/DomainContext";
import NotificationBell from "./NotificationBell";
import Chatbot from "./Chatbot";
import DemoRoleSwitcher from "./DemoRoleSwitcher";
import api from "../utils/api";
import Swal from "sweetalert2";
import {
  Menu,
  X,
  User as UserIcon,
  LogOut,
  ChevronRight,
  Home,
  ShoppingCart,
  Package,
  ClipboardList,
  Users,
  Settings,
  ShieldAlert,
  MessageSquare,
  Heart,
  ShieldCheck,
  KeyRound,
  Star,
  BarChart3,
  FileText,
  Sparkles,
  Globe
} from "lucide-react";

function BrandLogo({ size = "md" }) {
  const dim = size === "sm" ? "w-9 h-9" : "w-10 h-10";
  return (
    <div
      className={`relative ${dim} rounded-xl bg-[#0B101D] border border-cyan-400/35 flex items-center justify-center overflow-hidden shadow-[0_0_24px_rgba(34,211,238,0.22)] group-hover:border-cyan-300/70 group-hover:shadow-[0_0_32px_rgba(34,211,238,0.45)] transition-all duration-500 shrink-0`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 via-transparent to-fuchsia-500/25 opacity-80 group-hover:opacity-100 transition-opacity" />
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6 relative z-10"
      >
        <defs>
          <linearGradient
            id="hp_lux_grad"
            x1="4"
            y1="4"
            x2="36"
            y2="36"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#22D3EE" />
            <stop offset="0.55" stopColor="#FFFFFF" />
            <stop offset="1" stopColor="#E879F9" />
          </linearGradient>
        </defs>
        <path
          d="M8 10V30M8 20H17M17 10V30"
          stroke="url(#hp_lux_grad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M23 30V10H28.5C31.5376 10 34 12.4624 34 15.5C34 18.5376 31.5376 21 28.5 21H23"
          stroke="url(#hp_lux_grad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

const listVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.08
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, x: -18 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { type: "spring", stiffness: 320, damping: 26 }
  }
};

function SidebarItem({
  to,
  icon,
  label,
  badge,
  badgeColor = "cyan",
  forceActive = false,
  onClick
}) {
  const badgeStyles = {
    cyan: "bg-cyan-500/20 text-cyan-300 border-cyan-400/35",
    rose: "bg-rose-500/20 text-rose-300 border-rose-400/35"
  };

  return (
    <motion.div variants={itemVariants}>
      <NavLink to={to} onClick={onClick} className="block focus:outline-none">
        {({ isActive }) => {
          const active = isActive || forceActive;
          return (
            <motion.div
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.98 }}
              className={`relative flex items-center justify-between px-3.5 py-3 rounded-2xl transition-all duration-300 group overflow-hidden border ${
                active
                  ? "bg-gradient-to-r from-cyan-500/15 via-cyan-400/[0.06] to-fuchsia-500/10 text-white border-cyan-400/35 shadow-[0_8px_30px_rgba(34,211,238,0.12)]"
                  : "bg-transparent text-white/55 border-transparent hover:bg-white/[0.04] hover:border-white/[0.08] hover:text-white"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="sidebarActiveGlow"
                  className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full bg-gradient-to-b from-cyan-300 via-white to-fuchsia-400 shadow-[0_0_12px_#22d3ee]"
                />
              )}

              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all duration-300 border ${
                    active
                      ? "bg-cyan-400/15 border-cyan-400/35 text-cyan-300 shadow-[0_0_15px_rgba(34,211,238,0.25)]"
                      : "bg-white/[0.03] border-white/[0.06] text-white/45 group-hover:text-cyan-300 group-hover:border-white/15 group-hover:bg-white/[0.06]"
                  }`}
                >
                  {icon}
                </span>
                <span className="text-[13px] font-bold tracking-wide truncate">
                  {label}
                </span>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {badge !== undefined && badge !== null && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-black border ${badgeStyles[badgeColor]}`}
                  >
                    {badge}
                  </span>
                )}
                <ChevronRight
                  size={15}
                  className={`transition-all duration-300 ${
                    active
                      ? "text-cyan-300 translate-x-0.5"
                      : "text-white/20 group-hover:text-white/60 group-hover:translate-x-1"
                  }`}
                />
              </div>
            </motion.div>
          );
        }}
      </NavLink>
    </motion.div>
  );
}

export default function Layout() {
  const [user, setUser] = useState(getUser());
  const { cartCount } = useCart();
  const { domain, domainId, getRoleLabel, syncDomainSession } = useDomain();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [wishlistCount, setWishlistCount] = useState(0);

  useIdleTimeout(user);

  const labels = domain.labels;

  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.body.style.backgroundColor = "#030308";
  }, []);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [open]);

  const fetchWishlistCount = useCallback(async () => {
    try {
      const res = await api.get("/auth/wishlist");
      if (Array.isArray(res.data)) {
        setWishlistCount(res.data.length);
      }
    } catch {
      return;
    }
  }, []);

  useEffect(() => {
    listenToLogout(() => {
      window.location.replace("/login");
    });

    const handleProfileUpdate = () => {
      setUser(getUser());
      syncDomainSession();
    };

    const handleWishlistUpdate = () => {
      const latest = getUser();
      if (latest && latest.role === "user") {
        fetchWishlistCount();
      }
    };

    window.addEventListener("userProfileUpdated", handleProfileUpdate);
    window.addEventListener("wishlistUpdated", handleWishlistUpdate);

    return () => {
      window.removeEventListener("userProfileUpdated", handleProfileUpdate);
      window.removeEventListener("wishlistUpdated", handleWishlistUpdate);
    };
  }, [fetchWishlistCount, syncDomainSession]);

  useEffect(() => {
    const current = getUser();
    setUser(current);
    syncDomainSession();
    if (current && current.role === "user") {
      fetchWishlistCount();
    }
  }, [location.pathname, fetchWishlistCount, syncDomainSession]);

  if (!user) return <Navigate to="/login" replace />;

  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";
  const profileImage = user?.image || null;
  const userRole = user.role?.toLowerCase()?.trim();
  const roleDisplay = getRoleLabel(user?.role);
  const isDemoUser = Boolean(user?.isDemo);
  const normalizedPath = location.pathname.toLowerCase().replace(/\/$/, "");

  const domainAccentPill = {
    marketplace: "bg-cyan-500/10 border-cyan-400/30 text-cyan-300",
    hospital: "bg-emerald-500/10 border-emerald-400/30 text-emerald-300",
    school: "bg-violet-500/10 border-violet-400/30 text-violet-300"
  };

  const isDashboardActive = (role) => {
    if (role === "user") return ["/", "", "/dashboard"].includes(normalizedPath);
    if (role === "manager")
      return ["/manager", "/manager/dashboard", "/manager/stats"].includes(
        normalizedPath
      );
    if (role === "admin")
      return ["/admin", "/admin/dashboard", "/admin/stats"].includes(
        normalizedPath
      );
    if (role === "superadmin")
      return [
        "/superadmin",
        "/superadmin/dashboard",
        "/superadmin/stats"
      ].includes(normalizedPath);
    return false;
  };

  const handleLogoutClick = () => {
    setOpen(false);
    Swal.fire({
      title: "Terminate Session?",
      text: "You are about to securely log out of your enterprise workspace.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#1e293b",
      confirmButtonText: "Yes, Log Out",
      cancelButtonText: "Cancel",
      background: "#080B14",
      color: "#f8fafc",
      customClass: {
        popup: "border border-white/10 rounded-3xl shadow-2xl"
      }
    }).then((result) => {
      if (result.isConfirmed) {
        logout();
      }
    });
  };

  const navBase =
    "px-4 py-2 rounded-full flex items-center gap-2 text-xs font-bold uppercase tracking-wider transition-all duration-300 border whitespace-nowrap";
  const navActive =
    "bg-gradient-to-r from-cyan-400/20 via-cyan-500/15 to-fuchsia-500/20 text-cyan-200 border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.18)]";
  const navInactive =
    "border-transparent text-white/55 hover:text-white hover:bg-white/[0.05] hover:border-white/10";

  const renderTopNav = () => {
    switch (userRole) {
      case "user":
        return (
          <>
            <NavLink
              to="/dashboard"
              className={({ isActive }) =>
                `${navBase} ${
                  isActive || isDashboardActive("user") ? navActive : navInactive
                }`
              }
            >
              <Home size={15} /> Dashboard
            </NavLink>
            <NavLink
              to="/services"
              className={({ isActive }) =>
                `${navBase} ${isActive ? navActive : navInactive}`
              }
            >
              <ShoppingCart size={15} /> {labels.services}
            </NavLink>
            <NavLink
              to="/wishlist"
              className={({ isActive }) =>
                `${navBase} ${isActive ? navActive : navInactive}`
              }
            >
              <Heart size={15} className="text-rose-400" /> {labels.wishlist}
              {wishlistCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px]">
                  {wishlistCount}
                </span>
              )}
            </NavLink>
            <NavLink
              to="/cart"
              className={({ isActive }) =>
                `${navBase} ${isActive ? navActive : navInactive}`
              }
            >
              <Package size={15} /> {labels.cart}
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px]">
                {cartCount}
              </span>
            </NavLink>
            <NavLink
              to="/my-orders"
              className={({ isActive }) =>
                `${navBase} ${isActive ? navActive : navInactive}`
              }
            >
              <ClipboardList size={15} /> {labels.orders}
            </NavLink>
          </>
        );
      case "manager":
        return (
          <>
            <NavLink
              to="/manager/dashboard"
              className={({ isActive }) =>
                `${navBase} ${
                  isActive || isDashboardActive("manager")
                    ? navActive
                    : navInactive
                }`
              }
            >
              <BarChart3 size={15} /> Dashboard
            </NavLink>
            <NavLink
              to="/manager/orders"
              className={({ isActive }) =>
                `${navBase} ${isActive ? navActive : navInactive}`
              }
            >
              <ClipboardList size={15} /> {labels.manageOrders}
            </NavLink>
          </>
        );
      case "admin":
        return (
          <>
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `${navBase} ${
                  isActive || isDashboardActive("admin") ? navActive : navInactive
                }`
              }
            >
              <BarChart3 size={15} /> Stats
            </NavLink>
            <NavLink
              to="/admin/services"
              className={({ isActive }) =>
                `${navBase} ${isActive ? navActive : navInactive}`
              }
            >
              <Settings size={15} /> {labels.services}
            </NavLink>
            <NavLink
              to="/admin/orders"
              className={({ isActive }) =>
                `${navBase} ${isActive ? navActive : navInactive}`
              }
            >
              <ClipboardList size={15} /> {labels.orders}
            </NavLink>
            <NavLink
              to="/admin/managers"
              className={({ isActive }) =>
                `${navBase} ${isActive ? navActive : navInactive}`
              }
            >
              <Users size={15} /> {labels.users}
            </NavLink>
            <NavLink
              to="/admin/reviews"
              className={({ isActive }) =>
                `${navBase} ${isActive ? navActive : navInactive}`
              }
            >
              <Star size={15} className="text-amber-400" /> {labels.feedback}
            </NavLink>
          </>
        );
      case "superadmin":
        return (
          <>
            <NavLink
              to="/superadmin/dashboard"
              className={({ isActive }) =>
                `${navBase} ${
                  isActive || isDashboardActive("superadmin")
                    ? navActive
                    : navInactive
                }`
              }
            >
              <ShieldCheck size={15} /> Dashboard
            </NavLink>
            <NavLink
              to="/superadmin/manage-roles"
              className={({ isActive }) =>
                `${navBase} ${isActive ? navActive : navInactive}`
              }
            >
              <Users size={15} /> Manage Admins
            </NavLink>
            <NavLink
              to="/superadmin/audit-logs"
              className={({ isActive }) =>
                `${navBase} ${isActive ? navActive : navInactive}`
              }
            >
              <FileText size={15} /> Logs
            </NavLink>
          </>
        );
      default:
        return null;
    }
  };

  const renderSidebarNav = () => {
    const close = () => setOpen(false);
    switch (userRole) {
      case "user":
        return (
          <>
            <SidebarItem
              to="/dashboard"
              icon={<Home size={16} />}
              label="Dashboard"
              forceActive={isDashboardActive("user")}
              onClick={close}
            />
            <SidebarItem
              to="/services"
              icon={<ShoppingCart size={16} />}
              label={labels.servicesLong}
              onClick={close}
            />
            <SidebarItem
              to="/wishlist"
              icon={<Heart size={16} className="text-rose-400" />}
              label={labels.wishlistLong}
              badge={wishlistCount > 0 ? wishlistCount : null}
              badgeColor="rose"
              onClick={close}
            />
            <SidebarItem
              to="/cart"
              icon={<Package size={16} />}
              label={labels.cartLong}
              badge={cartCount}
              badgeColor="cyan"
              onClick={close}
            />
            <SidebarItem
              to="/my-orders"
              icon={<ClipboardList size={16} />}
              label={labels.myOrders}
              onClick={close}
            />
          </>
        );
      case "manager":
        return (
          <>
            <SidebarItem
              to="/manager/dashboard"
              icon={<Home size={16} />}
              label={`${getRoleLabel("manager")} Dashboard`}
              forceActive={isDashboardActive("manager")}
              onClick={close}
            />
            <SidebarItem
              to="/manager/orders"
              icon={<ClipboardList size={16} />}
              label={labels.assignedOrders}
              onClick={close}
            />
          </>
        );
      case "admin":
        return (
          <>
            <SidebarItem
              to="/admin/dashboard"
              icon={<BarChart3 size={16} />}
              label={`${getRoleLabel("admin")} Stats`}
              forceActive={isDashboardActive("admin")}
              onClick={close}
            />
            <SidebarItem
              to="/admin/services"
              icon={<Settings size={16} />}
              label={labels.manageServices}
              onClick={close}
            />
            <SidebarItem
              to="/admin/orders"
              icon={<ClipboardList size={16} />}
              label={labels.allOrders}
              onClick={close}
            />
            <SidebarItem
              to="/admin/managers"
              icon={<Users size={16} />}
              label={labels.manageUsers}
              onClick={close}
            />
            <SidebarItem
              to="/admin/reviews"
              icon={<Star size={16} className="text-amber-400" />}
              label={labels.feedbackLong}
              onClick={close}
            />
            <SidebarItem
              to="/admin/system-activity"
              icon={<ShieldAlert size={16} />}
              label="System Activity"
              onClick={close}
            />
          </>
        );
      case "superadmin":
        return (
          <>
            <SidebarItem
              to="/superadmin/dashboard"
              icon={<Home size={16} />}
              label={`${getRoleLabel("superadmin")} Deck`}
              forceActive={isDashboardActive("superadmin")}
              onClick={close}
            />
            <SidebarItem
              to="/superadmin/manage-roles"
              icon={<ShieldCheck size={16} />}
              label="Manage Admins"
              onClick={close}
            />
            <SidebarItem
              to="/superadmin/audit-logs"
              icon={<ShieldAlert size={16} />}
              label="Global Audit Logs"
              onClick={close}
            />
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#030308] text-white font-sans selection:bg-cyan-500/40 selection:text-cyan-100">
      <header className="bg-[#060913]/85 backdrop-blur-2xl border-b border-white/[0.07] px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-40 shadow-[0_12px_40px_rgba(0,0,0,0.75)]">
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-400/40 to-transparent pointer-events-none" />

        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            onClick={() => setOpen(true)}
            className="p-2.5 bg-white/[0.03] hover:bg-cyan-500/15 border border-white/[0.08] hover:border-cyan-400/40 text-white/75 hover:text-cyan-300 rounded-xl transition-all shrink-0"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </motion.button>

          <div
            className="flex items-center gap-3 cursor-pointer shrink-0 group"
            onClick={() => navigate("/dashboard")}
          >
            <BrandLogo />
            <div className="hidden sm:block">
              <span className="font-black text-lg text-white tracking-tight leading-none block">
                H&P<span className="text-cyan-400">.</span>Solutions
              </span>
              <span className="text-[9px] font-mono uppercase tracking-[0.26em] text-white/40 block mt-0.5">
                {domain.portalSubtitle}
              </span>
            </div>
          </div>
        </div>

        <nav className="hidden xl:flex items-center gap-2 bg-white/[0.02] border border-white/[0.06] rounded-full px-2 py-1.5 overflow-x-auto max-w-3xl">
          {renderTopNav()}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
          {isDemoUser && (
            <div
              className={`hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono font-bold uppercase tracking-widest ${
                domainAccentPill[domainId] || domainAccentPill.marketplace
              }`}
              title={`Active Sandbox Mode: ${domain.name}`}
            >
              <Globe size={11} />
              {domain.shortLabel}
            </div>
          )}

          {isDemoUser ? (
            <div className="hidden sm:block">
              <DemoRoleSwitcher
                user={user}
                roleDisplay={roleDisplay}
                variant="header"
              />
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.07] text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
              {roleDisplay}
            </div>
          )}

          <NotificationBell />

          <motion.button
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.94 }}
            onClick={() => setOpen(true)}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full text-black flex items-center justify-center font-black cursor-pointer shadow-[0_0_22px_rgba(34,211,238,0.28)] border border-cyan-400/45 overflow-hidden bg-gradient-to-br from-cyan-400 to-fuchsia-400 shrink-0"
            aria-label="Open profile drawer"
          >
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              initial
            )}
          </motion.button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              className="fixed inset-0 bg-black/75 backdrop-blur-md z-40"
              onClick={() => setOpen(false)}
            />

            <motion.aside
              initial={{ x: "-105%", opacity: 0.5 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-105%", opacity: 0.5 }}
              transition={{
                type: "spring",
                stiffness: 300,
                damping: 32,
                mass: 0.9
              }}
              className="fixed inset-y-2.5 left-2.5 w-[290px] sm:w-[320px] bg-[#070A14]/95 backdrop-blur-3xl rounded-[2rem] border border-white/[0.1] shadow-[20px_0_80px_rgba(0,0,0,0.95)] z-50 flex flex-col overflow-hidden"
            >
              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff04_1px,transparent_1px),linear-gradient(to_bottom,#ffffff04_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] opacity-60" />
                <div className="absolute -top-20 -right-20 w-56 h-56 bg-cyan-500/15 rounded-full blur-[70px]" />
                <div className="absolute -bottom-24 -left-20 w-56 h-56 bg-fuchsia-500/15 rounded-full blur-[70px]" />
                <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />
              </div>

              <div className="relative z-10 px-5 pt-5 pb-4 flex items-center justify-between border-b border-white/[0.07]">
                <div
                  className="flex items-center gap-3 group cursor-pointer"
                  onClick={() => {
                    setOpen(false);
                    navigate("/dashboard");
                  }}
                >
                  <BrandLogo size="sm" />
                  <div>
                    <span className="font-black text-base text-white tracking-tight block leading-none">
                      H&P<span className="text-cyan-400">.</span>Solutions
                    </span>
                    <span className="text-[9px] font-mono uppercase tracking-[0.22em] text-cyan-300/70 flex items-center gap-1 mt-1">
                      <Sparkles size={9} />{" "}
                      {isDemoUser ? `${domain.shortLabel} Mode` : domain.portalSubtitle}
                    </span>
                  </div>
                </div>

                <motion.button
                  whileHover={{ rotate: 90, scale: 1.05 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setOpen(false)}
                  className="p-2 bg-white/[0.04] hover:bg-white/[0.12] border border-white/[0.08] rounded-xl text-white/55 hover:text-white transition-colors"
                  aria-label="Close menu"
                >
                  <X size={17} />
                </motion.button>
              </div>

              <div className="relative z-10 p-4">
                <motion.div
                  whileHover={{ scale: 1.015 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => {
                    setOpen(false);
                    navigate("/profile");
                  }}
                  className="cursor-pointer bg-gradient-to-br from-white/[0.05] via-white/[0.02] to-cyan-500/[0.05] rounded-2xl p-3.5 border border-white/[0.09] hover:border-cyan-400/35 transition-all relative overflow-hidden group"
                >
                  <div className="flex items-center gap-3.5 relative z-10">
                    <div className="relative shrink-0">
                      <div className="w-12 h-12 rounded-full text-black flex items-center justify-center font-black text-lg border-2 border-cyan-400/50 shadow-[0_0_20px_rgba(34,211,238,0.3)] overflow-hidden bg-gradient-to-br from-cyan-400 to-fuchsia-400">
                        {profileImage ? (
                          <img
                            src={profileImage}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          initial
                        )}
                      </div>
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-400 border-2 border-[#070A14] shadow-[0_0_8px_#34d399]" />
                    </div>

                    <div className="overflow-hidden flex-1">
                      <p className="font-black text-white capitalize text-sm leading-tight truncate group-hover:text-cyan-300 transition-colors">
                        {user?.name}
                      </p>
                      <p className="text-[11px] text-white/40 truncate mt-0.5">
                        {user?.email}
                      </p>
                      <span className="text-[9px] font-mono font-black uppercase tracking-[0.2em] text-cyan-300 bg-cyan-500/15 px-2 py-0.5 rounded-md mt-1.5 inline-block border border-cyan-500/30">
                        {roleDisplay}
                      </span>
                    </div>

                    <ChevronRight
                      size={16}
                      className="text-white/25 group-hover:text-cyan-300 group-hover:translate-x-0.5 transition-all shrink-0"
                    />
                  </div>
                </motion.div>
              </div>

              {isDemoUser && (
                <div className="relative z-10 px-4 pb-3 sm:hidden">
                  <DemoRoleSwitcher
                    user={user}
                    roleDisplay={roleDisplay}
                    variant="sidebar"
                  />
                </div>
              )}

              <motion.div
                variants={listVariants}
                initial="hidden"
                animate="visible"
                className="relative z-10 px-3.5 space-y-1 flex-1 overflow-y-auto custom-scrollbar pb-6"
              >
                <p className="text-[9px] font-mono font-black text-white/30 uppercase tracking-[0.26em] ml-3 mb-2 mt-1">
                  Navigation
                </p>

                {renderSidebarNav()}

                {userRole === "user" && (
                  <>
                    <div className="my-4 border-t border-white/[0.06] mx-2" />
                    <p className="text-[9px] font-mono font-black text-white/30 uppercase tracking-[0.26em] ml-3 mb-2">
                      Concierge
                    </p>
                    <SidebarItem
                      to="/support"
                      icon={<MessageSquare size={16} className="text-cyan-400" />}
                      label="AI Support Chat"
                      onClick={() => setOpen(false)}
                    />
                  </>
                )}

                <div className="my-4 border-t border-white/[0.06] mx-2" />
                <p className="text-[9px] font-mono font-black text-white/30 uppercase tracking-[0.26em] ml-3 mb-2">
                  Account Vault
                </p>

                <SidebarItem
                  to="/profile"
                  icon={<UserIcon size={16} />}
                  label="Profile Overview"
                  onClick={() => setOpen(false)}
                />

                {userRole !== "user" && (
                  <SidebarItem
                    to="/change-password"
                    icon={<KeyRound size={16} />}
                    label="Security & Password"
                    onClick={() => setOpen(false)}
                  />
                )}
              </motion.div>

              <div className="relative z-10 w-full p-4 border-t border-white/[0.07] bg-black/45 mt-auto">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleLogoutClick}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-2xl bg-rose-500/10 text-rose-400 font-black uppercase tracking-[0.18em] text-[11px] hover:bg-rose-500/20 hover:text-rose-300 transition-all border border-rose-500/25 shadow-[0_0_25px_rgba(244,63,94,0.1)]"
                >
                  <LogOut size={15} /> Secure Logout
                </motion.button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <main className="flex-1 w-full bg-[#030308] overflow-x-hidden">
        <Outlet />
      </main>

      {userRole === "user" && <Chatbot />}
    </div>
  );
}