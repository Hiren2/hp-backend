import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../utils/api";
import {
  Star,
  ShieldCheck,
  Clock,
  Zap,
  MessageSquare,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Heart,
  Sparkles
} from "lucide-react";
import GlobalLoader from "../components/GlobalLoader";
import Toast from "../components/Toast";
import useToast from "../components/useToast";
import { useCart } from "../context/CartContext";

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
          background: `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export default function ServiceDetail() {
  const params = useParams();
  const navigate = useNavigate();

  const id =
    params.id || params.serviceId || window.location.pathname.split("/").pop();

  const { toast, showToast } = useToast();
  const { addToCart, cart } = useCart() || { cart: [], addToCart: () => {} };

  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [relatedServices, setRelatedServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isWished, setIsWished] = useState(false);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (!id) {
      setLoading(false);
      return;
    }

    const fetchAllDetails = async () => {
      setLoading(true);
      try {
        const resService = await api.get("/services");
        const found = resService.data.find((s) => String(s._id) === String(id));
        setService(found);

        const resReviews = await api.get(`/reviews/service/${id}`);
        setReviews(resReviews.data || []);

        const resRelated = await api.get(`/services/${id}/related`);
        setRelatedServices(resRelated.data || []);

        try {
          const resWishlist = await api.get("/auth/wishlist");
          const wishIds = resWishlist.data.map((item) =>
            String(item._id || item)
          );
          setIsWished(wishIds.includes(String(id)));
        } catch {
          console.warn(
            "Could not load wishlist data. User might not be logged in."
          );
        }
      } catch (err) {
        console.error("Error loading service details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAllDetails();
  }, [id]);

  const handleAddToCart = () => {
    if (!service) return;
    addToCart({
      _id: service._id,
      name: service.name,
      price: service.price
    });
    showToast("Added to cart", "success");
  };

  const handleToggleWishlist = async () => {
    const previousState = isWished;
    setIsWished(!isWished);

    if (!isWished) {
      showToast("Saved to wishlist", "success");
    } else {
      showToast("Removed from wishlist", "info");
    }

    try {
      await api.put("/auth/wishlist/toggle", { serviceId: id });
    } catch {
      setIsWished(previousState);
      showToast("Failed to sync wishlist", "error");
    }
  };

  const isAlreadyInCart =
    service && cart && cart.some((item) => item._id === service._id);

  const displayTotalReviews =
    reviews.length > 0 ? reviews.length : service?.totalReviews || 0;
  const displayAvgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : service?.averageRating || 0;

  const renderDynamicStars = (avgRating) => {
    const rating = avgRating || 0;
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      if (i <= Math.floor(rating)) {
        stars.push(
          <Star
            key={i}
            size={16}
            fill="currentColor"
            className="text-amber-400 drop-shadow-[0_0_6px_rgba(251,191,36,0.5)]"
          />
        );
      } else if (i === Math.ceil(rating) && !Number.isInteger(rating)) {
        stars.push(
          <Star
            key={i}
            size={16}
            fill="currentColor"
            className="text-amber-400 opacity-45"
          />
        );
      } else {
        stars.push(<Star key={i} size={16} className="text-white/15" />);
      }
    }
    return stars;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030308] flex items-center justify-center">
        <GlobalLoader text="Loading service specifications..." />
      </div>
    );
  }

  if (!service) {
    return (
      <div className="min-h-screen bg-[#030308] flex flex-col items-center justify-center text-center px-4">
        <p className="text-white/50 font-mono font-bold uppercase tracking-[0.25em] mb-5">
          Service Not Found
        </p>
        <button
          onClick={() => navigate("/services")}
          className="px-6 py-3 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-cyan-300 transition-colors"
        >
          Return to Marketplace
        </button>
      </div>
    );
  }

  const encodedName = encodeURIComponent(service.name || "Service");
  const smartPlaceholder = `https://placehold.co/800x600/0B101D/22D3EE?text=${encodedName}`;

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Architectural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-fuchsia-600/10 rounded-full blur-[160px]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto pt-6 px-4 pb-20">
        {/* Back Pill */}
        <button
          onClick={() => navigate("/services")}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 text-xs font-mono font-bold uppercase tracking-widest text-white/65 hover:text-white transition-all mb-6"
        >
          <ArrowLeft size={14} className="text-cyan-400" /> Marketplace
        </button>

        {/* Main Obsidian Glass Hero Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          <SpotlightCard
            glowColor="rgba(34,211,238,0.14)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-10 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_90px_rgba(0,0,0,0.85)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />

            <div className="grid lg:grid-cols-2 gap-10 lg:gap-12 items-center">
              {/* Dark Luxury Image Stage */}
              <div className="relative group overflow-hidden rounded-[1.75rem] bg-[#0B101D] border border-white/[0.08] flex items-center justify-center p-8 shadow-2xl">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(34,211,238,0.1),transparent_70%)] pointer-events-none" />
                <img
                  src={service.image || smartPlaceholder}
                  alt={service.name}
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = smartPlaceholder;
                  }}
                  className="w-full h-[300px] sm:h-[390px] object-contain transform group-hover:scale-105 transition-transform duration-700 rounded-xl relative z-10"
                />
                <div className="absolute top-4 left-4 z-20 bg-black/70 backdrop-blur-md px-3.5 py-2 rounded-xl border border-cyan-400/30 flex items-center gap-2">
                  <ShieldCheck size={16} className="text-cyan-400" />
                  <span className="text-[10px] font-mono font-black uppercase tracking-widest text-white">
                    Verified Service
                  </span>
                </div>
              </div>

              {/* Service Info & Actions */}
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.22em]">
                    <Sparkles size={11} /> Enterprise Tier
                  </div>

                  <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tighter leading-tight uppercase">
                    {service.name}
                  </h1>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <div className="flex items-center gap-1.5 bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-400/25">
                      <div className="flex gap-0.5">
                        {renderDynamicStars(displayAvgRating)}
                      </div>
                      <span className="font-mono font-black text-xs text-amber-300 ml-1">
                        {displayAvgRating > 0
                          ? displayAvgRating.toFixed(1)
                          : "NEW"}
                      </span>
                    </div>
                    <span className="text-white/45 font-mono font-bold text-xs uppercase tracking-wider">
                      {displayTotalReviews} Customer Reviews
                    </span>
                  </div>
                </div>

                {/* Description Quote Box */}
                <div className="bg-black/45 p-5 sm:p-6 rounded-2xl border border-white/[0.08]">
                  <p className="text-white/70 text-sm sm:text-base font-medium leading-relaxed">
                    "{service.description}"
                  </p>
                </div>

                {/* Rate & Response Time */}
                <div className="flex items-center justify-between py-5 border-y border-white/[0.08]">
                  <div>
                    <p className="text-[10px] font-mono font-bold text-white/40 uppercase tracking-[0.2em] mb-1">
                      Standard Rate
                    </p>
                    <h2 className="text-4xl sm:text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-fuchsia-400 tracking-tighter">
                      ₹{service.price}
                    </h2>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-mono font-bold text-white/40 uppercase tracking-[0.2em] mb-1">
                      Response Time
                    </p>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 font-mono font-black text-xs uppercase tracking-wider">
                      <Clock size={14} /> Instant
                    </div>
                  </div>
                </div>

                {/* Wishlist & Add to Cart Buttons */}
                <div className="flex items-center gap-3.5 pt-1">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    onClick={handleToggleWishlist}
                    className={`p-4 sm:p-5 rounded-2xl border transition-all flex items-center justify-center ${
                      isWished
                        ? "bg-rose-500/15 border-rose-500/45 text-rose-400 shadow-[0_0_25px_rgba(244,63,94,0.25)]"
                        : "bg-white/[0.04] border-white/10 text-white/55 hover:border-rose-400/45 hover:text-rose-400 hover:bg-rose-500/10"
                    }`}
                    title={
                      isWished ? "Remove from wishlist" : "Add to wishlist"
                    }
                  >
                    <Heart
                      size={22}
                      className={isWished ? "fill-rose-500 text-rose-500" : ""}
                    />
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: isAlreadyInCart ? 1 : 1.02 }}
                    whileTap={{ scale: isAlreadyInCart ? 1 : 0.97 }}
                    onClick={handleAddToCart}
                    disabled={isAlreadyInCart}
                    className={`flex-1 py-4 sm:py-5 rounded-2xl font-black text-xs sm:text-sm uppercase tracking-[0.18em] flex items-center justify-center gap-2.5 transition-all ${
                      isAlreadyInCart
                        ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/35 cursor-not-allowed"
                        : "bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 text-black shadow-[0_0_35px_rgba(34,211,238,0.3)] hover:shadow-[0_0_50px_rgba(217,70,239,0.45)]"
                    }`}
                  >
                    {isAlreadyInCart ? (
                      <>
                        <CheckCircle size={18} /> Already in Cart
                      </>
                    ) : (
                      <>
                        <Zap size={18} fill="currentColor" /> Add to Service Cart
                      </>
                    )}
                  </motion.button>
                </div>
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Customer Stories (Reviews) */}
        <div className="mt-16">
          <div className="flex items-center gap-3 mb-7">
            <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tighter">
              Customer Stories
            </h2>
            <span className="px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 text-xs font-mono font-bold text-cyan-300">
              {reviews.length}
            </span>
          </div>

          {reviews.length === 0 ? (
            <div className="bg-[#080B14]/70 rounded-[2rem] p-14 text-center border border-dashed border-white/15">
              <MessageSquare
                size={42}
                className="mx-auto text-white/20 mb-4"
              />
              <p className="text-white/50 font-medium text-sm">
                No reviews yet. Purchase this service to leave the first review!
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-6">
              {reviews.map((r) => (
                <SpotlightCard
                  key={r._id}
                  glowColor="rgba(251,191,36,0.1)"
                  className="bg-[#080B14]/85 backdrop-blur-xl border border-white/[0.08] p-6 rounded-3xl hover:border-white/20"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-fuchsia-400 flex items-center justify-center text-black font-black text-sm overflow-hidden border border-white/15">
                        {r.user?.image ? (
                          <img
                            src={r.user.image}
                            alt={r.user?.name || "User"}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          r.user?.name?.charAt(0)?.toUpperCase() || "U"
                        )}
                      </div>
                      <div>
                        <p className="font-black text-white text-sm capitalize leading-tight">
                          {r.user?.name || "Verified Customer"}
                        </p>
                        <p className="text-[10px] font-mono font-bold text-white/35 uppercase tracking-widest mt-0.5">
                          {new Date(r.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-0.5 text-amber-400">
                      {[...Array(5)].map((_, i) => (
                        <Star
                          key={i}
                          size={12}
                          fill={i < r.rating ? "currentColor" : "none"}
                          className={
                            i < r.rating ? "text-amber-400" : "text-white/15"
                          }
                        />
                      ))}
                    </div>
                  </div>
                  <p className="text-white/65 text-sm font-medium leading-relaxed italic">
                    "{r.comment}"
                  </p>
                </SpotlightCard>
              ))}
            </div>
          )}
        </div>

        {/* Related Services Horizontal Carousel */}
        {relatedServices.length > 0 && (
          <div className="mt-20 border-t border-white/[0.08] pt-14">
            <h2 className="text-2xl sm:text-3xl font-black text-white mb-7 uppercase tracking-tighter">
              Customers Also{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-400">
                Explored
              </span>
            </h2>

            <div className="flex overflow-x-auto gap-6 pb-6 snap-x snap-mandatory no-scrollbar">
              {relatedServices.map((rs) => {
                const relPlaceholder = `https://placehold.co/400x300/0B101D/22D3EE?text=${encodeURIComponent(
                  rs.name || "Service"
                )}`;
                return (
                  <div
                    key={rs._id}
                    onClick={() => navigate(`/services/${rs._id}`)}
                    className="min-w-[270px] w-[270px] bg-[#080B14]/90 rounded-3xl border border-white/[0.08] hover:border-cyan-400/40 hover:-translate-y-1.5 transition-all duration-300 cursor-pointer snap-start overflow-hidden group flex flex-col shadow-xl"
                  >
                    <div className="h-40 overflow-hidden bg-[#0B101D] flex items-center justify-center relative p-4 border-b border-white/[0.06]">
                      <img
                        src={rs.image || relPlaceholder}
                        alt={rs.name}
                        onError={(e) => {
                          e.target.onerror = null;
                          e.target.src = relPlaceholder;
                        }}
                        className="w-full h-full object-contain group-hover:scale-110 transition-transform duration-700 rounded-lg"
                      />
                      <div className="absolute bottom-2.5 right-2.5 bg-black/75 backdrop-blur-md px-2.5 py-1 rounded-lg flex items-center gap-1 border border-white/10">
                        <Star
                          size={10}
                          className="text-amber-400 fill-amber-400"
                        />
                        <span className="text-[10px] font-mono font-bold text-white">
                          {rs.averageRating > 0
                            ? rs.averageRating.toFixed(1)
                            : "NEW"}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="font-black text-white line-clamp-1 mb-1 group-hover:text-cyan-300 transition-colors">
                        {rs.name}
                      </h3>
                      <div className="mt-auto flex justify-between items-end pt-4">
                        <span className="font-black text-xl text-cyan-300">
                          ₹{rs.price}
                        </span>
                        <div className="w-9 h-9 rounded-xl bg-white/[0.05] border border-white/10 flex items-center justify-center text-white/50 group-hover:bg-cyan-400 group-hover:text-black group-hover:border-transparent transition-all">
                          <ArrowRight size={15} />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}