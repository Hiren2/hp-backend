import React, { useEffect, useState } from "react";
import {
  Outlet,
  NavLink,
  Navigate,
  useNavigate,
  useLocation
} from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { getUser, logout, listenToLogout } from "../utils/auth";
import { useCart } from "../context/CartContext";
import NotificationBell from "./NotificationBell";
import Chatbot from "./Chatbot";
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
  FileText
} from "lucide-react";

// --- Luxury Pure-Code SVG Brand Emblem (No White Box) ---
function BrandLogo({ size = "md" }) {
  const dim = size === "sm" ? "w-9 h-9" : "w-10 h-10";
  return (
    <div
      className={`relative ${dim} rounded-xl bg-[#0B101D] border border-cyan-400/35 flex items-center justify-center overflow-hidden shadow-[0_0_24px_rgba(34,211,238,0.22)] group-hover:border-cyan-300/70 group-hover:shadow-[0_0_32px_rgba(34,211,238,0.4)] transition-all duration-500 shrink-0`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/20 via-transparent to-fuchsia-500/25 opacity-80 group-hover:opacity-100 transition-opacity" />
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-6 h-6 relative z-10"
      >
        <defs>
          <linearGradient id="hp_lux_grad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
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

export default function Layout() {
  const [user, setUser] = useState(getUser());
  const { cartCount } = useCart();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [wishlistCount, setWishlistCount] = useState(0);

  // Enforce Obsidian Dark Mode globally so child pages & dark: utilities never flash white
  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.body.style.backgroundColor = "#030308";
  }, []);

  const fetchWishlistCount = async () => {
    try {
      const res = await api.get("/auth/wishlist");
      if (res.data) {
        setWishlistCount(res.data.length);
      }
    } catch {
      console.warn("Failed to fetch wishlist count");
    }
  };

  useEffect(() => {
    listenToLogout(() => {
      window.location.replace("/login");
    });

    const handleProfileUpdate = () => {
      setUser(getUser());
    };

    window.addEventListener("userProfileUpdated", handleProfileUpdate);

    const current = getUser();
    if (current && current.role === "user") {
      fetchWishlistCount();
    }

    const interval = setInterval(() => {
      const latestUser = getUser();
      setUser(latestUser);
      if (latestUser && latestUser.role === "user") {
        fetchWishlistCount();
      }
    }, 3000);

    return () => {
      clearInterval(interval);
      window.removeEventListener("userProfileUpdated", handleProfileUpdate);
    };
  }, []);

  if (!user) return <Navigate to="/login" replace />;

  const initial = user?.name?.charAt(0)?.toUpperCase() || "U";
  const profileImage = user?.image || null;
  const userRole = user.role?.toLowerCase()?.trim();
  const normalizedPath = location.pathname.toLowerCase().replace(/\/$/, "");

  const isDashboardActive = (role) => {
    if (role === "user") return ["/", "", "/dashboard"].includes(normalizedPath);
    if (role === "manager")
      return ["/manager", "/manager/dashboard", "/manager/stats"].includes(normalizedPath);
    if (role === "admin")
      return ["/admin", "/admin/dashboard", "/admin/stats"].includes(normalizedPath);
    if (role === "superadmin")
      return ["/superadmin", "/superadmin/dashboard", "/superadmin/stats"].includes(normalizedPath);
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

  // Top Navigation Pill Styles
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
                `${navBase} ${isActive || isDashboardActive("user") ? navActive : navInactive}`
              }
            >
              <Home size={15} /> Dashboard
            </NavLink>
            <NavLink
              to="/services"
              className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            >
              <ShoppingCart size={15} /> Services
            </NavLink>
            <NavLink
              to="/wishlist"
              className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            >
              <Heart size={15} className="text-rose-400" /> Wishlist
              {wishlistCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 text-[10px]">
                  {wishlistCount}
                </span>
              )}
            </NavLink>
            <NavLink
              to="/cart"
              className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            >
              <Package size={15} /> Cart
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px]">
                {cartCount}
              </span>
            </NavLink>
            <NavLink
              to="/my-orders"
              className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            >
              <ClipboardList size={15} /> Orders
            </NavLink>
          </>
        );
      case "manager":
        return (
          <>
            <NavLink
              to="/manager/dashboard"
              className={({ isActive }) =>
                `${navBase} ${isActive || isDashboardActive("manager") ? navActive : navInactive}`
              }
            >
              <BarChart3 size={15} /> Dashboard
            </NavLink>
            <NavLink
              to="/manager/orders"
              className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            >
              <ClipboardList size={15} /> Manage Orders
            </NavLink>
          </>
        );
      case "admin":
        return (
          <>
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `${navBase} ${isActive || isDashboardActive("admin") ? navActive : navInactive}`
              }
            >
              <BarChart3 size={15} /> Stats
            </NavLink>
            <NavLink
              to="/admin/services"
              className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            >
              <Settings size={15} /> Services
            </NavLink>
            <NavLink
              to="/admin/orders"
              className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            >
              <ClipboardList size={15} /> Orders
            </NavLink>
            <NavLink
              to="/admin/managers"
              className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            >
              <Users size={15} /> Users
            </NavLink>
            <NavLink
              to="/admin/reviews"
              className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            >
              <Star size={15} className="text-amber-400" /> Feedback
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
                  isActive || isDashboardActive("superadmin") ? navActive : navInactive
                }`
              }
            >
              <ShieldCheck size={15} /> Dashboard
            </NavLink>
            <NavLink
              to="/superadmin/manage-roles"
              className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            >
              <Users size={15} /> Manage Admins
            </NavLink>
            <NavLink
              to="/superadmin/audit-logs"
              className={({ isActive }) => `${navBase} ${isActive ? navActive : navInactive}`}
            >
              <FileText size={15} /> Logs
            </NavLink>
          </>
        );
      default:
        return null;
    }
  };

  // Sidebar Item Styles
  const sidebarBase =
    "flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300 group border border-transparent";
  const sidebarActive =
    "bg-cyan-500/10 text-cyan-300 border-cyan-500/25 shadow-[0_0_20px_rgba(34,211,238,0.1)]";
  const sidebarInactive =
    "text-white/50 hover:bg-white/[0.04] hover:text-white hover:border-white/[0.06]";

  const renderSidebarNav = () => {
    switch (userRole) {
      case "user":
        return (
          <>
            <NavLink
              to="/dashboard"
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `${sidebarBase} ${
                  isActive || isDashboardActive("user") ? sidebarActive : sidebarInactive
                }`
              }
            >
              <Home size={18} className="group-hover:scale-110 transition-transform" /> Dashboard
            </NavLink>
            <NavLink
              to="/services"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <ShoppingCart size={18} className="group-hover:scale-110 transition-transform" /> Services
            </NavLink>
            <NavLink
              to="/wishlist"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <Heart size={18} className="group-hover:scale-110 transition-transform text-rose-400" />
              Saved Items {wishlistCount > 0 && `(${wishlistCount})`}
            </NavLink>
            <NavLink
              to="/cart"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <Package size={18} className="group-hover:scale-110 transition-transform" /> Cart ({cartCount})
            </NavLink>
            <NavLink
              to="/my-orders"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <ClipboardList size={18} className="group-hover:scale-110 transition-transform" /> My Orders
            </NavLink>
          </>
        );
      case "manager":
        return (
          <>
            <NavLink
              to="/manager/dashboard"
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `${sidebarBase} ${
                  isActive || isDashboardActive("manager") ? sidebarActive : sidebarInactive
                }`
              }
            >
              <Home size={18} className="group-hover:scale-110 transition-transform" /> Manager Dashboard
            </NavLink>
            <NavLink
              to="/manager/orders"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <ClipboardList size={18} className="group-hover:scale-110 transition-transform" /> Assigned Orders
            </NavLink>
          </>
        );
      case "admin":
        return (
          <>
            <NavLink
              to="/admin/dashboard"
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `${sidebarBase} ${
                  isActive || isDashboardActive("admin") ? sidebarActive : sidebarInactive
                }`
              }
            >
              <BarChart3 size={18} className="group-hover:scale-110 transition-transform" /> Admin Stats
            </NavLink>
            <NavLink
              to="/admin/services"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <Settings size={18} className="group-hover:scale-110 transition-transform" /> Manage Services
            </NavLink>
            <NavLink
              to="/admin/orders"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <ClipboardList size={18} className="group-hover:scale-110 transition-transform" /> All Orders
            </NavLink>
            <NavLink
              to="/admin/managers"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <Users size={18} className="group-hover:scale-110 transition-transform" /> Manage Users
            </NavLink>
            <NavLink
              to="/admin/reviews"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <Star size={18} className="group-hover:scale-110 transition-transform text-amber-400" /> Feedback Hub
            </NavLink>
            <NavLink
              to="/admin/system-activity"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <ShieldAlert size={18} className="group-hover:scale-110 transition-transform" /> System Activity
            </NavLink>
          </>
        );
      case "superadmin":
        return (
          <>
            <NavLink
              to="/superadmin/dashboard"
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `${sidebarBase} ${
                  isActive || isDashboardActive("superadmin") ? sidebarActive : sidebarInactive
                }`
              }
            >
              <Home size={18} className="group-hover:scale-110 transition-transform" /> Super Dashboard
            </NavLink>
            <NavLink
              to="/superadmin/manage-roles"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <ShieldCheck size={18} className="group-hover:scale-110 transition-transform" /> Manage Admins
            </NavLink>
            <NavLink
              to="/superadmin/audit-logs"
              onClick={() => setOpen(false)}
              className={({ isActive }) => `${sidebarBase} ${isActive ? sidebarActive : sidebarInactive}`}
            >
              <ShieldAlert size={18} className="group-hover:scale-110 transition-transform" /> Global Audit Logs
            </NavLink>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#030308] text-white font-sans selection:bg-cyan-500/40 selection:text-cyan-100">
      {/* Luxury Obsidian Glass Header */}
      <header className="bg-[#060913]/85 backdrop-blur-2xl border-b border-white/[0.07] px-4 sm:px-6 py-3 flex items-center justify-between sticky top-0 z-40 shadow-[0_12px_40px_rgba(0,0,0,0.75)]">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setOpen(true)}
            className="p-2.5 bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.07] text-white/75 hover:text-white rounded-xl transition-all shrink-0"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>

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
                Enterprise Portal
              </span>
            </div>
          </div>
        </div>

        {/* Center Role Navigation Pills */}
        <nav className="hidden xl:flex items-center gap-2 bg-white/[0.02] border border-white/[0.06] rounded-full px-2 py-1.5 overflow-x-auto max-w-3xl">
          {renderTopNav()}
        </nav>

        {/* Right Controls (No Light Mode Toggle) */}
        <div className="flex items-center gap-3 sm:gap-4 shrink-0">
          <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/[0.03] border border-white/[0.07] text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399]" />
            {user?.role}
          </div>

          <NotificationBell />

          <button
            onClick={() => setOpen(true)}
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-full text-black flex items-center justify-center font-black cursor-pointer shadow-[0_0_20px_rgba(34,211,238,0.25)] transition-all hover:scale-105 border border-cyan-400/40 overflow-hidden bg-gradient-to-br from-cyan-400 to-fuchsia-400 shrink-0"
            aria-label="Open profile drawer"
          >
            {profileImage ? (
              <img src={profileImage} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              initial
            )}
          </button>
        </div>
      </header>

      {/* Luxury Obsidian Slide-Over Sidebar */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/75 backdrop-blur-md z-40"
              onClick={() => setOpen(false)}
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 260, damping: 28 }}
              className="fixed inset-y-0 left-0 w-[285px] sm:w-80 bg-[#070A14]/95 backdrop-blur-3xl border-r border-white/[0.08] shadow-[20px_0_60px_rgba(0,0,0,0.9)] z-50 flex flex-col"
            >
              {/* Drawer Header */}
              <div className="p-5 sm:p-6 flex items-center justify-between border-b border-white/[0.07]">
                <div className="flex items-center gap-3 group">
                  <BrandLogo size="sm" />
                  <span className="font-black text-lg text-white tracking-tight">
                    H&P<span className="text-cyan-400">.</span>Solutions
                  </span>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="p-2 bg-white/[0.04] hover:bg-white/[0.1] rounded-full text-white/50 hover:text-white transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              {/* User Profile Card */}
              <div className="p-5">
                <div className="bg-white/[0.03] rounded-2xl p-4 border border-white/[0.08] relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-cyan-500/15 rounded-full blur-2xl transform translate-x-1/2 -translate-y-1/2" />
                  <div className="flex items-center gap-3.5 relative z-10">
                    <div className="w-12 h-12 shrink-0 rounded-full text-black flex items-center justify-center font-black text-lg border border-cyan-400/40 overflow-hidden bg-gradient-to-br from-cyan-400 to-fuchsia-400">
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
                    <div className="overflow-hidden">
                      <p className="font-extrabold text-white capitalize text-base leading-tight truncate">
                        {user?.name}
                      </p>
                      <span className="text-[10px] font-mono font-black uppercase tracking-widest text-cyan-300 bg-cyan-500/15 px-2.5 py-0.5 rounded-md mt-1.5 inline-block border border-cyan-500/30">
                        {user?.role}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation Links */}
              <div className="px-4 space-y-1.5 flex-1 overflow-y-auto pb-6">
                <p className="text-[10px] font-mono font-black text-white/30 uppercase tracking-[0.22em] ml-3 mb-2.5 mt-1">
                  Main Menu
                </p>

                {renderSidebarNav()}

                {userRole === "user" && (
                  <>
                    <div className="my-5 border-t border-white/[0.06] mx-3" />
                    <p className="text-[10px] font-mono font-black text-white/30 uppercase tracking-[0.22em] ml-3 mb-2.5">
                      Help & Support
                    </p>
                    <NavLink
                      to="/support"
                      onClick={() => setOpen(false)}
                      className={({ isActive }) =>
                        `${sidebarBase} justify-between ${isActive ? sidebarActive : sidebarInactive}`
                      }
                    >
                      <div className="flex items-center gap-3">
                        <MessageSquare
                          size={18}
                          className="group-hover:scale-110 transition-transform text-cyan-400"
                        />
                        AI Support Chat
                      </div>
                      <ChevronRight
                        size={16}
                        className="text-white/25 group-hover:translate-x-1 transition-transform"
                      />
                    </NavLink>
                  </>
                )}

                <div className="my-5 border-t border-white/[0.06] mx-3" />
                <p className="text-[10px] font-mono font-black text-white/30 uppercase tracking-[0.22em] ml-3 mb-2.5">
                  Account Settings
                </p>

                <NavLink
                  to="/profile"
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `${sidebarBase} justify-between ${isActive ? sidebarActive : sidebarInactive}`
                  }
                >
                  <div className="flex items-center gap-3">
                    <UserIcon size={18} className="group-hover:scale-110 transition-transform" />
                    Profile Overview
                  </div>
                  <ChevronRight
                    size={16}
                    className="text-white/25 group-hover:translate-x-1 transition-transform"
                  />
                </NavLink>

                {userRole !== "user" && (
                  <NavLink
                    to="/change-password"
                    onClick={() => setOpen(false)}
                    className={({ isActive }) =>
                      `${sidebarBase} justify-between ${isActive ? sidebarActive : sidebarInactive}`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <KeyRound size={18} className="group-hover:scale-110 transition-transform" />
                      Security
                    </div>
                    <ChevronRight
                      size={16}
                      className="text-white/25 group-hover:translate-x-1 transition-transform"
                    />
                  </NavLink>
                )}
              </div>

              {/* Secure Logout Footer */}
              <div className="w-full p-5 border-t border-white/[0.07] bg-black/40 mt-auto">
                <button
                  onClick={handleLogoutClick}
                  className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-rose-500/10 text-rose-400 font-black uppercase tracking-widest text-xs hover:bg-rose-500/20 hover:text-rose-300 transition-all border border-rose-500/25"
                >
                  <LogOut size={16} /> Secure Logout
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Seamless Full-Canvas Main Outlet */}
      <main className="flex-1 w-full bg-[#030308] overflow-x-hidden">
        <Outlet />
      </main>

      {userRole === "user" && <Chatbot />}
    </div>
  );
}