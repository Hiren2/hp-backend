import React, { useEffect, useState } from "react";
import api from "../utils/api";
import GlobalLoader from "../components/GlobalLoader";
import EmptyState from "../components/EmptyState";
import Toast from "../components/Toast";
import useToast from "../components/useToast";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Star,
  ShoppingCart,
  HeartOff,
  CheckCircle,
  ArrowRight,
  Heart,
  Sparkles,
  ArrowUpRight
} from "lucide-react";

// --- Mouse-Tracking Spotlight Glass Container ---
function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(244,63,94,0.16)"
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
        className="pointer-events-none absolute inset-0 transition-opacity duration-300 z-10"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(360px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-20 flex flex-col h-full">{children}</div>
    </div>
  );
}

export default function Wishlist() {
  const [wishlistServices, setWishlistServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const { toast, showToast } = useToast();
  const { addToCart, cart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetchWishlistDetails();
  }, []);

  const fetchWishlistDetails = async () => {
    try {
      const res = await api.get("/auth/wishlist");
      const allServicesRes = await api.get("/services");
      const allServices = allServicesRes.data || [];

      const wishlistIds = (res.data || []).map((item) =>
        typeof item === "object" ? item._id : item
      );
      const populatedWishlist = allServices.filter((s) =>
        wishlistIds.includes(s._id)
      );

      const servicesWithRealRatings = await Promise.all(
        populatedWishlist.map(async (service) => {
          try {
            const reviewRes = await api.get(`/reviews/service/${service._id}`);
            const reviews = reviewRes.data;
            if (reviews && reviews.length > 0) {
              const total = reviews.length;
              const avg = reviews.reduce((sum, r) => sum + r.rating, 0) / total;
              return { ...service, realAvgRating: avg, realTotalReviews: total };
            }
            return {
              ...service,
              realAvgRating: service.averageRating || 0,
              realTotalReviews: service.totalReviews || 0
            };
          } catch {
            return {
              ...service,
              realAvgRating: service.averageRating || 0,
              realTotalReviews: service.totalReviews || 0
            };
          }
        })
      );

      setWishlistServices(servicesWithRealRatings);
    } catch {
      console.error("Failed to load wishlist details");
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFromWishlist = async (serviceId) => {
    setWishlistServices((prev) => prev.filter((s) => s._id !== serviceId));
    showToast("Removed from wishlist", "info");

    try {
      await api.put("/auth/wishlist/toggle", { serviceId });
    } catch {
      fetchWishlistDetails();
      showToast("Failed to remove item", "error");
    }
  };

  const handleMoveToCart = async (service) => {
    addToCart({
      _id: service._id,
      name: service.name,
      price: service.price
    });

    showToast("Moved to cart", "success");
    setWishlistServices((prev) => prev.filter((s) => s._id !== service._id));

    try {
      await api.put("/auth/wishlist/toggle", { serviceId: service._id });
    } catch {
      console.warn("Failed to sync wishlist deletion in background.");
    }
  };

  const renderDynamicStars = (avgRating) => {
    const rating = avgRating || 0;
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(rating)) {
        stars.push(
          <Star
            key={i}
            size={13}
            fill="currentColor"
            className="text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]"
          />
        );
      } else if (i === Math.ceil(rating) && !Number.isInteger(rating)) {
        stars.push(
          <Star
            key={i}
            size={13}
            fill="currentColor"
            className="text-amber-400 opacity-45"
          />
        );
      } else {
        stars.push(<Star key={i} size={13} className="text-white/15" />);
      }
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030308] flex items-center justify-center">
        <GlobalLoader text="Loading your saved collection..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-rose-500/40 selection:text-rose-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Architectural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-rose-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-fuchsia-600/10 rounded-full blur-[160px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-16 space-y-7">
        {/* Luxury Obsidian Header Banner */}
        <SpotlightCard
          glowColor="rgba(244,63,94,0.2)"
          className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-9 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.8)]"
        >
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-rose-500 via-fuchsia-400 to-cyan-400" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/25 text-rose-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                <Sparkles size={12} /> Curated Collection
              </div>
              <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-rose-500/25 to-fuchsia-500/25 border border-rose-400/35 flex items-center justify-center shrink-0">
                  <Heart
                    size={22}
                    className="text-rose-400 fill-rose-400 drop-shadow-[0_0_10px_rgba(244,63,94,0.6)]"
                  />
                </span>
                SAVED{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-400 via-pink-200 to-fuchsia-400">
                  ITEMS.
                </span>
              </h1>
              <p className="text-white/50 mt-2 text-sm sm:text-base font-medium max-w-xl">
                Your handpicked enterprise services in one place. Move them to cart whenever you're ready.
              </p>
            </div>

            <div className="bg-rose-500/10 backdrop-blur-md px-5 py-3 rounded-2xl border border-rose-500/25 flex items-center gap-3 shrink-0 w-fit">
              <span className="text-2xl font-black text-white">
                {wishlistServices.length}
              </span>
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-rose-300">
                {wishlistServices.length === 1 ? "Item Saved" : "Items Saved"}
              </span>
            </div>
          </div>
        </SpotlightCard>

        {/* Empty State or Grid */}
        {wishlistServices.length === 0 ? (
          <div className="pt-8">
            <EmptyState
              title="Your Wishlist is Empty"
              description="Looks like you haven't saved any items yet. Browse our services and tap the heart icon to save them here."
            />
            <div className="flex justify-center mt-6">
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => navigate("/services")}
                className="bg-gradient-to-r from-rose-500 to-fuchsia-500 text-white px-8 py-3.5 rounded-full font-black text-xs uppercase tracking-widest flex items-center gap-2.5 shadow-[0_0_35px_rgba(244,63,94,0.35)] hover:shadow-[0_0_45px_rgba(244,63,94,0.55)] transition-all"
              >
                Browse Marketplace <ArrowRight size={16} />
              </motion.button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-2">
            <AnimatePresence mode="popLayout">
              {wishlistServices.map((service, index) => {
                const exists = cart.find((s) => s._id === service._id);
                const avgRating = service.realAvgRating || 0;
                const encodedName = encodeURIComponent(service.name || "Service");
                const smartPlaceholder = `https://placehold.co/600x400/0B101D/FB7185?text=${encodedName}`;
                const imageSrc = service.image || smartPlaceholder;

                return (
                  <motion.div
                    layout
                    initial={{ opacity: 0, y: 20, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.88, y: -10 }}
                    transition={{ duration: 0.35, delay: (index % 8) * 0.04 }}
                    key={service._id}
                    className="h-full"
                  >
                    <SpotlightCard
                      glowColor="rgba(244,63,94,0.16)"
                      className="h-full bg-[#080B14]/90 backdrop-blur-2xl rounded-3xl border border-white/[0.08] hover:border-rose-400/40 hover:-translate-y-1.5 shadow-[0_15px_45px_rgba(0,0,0,0.6)] group"
                    >
                      {/* Dark Luxury Image Stage */}
                      <div
                        className="relative h-52 overflow-hidden bg-[#0B101D] flex items-center justify-center p-5 cursor-pointer border-b border-white/[0.06]"
                        onClick={() => navigate(`/services/${service._id}`)}
                      >
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(244,63,94,0.08),transparent_70%)] pointer-events-none" />

                        {/* Remove from Wishlist Button */}
                        <motion.button
                          whileTap={{ scale: 0.85 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRemoveFromWishlist(service._id);
                          }}
                          className="absolute top-3.5 right-3.5 z-30 p-2.5 bg-black/60 hover:bg-rose-500/20 backdrop-blur-md rounded-full border border-white/10 hover:border-rose-400/50 shadow-lg transition-all group/btn"
                          title="Remove from wishlist"
                        >
                          <HeartOff
                            size={16}
                            className="text-rose-400 group-hover/btn:text-rose-300 transition-colors"
                          />
                        </motion.button>

                        <img
                          src={imageSrc}
                          alt={service.name}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = smartPlaceholder;
                          }}
                          className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700 ease-out rounded-xl"
                        />

                        {/* Hover Quick Move Overlay */}
                        <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px] z-20">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (!exists) handleMoveToCart(service);
                              else navigate("/cart");
                            }}
                            className={`font-black uppercase tracking-wider px-5 py-2.5 rounded-full transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-2 text-xs shadow-2xl ${
                              exists
                                ? "bg-emerald-400 text-black"
                                : "bg-white text-black hover:bg-rose-400 hover:text-white"
                            }`}
                          >
                            {exists ? (
                              <>
                                <CheckCircle size={15} /> In Cart
                              </>
                            ) : (
                              <>
                                <ShoppingCart size={15} /> Move to Cart
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Card Details */}
                      <div className="p-5 flex flex-col flex-1">
                        <div
                          className="flex-1 cursor-pointer"
                          onClick={() => navigate(`/services/${service._id}`)}
                        >
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h2 className="text-lg font-black text-white group-hover:text-rose-300 transition-colors line-clamp-1 tracking-tight">
                              {service.name}
                            </h2>
                            <ArrowUpRight
                              size={16}
                              className="text-white/25 group-hover:text-rose-400 shrink-0 mt-1 transition-colors"
                            />
                          </div>

                          <div className="flex items-center gap-1.5 mb-3">
                            <div className="flex gap-0.5">
                              {renderDynamicStars(avgRating)}
                            </div>
                            <span className="text-xs font-mono font-bold text-white/85">
                              {avgRating > 0 ? avgRating.toFixed(1) : "NEW"}
                            </span>
                          </div>

                          <p className="text-white/45 text-xs leading-relaxed line-clamp-2 mb-5 font-medium">
                            {service.description ||
                              "Enterprise-grade service designed to deliver reliable solutions."}
                          </p>
                        </div>

                        {/* Price & Move to Cart Footer */}
                        <div className="mt-auto pt-4 border-t border-white/[0.07] flex items-center justify-between gap-3">
                          <div>
                            <span className="text-[9px] font-mono font-bold text-white/35 uppercase tracking-[0.2em] block mb-0.5">
                              Investment
                            </span>
                            <div className="flex items-baseline gap-0.5">
                              <span className="text-sm font-bold text-rose-400">₹</span>
                              <span className="text-2xl font-black text-white tracking-tight">
                                {service.price}
                              </span>
                            </div>
                          </div>

                          <motion.button
                            whileTap={{ scale: 0.94 }}
                            disabled={exists}
                            onClick={() => handleMoveToCart(service)}
                            className={`px-4 py-2.5 flex items-center justify-center gap-1.5 rounded-xl font-black uppercase tracking-wider transition-all duration-300 text-[11px] border ${
                              exists
                                ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 cursor-not-allowed"
                                : "bg-white/[0.05] text-white hover:bg-gradient-to-r hover:from-rose-500 hover:to-fuchsia-500 hover:border-transparent border-white/15 shadow-[0_0_20px_rgba(244,63,94,0.12)]"
                            }`}
                          >
                            {exists ? (
                              <>
                                <CheckCircle size={14} /> Added
                              </>
                            ) : (
                              "Move to Cart"
                            )}
                          </motion.button>
                        </div>
                      </div>
                    </SpotlightCard>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}