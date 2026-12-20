import React, { Component, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation
} from "react-router-dom";
import { MotionConfig } from "framer-motion";
import { AlertTriangle, RotateCcw, Home as HomeIcon } from "lucide-react";

import { DomainProvider } from "./context/DomainContext";
import Layout from "./components/Layout";
import Chatbot from "./components/Chatbot";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

import Home from "./pages/Home";

import Dashboard from "./pages/Dashboard";
import Services from "./pages/Services";
import ServiceDetail from "./pages/ServiceDetail";
import MyOrders from "./pages/MyOrders";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Profile from "./pages/Profile";
import Support from "./pages/Support";
import Wishlist from "./pages/Wishlist";
import ChangePassword from "./pages/ChangePassword";

import AdminServices from "./pages/AdminServices";
import AdminManagers from "./pages/AdminManagers";
import AdminStats from "./pages/AdminStats";
import AdminOrderHistory from "./pages/AdminOrderHistory";
import SystemActivity from "./pages/SystemActivity";
import AdminReviews from "./pages/AdminReviews";

import ManagerDashboard from "./pages/ManagerDashboard";
import ManagerOrders from "./pages/ManagerOrders";

import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import SuperAdminAuditLogs from "./pages/SuperAdminAuditLogs";
import SuperAdminManageAdmins from "./pages/SuperAdminManageAdmins";

import { getUser } from "./utils/auth";

// --- Top-Level React Error Boundary (Prevents White-Screen Crashes) ---
class AppErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("H&P Runtime Boundary Caught:", error, info?.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#030308] text-white flex items-center justify-center p-6 font-sans antialiased">
          <div className="w-full max-w-md bg-[#080B14]/95 border border-white/[0.1] rounded-[2rem] p-8 text-center shadow-[0_30px_90px_rgba(0,0,0,0.85)] relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-400" />

            <div className="w-14 h-14 mx-auto mb-5 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center text-rose-400">
              <AlertTriangle size={28} />
            </div>

            <p className="text-[10px] font-mono font-bold uppercase tracking-[0.25em] text-rose-300 mb-2">
              System Recovery Guard
            </p>
            <h1 className="text-2xl font-black tracking-tight text-white mb-2">
              Something went off-track
            </h1>
            <p className="text-sm text-white/55 leading-relaxed mb-7">
              An unexpected UI error occurred. Your session and data remain safe—reload the view or return home.
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="flex-1 py-3 px-5 rounded-xl bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-cyan-300 transition-colors inline-flex items-center justify-center gap-2"
              >
                <RotateCcw size={15} /> Reload Portal
              </button>
              <button
                type="button"
                onClick={() => window.location.assign("/")}
                className="flex-1 py-3 px-5 rounded-xl bg-white/[0.06] border border-white/15 text-white font-bold text-xs uppercase tracking-widest hover:bg-white/[0.12] transition-colors inline-flex items-center justify-center gap-2"
              >
                <HomeIcon size={15} /> Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// --- Auto Scroll To Top On Route Navigation ---
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname]);

  return null;
}

// --- Role Home Resolver ---
const getRoleHome = (role) => {
  if (role === "superadmin") return "/superadmin/dashboard";
  if (role === "admin") return "/admin/dashboard";
  if (role === "manager") return "/manager/dashboard";
  return "/dashboard";
};

// --- Auth & RBAC Route Guards ---
const RequireAuth = ({ children }) => {
  const user = getUser();
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

const RequireRole = ({ role, children }) => {
  const user = getUser();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== role) {
    return <Navigate to={getRoleHome(user.role)} replace />;
  }
  return children;
};

export default function App() {
  // Multi-Tab Instant Sync Logic (with clean unmount listener removal)
  useEffect(() => {
    const handleStorageSync = (e) => {
      if (
        e.key === "token" ||
        e.key === "user" ||
        e.key === "app_logout" ||
        e.key === "logout"
      ) {
        if (!window.location.pathname.includes("/login")) {
          window.location.reload();
        }
      }
    };

    window.addEventListener("storage", handleStorageSync);
    return () => window.removeEventListener("storage", handleStorageSync);
  }, []);

  // Silent Render Backend Pre-Warmer (Wakes up server once per session on root health route)
  useEffect(() => {
    if (sessionStorage.getItem("hp_server_warmed")) return;
    sessionStorage.setItem("hp_server_warmed", "1");

    fetch("https://hp-backend-ec7x.onrender.com/", {
      method: "GET",
      keepalive: true
    }).catch(() => {});
  }, []);

  return (
    <AppErrorBoundary>
      <DomainProvider>
        <MotionConfig reducedMotion="user">
          <Router>
            <ScrollToTop />
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />

              {/* Protected Application Shell */}
              <Route
                element={
                  <RequireAuth>
                    <Layout />
                    <Chatbot />
                  </RequireAuth>
                }
              >
                {/* Customer Routes */}
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/services" element={<Services />} />
                <Route path="/services/:id" element={<ServiceDetail />} />
                <Route path="/my-orders" element={<MyOrders />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/wishlist" element={<Wishlist />} />
                <Route path="/support" element={<Support />} />
                <Route path="/change-password" element={<ChangePassword />} />

                {/* Manager Routes */}
                <Route
                  path="/manager/dashboard"
                  element={
                    <RequireRole role="manager">
                      <ManagerDashboard />
                    </RequireRole>
                  }
                />
                <Route
                  path="/manager/orders"
                  element={
                    <RequireRole role="manager">
                      <ManagerOrders />
                    </RequireRole>
                  }
                />

                {/* Admin Routes (Business Level) */}
                <Route
                  path="/admin/dashboard"
                  element={
                    <RequireRole role="admin">
                      <AdminStats />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/services"
                  element={
                    <RequireRole role="admin">
                      <AdminServices />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/managers"
                  element={
                    <RequireRole role="admin">
                      <AdminManagers />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/orders"
                  element={
                    <RequireRole role="admin">
                      <AdminOrderHistory />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/system-activity"
                  element={
                    <RequireRole role="admin">
                      <SystemActivity />
                    </RequireRole>
                  }
                />
                <Route
                  path="/admin/reviews"
                  element={
                    <RequireRole role="admin">
                      <AdminReviews />
                    </RequireRole>
                  }
                />

                {/* Super Admin Routes (System Level) */}
                <Route
                  path="/superadmin/dashboard"
                  element={
                    <RequireRole role="superadmin">
                      <SuperAdminDashboard />
                    </RequireRole>
                  }
                />
                <Route
                  path="/superadmin/manage-roles"
                  element={
                    <RequireRole role="superadmin">
                      <SuperAdminManageAdmins />
                    </RequireRole>
                  }
                />
                <Route
                  path="/superadmin/audit-logs"
                  element={
                    <RequireRole role="superadmin">
                      <SuperAdminAuditLogs />
                    </RequireRole>
                  }
                />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Router>
        </MotionConfig>
      </DomainProvider>
    </AppErrorBoundary>
  );
}