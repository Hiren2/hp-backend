import React, { useEffect, useState } from "react";
import api from "../utils/api";
import GlobalLoader from "../components/GlobalLoader";
import EmptyState from "../components/EmptyState";
import Toast from "../components/Toast";
import useToast from "../components/useToast";
import { useCart } from "../context/CartContext";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/effect-fade";
import "swiper/css/pagination";

import {
  Star,
  ShoppingCart,
  Search,
  Filter,
  CheckCircle,
  Heart,
  Zap,
  Users,
  Sparkles,
  Copy,
  Check,
  ArrowUpRight,
  Layers
} from "lucide-react";

// --- Mouse-Tracking Spotlight Glass Container ---
function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(34,211,238,0.16)"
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

export default function Services() {
  const [services, setServices] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [loading, setLoading] = useState(true);

  const [wishlist, setWishlist] = useState([]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("");
  const [copiedCode, setCopiedCode] = useState(false);

  const { toast, showToast } = useToast();
  const { addToCart, cart } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    fetchServices();
    fetchWishlist();
  }, []);

  useEffect(() => {
    let data = [...services];

    if (search) {
      data = data.filter((s) =>
        s.name.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (sort === "priceLow") {
      data.sort((a, b) => a.price - b.price);
    }
    if (sort === "priceHigh") {
      data.sort((a, b) => b.price - a.price);
    }
    if (sort === "rating") {
      data.sort((a, b) => (b.realAvgRating || 0) - (a.realAvgRating || 0));
    }

    setFiltered(data);
  }, [search, sort, services]);

  const fetchServices = async () => {
    try {
      const res = await api.get("/services");
      let data = res.data || [];

      const servicesWithRealRatings = await Promise.all(
        data.map(async (service) => {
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

      setServices(servicesWithRealRatings);
      setFiltered(servicesWithRealRatings);
    } catch {
      setServices([]);
      setFiltered([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchWishlist = async () => {
    try {
      const res = await api.get("/auth/wishlist");
      const wishlistIds = res.data.map((item) => item._id || item);
      setWishlist(wishlistIds);
    } catch {
      console.error("Failed to load wishlist");
    }
  };

  const handleToggleWishlist = async (serviceId) => {
    const isWished = wishlist.includes(serviceId);
    if (isWished) {
      setWishlist((prev) => prev.filter((id) => id !== serviceId));
      showToast("Removed from wishlist", "info");
    } else {
      setWishlist((prev) => [...prev, serviceId]);
      showToast("Saved to wishlist", "success");
    }

    try {
      await api.put("/auth/wishlist/toggle", { serviceId });
    } catch {
      fetchWishlist();
      showToast("Failed to sync wishlist", "error");
    }
  };

  const handleAddToCart = (service) => {
    addToCart({
      _id: service._id,
      name: service.name,
      price: service.price
    });
    showToast("Added to cart", "success");
  };

  const handleCopyPromo = () => {
    navigator.clipboard.writeText("SERV5");
    setCopiedCode(true);
    showToast("Promo code SERV5 copied!", "success");
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const defaultDescription =
    "Enterprise-grade service engineered to deliver reliable, high-velocity solutions for modern business operations.";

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
        <GlobalLoader text="Loading enterprise catalog..." />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Architectural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-fuchsia-600/10 rounded-full blur-[160px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-16 space-y-7">
        {/* Luxury Hero Banner Swiper */}
        <div className="w-full h-[260px] sm:h-[310px] rounded-[2rem] overflow-hidden border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.85)] relative bg-[#080B14]">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 z-30" />

          <Swiper
            modules={[Autoplay, EffectFade, Pagination]}
            effect="fade"
            autoplay={{ delay: 4500, disableOnInteraction: false }}
            pagination={{ clickable: true }}
            className="w-full h-full services-swiper"
          >
            {/* Slide 1: Enterprise Catalog */}
            <SwiperSlide>
              <div className="relative w-full h-full bg-gradient-to-br from-[#0B1224] via-[#080B14] to-[#13091F] flex items-center px-7 sm:px-14 overflow-hidden">
                <div className="absolute right-[-10%] top-[-20%] w-[360px] h-[360px] bg-cyan-500/15 rounded-full blur-[90px] pointer-events-none" />
                <div className="absolute bottom-[-20%] left-[20%] w-[260px] h-[260px] bg-fuchsia-500/10 rounded-full blur-[80px] pointer-events-none" />

                <div className="relative z-10 max-w-xl">
                  <span className="inline-flex items-center gap-2 px-3.5 py-1 bg-cyan-500/10 text-cyan-300 text-[10px] font-mono font-black uppercase tracking-[0.25em] rounded-full mb-4 border border-cyan-400/30">
                    <Sparkles size={12} /> Premium Marketplace
                  </span>
                  <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter leading-[1.02] mb-3">
                    ELEVATE YOUR{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400">
                      BUSINESS.
                    </span>
                  </h2>
                  <p className="text-white/55 font-medium text-xs sm:text-base max-w-md leading-relaxed">
                    Discover curated enterprise IT products and high-velocity services engineered for modern scale.
                  </p>
                </div>
              </div>
            </SwiperSlide>

            {/* Slide 2: Flash Sale with 1-Click Copy Code */}
            <SwiperSlide>
              <div className="relative w-full h-full bg-gradient-to-br from-[#170922] via-[#080B14] to-[#081524] flex items-center px-7 sm:px-14 overflow-hidden">
                <div className="absolute top-[-15%] right-[5%] w-[320px] h-[320px] bg-fuchsia-500/20 rounded-full blur-[90px] pointer-events-none" />

                <div className="relative z-10 max-w-xl">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1 bg-fuchsia-500/15 text-fuchsia-300 text-[10px] font-mono font-black uppercase tracking-[0.25em] rounded-full mb-4 border border-fuchsia-400/35">
                    <Zap size={12} fill="currentColor" /> Flash Sale Live
                  </div>
                  <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tighter leading-[1.02] mb-3">
                    INSTANT{" "}
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-fuchsia-400 via-amber-200 to-cyan-300">
                      5% PRIVILEGE.
                    </span>
                  </h2>
                  <div className="flex flex-wrap items-center gap-3 mt-4">
                    <p className="text-white/60 font-medium text-xs sm:text-sm">
                      Apply exclusive code at checkout:
                    </p>
                    <button
                      onClick={handleCopyPromo}
                      className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-fuchsia-400/40 text-xs font-mono font-black tracking-widest text-white transition-all active:scale-95"
                    >
                      SERV5
                      {copiedCode ? (
                        <Check size={14} className="text-emerald-400" />
                      ) : (
                        <Copy size={14} className="text-fuchsia-300" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          </Swiper>
        </div>

        {/* Sticky Obsidian Glass Search & Sort Bar */}
        <div className="bg-[#080B14]/85 backdrop-blur-2xl p-4 rounded-2xl border border-white/[0.09] shadow-[0_15px_50px_rgba(0,0,0,0.65)] flex flex-col md:flex-row gap-4 items-center justify-between sticky top-20 z-30">
          <div className="relative w-full md:w-1/2 group">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
            />
            <input
              placeholder="Search enterprise services..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-black/50 border border-white/10 pl-11 pr-4 py-3 rounded-xl focus:bg-black/80 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-semibold text-white placeholder-white/30"
            />
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <div className="hidden lg:flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.07] text-[11px] font-mono font-bold text-white/50">
              <Layers size={14} className="text-cyan-400" />
              {filtered.length} Available
            </div>

            <div className="p-3 bg-white/[0.04] rounded-xl border border-white/10 text-cyan-400 hidden sm:block">
              <Filter size={16} />
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-full md:w-56 bg-black/60 border border-white/10 px-4 py-3 rounded-xl focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-bold text-white cursor-pointer [color-scheme:dark]"
            >
              <option value="">Sort by Relevance</option>
              <option value="priceLow">Price: Low to High</option>
              <option value="priceHigh">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="pt-6">
            <EmptyState
              title="No services found"
              description="Try adjusting your search terms or filters to find what you're looking for."
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 pt-2">
            {filtered.map((service, index) => {
              const exists = cart.find((s) => s._id === service._id);
              const isWished = wishlist.includes(service._id);

              const encodedName = encodeURIComponent(service.name || "Service");
              const smartPlaceholder = `https://placehold.co/600x400/0B101D/22D3EE?text=${encodedName}`;
              const imageSrc = service.image || smartPlaceholder;

              const avgRating = service.realAvgRating || 0;
              const totalUsers = service.realTotalReviews || 0;

              return (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: (index % 8) * 0.05 }}
                  key={service._id}
                  className="h-full"
                >
                  <SpotlightCard
                    glowColor="rgba(34,211,238,0.16)"
                    className="h-full bg-[#080B14]/90 backdrop-blur-2xl rounded-3xl border border-white/[0.08] hover:border-cyan-400/40 hover:-translate-y-1.5 shadow-[0_15px_45px_rgba(0,0,0,0.6)] group"
                  >
                    {/* Dark Luxury Image Stage */}
                    <div
                      className="relative h-52 overflow-hidden bg-[#0B101D] flex items-center justify-center p-5 cursor-pointer border-b border-white/[0.06]"
                      onClick={() => navigate(`/services/${service._id}`)}
                    >
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,211,238,0.08),transparent_70%)] pointer-events-none" />

                      {/* Wishlist Heart */}
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleWishlist(service._id);
                        }}
                        className="absolute top-3.5 right-3.5 z-30 p-2.5 bg-black/60 hover:bg-black/90 backdrop-blur-md rounded-full border border-white/10 shadow-lg transition-all"
                        title={isWished ? "Remove from wishlist" : "Save for later"}
                      >
                        <Heart
                          size={16}
                          className={`transition-colors duration-300 ${
                            isWished
                              ? "text-rose-500 fill-rose-500 drop-shadow-[0_0_8px_#f43f5e]"
                              : "text-white/50 hover:text-white"
                          }`}
                        />
                      </motion.button>

                      {/* Bestseller Badge */}
                      {index === 0 && (
                        <div className="absolute top-3.5 left-3.5 z-20">
                          <span className="bg-gradient-to-r from-amber-400 to-rose-500 text-black text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded-lg shadow-[0_0_20px_rgba(251,191,36,0.4)] flex items-center gap-1">
                            <Zap size={10} fill="currentColor" /> Bestseller
                          </span>
                        </div>
                      )}

                      <img
                        src={imageSrc}
                        alt={service.name}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = smartPlaceholder;
                        }}
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700 ease-out rounded-xl"
                      />

                      {/* Hover Quick Action Overlay */}
                      <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center backdrop-blur-[2px] z-20">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!exists) handleAddToCart(service);
                            else navigate("/cart");
                          }}
                          className={`font-black uppercase tracking-wider px-5 py-2.5 rounded-full transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 flex items-center gap-2 text-xs shadow-2xl ${
                            exists
                              ? "bg-emerald-400 text-black"
                              : "bg-white text-black hover:bg-cyan-300"
                          }`}
                        >
                          {exists ? (
                            <>
                              <CheckCircle size={15} /> In Cart
                            </>
                          ) : (
                            <>
                              <ShoppingCart size={15} /> Quick Add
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
                          <h2 className="text-lg font-black text-white group-hover:text-cyan-300 transition-colors line-clamp-1 tracking-tight">
                            {service.name}
                          </h2>
                          <ArrowUpRight
                            size={16}
                            className="text-white/25 group-hover:text-cyan-400 shrink-0 mt-1 transition-colors"
                          />
                        </div>

                        {/* Dynamic Star Rating */}
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-1.5">
                            <div className="flex gap-0.5">
                              {renderDynamicStars(avgRating)}
                            </div>
                            <span className="text-xs font-mono font-bold text-white/85">
                              {avgRating > 0 ? avgRating.toFixed(1) : "NEW"}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-[10px] font-mono font-bold text-white/35">
                            <Users size={11} />
                            {totalUsers > 0 ? `${totalUsers}` : "0"}
                          </div>
                        </div>

                        <p className="text-white/45 text-xs leading-relaxed line-clamp-2 mb-5 font-medium">
                          {service.description || defaultDescription}
                        </p>
                      </div>

                      {/* Price & Cart Footer */}
                      <div className="mt-auto pt-4 border-t border-white/[0.07] flex items-center justify-between">
                        <div>
                          <span className="text-[9px] font-mono font-bold text-white/35 uppercase tracking-[0.2em] block mb-0.5">
                            Investment
                          </span>
                          <div className="flex items-baseline gap-0.5">
                            <span className="text-sm font-bold text-cyan-400">₹</span>
                            <span className="text-2xl font-black text-white tracking-tight">
                              {service.price}
                            </span>
                          </div>
                        </div>

                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          disabled={exists}
                          onClick={() => handleAddToCart(service)}
                          className={`w-11 h-11 flex items-center justify-center rounded-xl transition-all duration-300 border ${
                            exists
                              ? "bg-emerald-500/15 text-emerald-300 border-emerald-500/30 cursor-not-allowed"
                              : "bg-white/[0.05] text-white hover:bg-gradient-to-r hover:from-cyan-400 hover:to-fuchsia-400 hover:text-black border-white/15 hover:border-transparent shadow-[0_0_20px_rgba(34,211,238,0.1)]"
                          }`}
                        >
                          {exists ? (
                            <CheckCircle size={18} />
                          ) : (
                            <ShoppingCart size={18} />
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* Custom Pagination Styling for Services Banner */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .services-swiper .swiper-pagination-bullet { background: rgba(255,255,255,0.3); width: 24px; height: 3px; border-radius: 999px; transition: all 0.3s; }
        .services-swiper .swiper-pagination-bullet-active { background: #22d3ee; width: 40px; box-shadow: 0 0 12px #22d3ee; }
      `
        }}
      />
    </div>
  );
}