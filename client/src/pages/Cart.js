import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingBag,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Receipt,
  ShoppingCart,
  Sparkles,
  Truck,
  CheckCircle2
} from "lucide-react";
import { useCart } from "../context/CartContext";

// --- Mouse-Tracking Spotlight Glass Container ---
function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(34,211,238,0.15)"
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

export default function Cart() {
  const { cart, removeFromCart } = useCart();
  const navigate = useNavigate();

  const subtotal = cart.reduce((sum, i) => sum + i.price, 0);
  const tax = subtotal > 0 ? Math.round(subtotal * 0.18) : 0;
  const delivery = subtotal === 0 ? 0 : subtotal > 1000 ? 0 : 49;
  const total = subtotal + tax + delivery;

  const freeDeliveryThreshold = 1000;
  const amountForFreeDelivery = Math.max(0, freeDeliveryThreshold - subtotal);
  const deliveryProgress = Math.min(100, (subtotal / freeDeliveryThreshold) * 100);

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
      {/* Subtle Ambient Background Orbs & Architectural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-fuchsia-600/10 rounded-full blur-[160px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-16 space-y-7">
        {/* Luxury Obsidian Header */}
        <SpotlightCard
          glowColor="rgba(34,211,238,0.18)"
          className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-9 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.8)]"
        >
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                <Sparkles size={12} /> Checkout Bag
              </div>
              <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-fuchsia-500/20 border border-cyan-400/35 flex items-center justify-center shrink-0">
                  <ShoppingCart size={22} className="text-cyan-300" />
                </span>
                YOUR{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400">
                  CART.
                </span>
              </h1>
              <p className="text-white/50 mt-2 text-sm sm:text-base font-medium">
                Review your selected enterprise services before proceeding to encrypted checkout.
              </p>
            </div>

            <div className="bg-cyan-500/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-cyan-500/25 flex items-center gap-3 shrink-0 w-fit">
              <span className="text-2xl font-black text-white">{cart.length}</span>
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-cyan-300">
                {cart.length === 1 ? "Service" : "Services"}
              </span>
            </div>
          </div>
        </SpotlightCard>

        {/* Main 2-Column Layout */}
        <div className="grid lg:grid-cols-3 gap-6 items-start">
          {/* Left: Selected Services */}
          <SpotlightCard
            glowColor="rgba(34,211,238,0.12)"
            className="lg:col-span-2 bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl"
          >
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/[0.07]">
              <h2 className="text-base font-black uppercase tracking-wider text-white flex items-center gap-2.5">
                <span className="p-2 bg-cyan-500/10 border border-cyan-500/25 rounded-xl text-cyan-400">
                  <ShoppingBag size={16} />
                </span>
                Selected Services
              </h2>
              <span className="bg-white/[0.04] border border-white/10 text-cyan-300 px-3 py-1 rounded-lg text-[11px] font-mono font-bold">
                {cart.length} ITEM(S)
              </span>
            </div>

            {/* Free Delivery Progress Bar */}
            {cart.length > 0 && (
              <div className="mb-6 p-4 rounded-2xl bg-white/[0.025] border border-white/[0.07]">
                <div className="flex items-center justify-between text-xs font-bold mb-2">
                  {amountForFreeDelivery > 0 ? (
                    <span className="text-white/75 flex items-center gap-2">
                      <Truck size={15} className="text-cyan-400" />
                      Add <span className="text-cyan-300 font-black">₹{amountForFreeDelivery}</span> more for{" "}
                      <span className="text-emerald-400">Free Priority Delivery</span>
                    </span>
                  ) : (
                    <span className="text-emerald-300 flex items-center gap-2">
                      <CheckCircle2 size={15} className="text-emerald-400" />
                      Free Priority Delivery Unlocked!
                    </span>
                  )}
                  <span className="font-mono text-[11px] text-white/45">
                    {Math.round(deliveryProgress)}%
                  </span>
                </div>
                <div className="w-full h-2 bg-white/[0.06] rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${deliveryProgress}%` }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    className={`h-full rounded-full ${
                      amountForFreeDelivery === 0
                        ? "bg-gradient-to-r from-emerald-400 to-cyan-400 shadow-[0_0_12px_rgba(52,211,153,0.5)]"
                        : "bg-gradient-to-r from-cyan-400 to-fuchsia-400"
                    }`}
                  />
                </div>
              </div>
            )}

            {cart.length === 0 ? (
              <div className="text-center py-16 px-4">
                <div className="w-20 h-20 bg-white/[0.03] rounded-3xl flex items-center justify-center mx-auto mb-5 border border-white/10">
                  <ShoppingCart size={34} className="text-white/25" />
                </div>
                <h3 className="text-xl font-black text-white mb-2 tracking-tight">
                  Your cart is empty
                </h3>
                <p className="text-white/45 text-sm mb-7 max-w-sm mx-auto font-medium">
                  Looks like you haven't added any services yet. Explore our enterprise marketplace to get started.
                </p>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center gap-2.5 bg-gradient-to-r from-cyan-400 to-fuchsia-400 text-black px-7 py-3.5 rounded-full text-xs font-black uppercase tracking-widest hover:shadow-[0_0_35px_rgba(34,211,238,0.4)] transition-all"
                >
                  Browse Services <ArrowRight size={15} />
                </Link>
              </div>
            ) : (
              <div className="space-y-3.5">
                <AnimatePresence mode="popLayout">
                  {cart.map((item) => (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: -30, scale: 0.96 }}
                      transition={{ duration: 0.25 }}
                      key={item._id}
                      className="flex items-center justify-between gap-4 p-4 sm:p-5 bg-white/[0.025] border border-white/[0.08] rounded-2xl hover:bg-white/[0.045] hover:border-cyan-400/35 transition-all duration-300 group"
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-black text-white group-hover:text-cyan-300 transition-colors text-base sm:text-lg truncate">
                          {item.name}
                        </span>
                        <span className="text-[11px] font-mono text-white/40 uppercase tracking-wider mt-1">
                          Enterprise Standard Plan
                        </span>
                      </div>

                      <div className="flex items-center gap-4 sm:gap-6 shrink-0">
                        <div className="flex items-baseline gap-0.5">
                          <span className="text-xs font-bold text-cyan-400">₹</span>
                          <span className="font-black text-white text-xl tracking-tight">
                            {item.price}
                          </span>
                        </div>
                        <motion.button
                          whileTap={{ scale: 0.88 }}
                          onClick={() => removeFromCart && removeFromCart(item._id)}
                          className="p-2.5 text-white/40 hover:text-rose-400 hover:bg-rose-500/15 border border-transparent hover:border-rose-500/30 rounded-xl transition-all"
                          title="Remove from cart"
                        >
                          <Trash2 size={17} />
                        </motion.button>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </SpotlightCard>

          {/* Right: Sticky Price Summary */}
          <SpotlightCard
            glowColor="rgba(217,70,239,0.14)"
            className="bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[1.75rem] border border-white/[0.08] shadow-xl h-fit lg:sticky lg:top-24"
          >
            <h2 className="text-base font-black uppercase tracking-wider text-white mb-6 flex items-center gap-2.5 pb-4 border-b border-white/[0.07]">
              <span className="p-2 bg-fuchsia-500/10 border border-fuchsia-500/25 rounded-xl text-fuchsia-400">
                <Receipt size={16} />
              </span>
              Price Summary
            </h2>

            {cart.length === 0 ? (
              <p className="text-white/35 text-sm text-center py-8 font-medium">
                Add services to your cart to calculate the breakdown.
              </p>
            ) : (
              <>
                <div className="space-y-4 text-sm font-medium text-white/60">
                  <Row label="Subtotal" value={subtotal} />
                  <Row label="GST / Tax (18%)" value={tax} />
                  <Row
                    label="Delivery Option"
                    value={
                      delivery === 0 ? (
                        <span className="text-emerald-400 font-mono font-black uppercase text-xs bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 rounded-md">
                          Free
                        </span>
                      ) : (
                        delivery
                      )
                    }
                  />

                  <div className="border-t border-white/[0.08] mt-5 pt-5 flex justify-between items-center">
                    <span className="text-sm font-black uppercase tracking-wider text-white">
                      Total Amount
                    </span>
                    <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-400 tracking-tighter">
                      ₹{total}
                    </span>
                  </div>
                </div>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => navigate("/checkout")}
                  className="w-full mt-8 flex items-center justify-center gap-2.5 bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 text-black py-4 rounded-2xl font-black text-xs uppercase tracking-widest shadow-[0_0_35px_rgba(34,211,238,0.3)] hover:shadow-[0_0_50px_rgba(217,70,239,0.45)] transition-all"
                >
                  Proceed to Payment <ArrowRight size={16} />
                </motion.button>

                <div className="mt-5 flex items-center justify-center gap-2 text-white/40 text-[11px] font-mono font-bold uppercase tracking-wider">
                  <ShieldCheck size={14} className="text-emerald-400" />
                  256-Bit Encrypted Checkout
                </div>
              </>
            )}
          </SpotlightCard>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex justify-between items-center">
      <span>{label}</span>
      <span className="font-bold text-white">
        {typeof value === "number" ? `₹${value}` : value}
      </span>
    </div>
  );
}