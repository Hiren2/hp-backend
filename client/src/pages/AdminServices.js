import React, { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import api from "../utils/api";
import GlobalLoader from "../components/GlobalLoader";
import EmptyState from "../components/EmptyState";
import Toast from "../components/Toast";
import useToast from "../components/useToast";
import Swal from "sweetalert2";

import {
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  Image as ImageIcon,
  Tag,
  DollarSign,
  AlignLeft,
  Settings,
  Link as LinkIcon,
  Sparkles,
  Layers,
  Wrench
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

export default function AdminServices() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  const { toast, showToast } = useToast();

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [description, setDescription] = useState("");

  const [image, setImage] = useState(null);
  const [imageUrl, setImageUrl] = useState("");

  const [category, setCategory] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({
    name: "",
    price: "",
    description: "",
    image: null,
    imageUrl: "",
    category: ""
  });

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const res = await api.get("/services");
      setServices(res.data || []);
    } catch {
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  const categories = useMemo(() => {
    const unique = [
      ...new Set(
        services
          .map((s) => s.category?.trim())
          .filter(Boolean)
      )
    ];
    return ["All", ...unique];
  }, [services]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return services.filter((s) => {
      const matchesCat =
        selectedCategory === "All" ||
        (s.category?.trim() || "") === selectedCategory;
      const matchesSearch =
        !q ||
        s.name?.toLowerCase().includes(q) ||
        s.category?.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [services, search, selectedCategory]);

  const addService = async (e) => {
    e.preventDefault();

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("price", price);
      formData.append("description", description);
      formData.append("category", category);

      if (imageUrl) {
        formData.append("image", imageUrl);
      } else if (image) {
        formData.append("image", image);
      }

      await api.post("/services", formData);

      setName("");
      setPrice("");
      setDescription("");
      setImage(null);
      setImageUrl("");
      setCategory("");
      setShowForm(false);

      fetchServices();
      showToast("Service added successfully ✅", "success");
    } catch {
      showToast("Failed to add service", "error");
    }
  };

  const startEdit = (s) => {
    setEditingId(s._id);

    const isLink =
      s.image &&
      s.image.startsWith("http") &&
      !s.image.includes("localhost") &&
      !s.image.includes("uploads");

    setEditData({
      name: s.name,
      price: s.price,
      description: s.description || "",
      image: null,
      imageUrl: isLink ? s.image : "",
      category: s.category || ""
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (id) => {
    try {
      const formData = new FormData();

      formData.append("name", editData.name);
      formData.append("price", editData.price);
      formData.append("description", editData.description);
      formData.append("category", editData.category);

      if (editData.imageUrl) {
        formData.append("image", editData.imageUrl);
      } else if (editData.image) {
        formData.append("image", editData.image);
      }

      await api.put(`/services/${id}`, formData);

      setEditingId(null);
      fetchServices();
      showToast("Service updated ✨", "success");
    } catch {
      showToast("Update failed", "error");
    }
  };

  const deleteService = async (id) => {
    const result = await Swal.fire({
      title: "Deactivate Service?",
      text: "It won't be visible for new client orders.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      cancelButtonColor: "#1e293b",
      confirmButtonText: "Yes, deactivate it!",
      background: "#080B14",
      color: "#f8fafc",
      customClass: {
        popup: "border border-white/15 rounded-3xl shadow-2xl"
      }
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/services/${id}`);
      fetchServices();
      showToast("Service deactivated successfully 🗑️", "success");
    } catch (err) {
      const errMsg =
        err.response?.data?.message || "Failed to delete service.";
      showToast(errMsg, "error");

      if (err.response?.status === 400) {
        Swal.fire({
          icon: "error",
          title: "Action Blocked",
          text: errMsg,
          confirmButtonColor: "#22d3ee",
          background: "#080B14",
          color: "#f8fafc",
          customClass: {
            popup: "border border-white/15 rounded-3xl shadow-2xl"
          }
        });
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#030308] flex items-center justify-center">
        <GlobalLoader text="Loading service catalog..." />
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
        {/* V25 Liquid Glass Header + Category Pills + Search */}
        <motion.div variants={fadeUp}>
          <SpotlightCard
            glowColor="rgba(34,211,238,0.18)"
            className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.8)]"
          >
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                  <Sparkles size={12} /> Tier 03 :: Catalog Engine
                </div>
                <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                  <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-cyan-400/20 to-fuchsia-500/20 border border-cyan-400/30 flex items-center justify-center shrink-0">
                    <Wrench size={22} className="text-cyan-300" />
                  </span>
                  SERVICE{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-400">
                    CATALOG.
                  </span>
                </h1>
                <p className="text-white/50 mt-2 text-sm sm:text-base font-medium max-w-xl">
                  Manage, edit, and deploy enterprise platform services in real time.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="bg-white/[0.04] backdrop-blur-md px-4 py-2.5 rounded-xl border border-white/10 flex items-center gap-2 shrink-0">
                  <Layers size={15} className="text-cyan-400" />
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-white/80">
                    {services.length} Services
                  </span>
                </div>

                <motion.button
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowForm(!showForm)}
                  className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                    showForm
                      ? "bg-white/10 text-white border border-white/20 hover:bg-white/15"
                      : "bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 text-black shadow-[0_0_25px_rgba(34,211,238,0.3)] hover:shadow-[0_0_35px_rgba(217,70,239,0.4)]"
                  }`}
                >
                  {showForm ? (
                    <>
                      <X size={16} /> Close Panel
                    </>
                  ) : (
                    <>
                      <Plus size={16} /> Add New Service
                    </>
                  )}
                </motion.button>
              </div>
            </div>

            {/* Category Filter Pills + Search */}
            <div className="mt-6 pt-5 border-t border-white/[0.07] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="inline-flex flex-wrap items-center p-1.5 rounded-2xl sm:rounded-full bg-black/60 border border-white/[0.08] backdrop-blur-xl w-fit">
                {categories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
                        isActive
                          ? "text-black"
                          : "text-white/55 hover:text-white"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="adminServicesCatPill"
                          transition={{
                            type: "spring",
                            stiffness: 350,
                            damping: 30
                          }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-cyan-300 via-white to-fuchsia-300 shadow-[0_0_20px_rgba(34,211,238,0.35)]"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative w-full lg:w-80 group">
                <Search
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                />
                <input
                  placeholder="Search services by name or category..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full bg-black/50 border border-white/[0.1] pl-10 pr-4 py-2.5 rounded-xl focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-500/15 outline-none transition-all text-xs font-medium text-white placeholder-white/30"
                />
              </div>
            </div>
          </SpotlightCard>
        </motion.div>

        {/* Animated Create Service Form */}
        <AnimatePresence>
          {showForm && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <form
                onSubmit={addService}
                className="bg-[#080B14]/90 backdrop-blur-2xl p-6 sm:p-8 rounded-[2rem] border border-cyan-500/30 shadow-[0_20px_70px_rgba(34,211,238,0.12)] relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-emerald-400 to-fuchsia-400" />
                <h2 className="text-lg font-black uppercase tracking-wider text-white mb-6 flex items-center gap-2.5">
                  <span className="p-2 bg-cyan-500/10 border border-cyan-500/25 rounded-xl text-cyan-400">
                    <Settings size={17} />
                  </span>
                  Create Service Profile
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
                      Service Name
                    </label>
                    <div className="relative group">
                      <Tag
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                      />
                      <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        placeholder="e.g. Premium Consulting"
                        className="w-full bg-black/60 border border-white/10 pl-10 pr-4 py-3 rounded-xl focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-semibold text-white placeholder-white/25"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
                      Price (₹)
                    </label>
                    <div className="relative group">
                      <DollarSign
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-emerald-400 transition-colors"
                      />
                      <input
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        type="number"
                        required
                        placeholder="0.00"
                        className="w-full bg-black/60 border border-white/10 pl-10 pr-4 py-3 rounded-xl focus:border-emerald-400/60 focus:ring-2 focus:ring-emerald-500/20 outline-none transition-all text-sm font-semibold text-white placeholder-white/25"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
                      Category
                    </label>
                    <div className="relative group">
                      <AlignLeft
                        size={15}
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                      />
                      <input
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        required
                        placeholder="e.g. IT Service, Hardware, Software"
                        className="w-full bg-black/60 border border-white/10 pl-10 pr-4 py-3 rounded-xl focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-semibold text-white placeholder-white/25"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 bg-black/40 p-3.5 rounded-2xl border border-white/[0.08]">
                    <label className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300 flex justify-between">
                      <span>Cover Image</span>
                      <span className="text-white/35">URL Recommended</span>
                    </label>

                    <div className="flex flex-col gap-2">
                      <div className="relative group">
                        <LinkIcon
                          size={14}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                        />
                        <input
                          type="url"
                          value={imageUrl}
                          onChange={(e) => {
                            setImageUrl(e.target.value);
                            setImage(null);
                          }}
                          placeholder="Paste Image URL here"
                          className="w-full bg-[#080B14] border border-white/10 pl-9 pr-4 py-2 rounded-lg focus:border-cyan-400/60 outline-none transition-all text-xs font-medium text-white placeholder-white/25"
                        />
                      </div>

                      <div className="flex items-center gap-3">
                        <div className="h-px bg-white/10 flex-1" />
                        <span className="text-[9px] font-mono font-bold text-white/30">
                          OR
                        </span>
                        <div className="h-px bg-white/10 flex-1" />
                      </div>

                      <div className="relative group">
                        <ImageIcon
                          size={14}
                          className="absolute left-3 top-1/2 -translate-y-1/2 text-white/35"
                        />
                        <input
                          type="file"
                          onChange={(e) => {
                            setImage(e.target.files[0]);
                            setImageUrl("");
                          }}
                          className="w-full bg-[#080B14] border border-white/10 pl-9 pr-3 py-1.5 rounded-lg outline-none text-xs font-medium text-white/60 file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[10px] file:font-bold file:bg-cyan-500/15 file:text-cyan-300 hover:file:bg-cyan-500/25"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-2 space-y-1.5">
                    <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
                      Description
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Describe the service details..."
                      rows="3"
                      className="w-full bg-black/60 border border-white/10 p-3.5 rounded-xl focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-medium text-white placeholder-white/25 resize-none"
                    />
                  </div>
                </div>

                <div className="mt-6 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-widest text-white/50 hover:text-white hover:bg-white/5 transition-colors"
                  >
                    Cancel
                  </button>
                  <motion.button
                    whileTap={{ scale: 0.96 }}
                    type="submit"
                    className="flex items-center gap-2 bg-emerald-400 hover:bg-emerald-300 text-black px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest shadow-[0_0_25px_rgba(52,211,153,0.3)] transition-all"
                  >
                    <Check size={16} /> Deploy Service
                  </motion.button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Service Cards Grid */}
        {filtered.length === 0 ? (
          <motion.div variants={fadeUp} className="pt-6">
            <EmptyState
              title="No services found"
              description="Adjust your search or add a new service to the catalog."
            />
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 pt-1">
            {filtered.map((s) => (
              <motion.div key={s._id} variants={fadeUp}>
                <SpotlightCard
                  glowColor="rgba(34,211,238,0.14)"
                  className="bg-[#080B14]/85 backdrop-blur-2xl rounded-[1.75rem] border border-white/[0.08] hover:border-cyan-400/35 overflow-hidden group flex flex-col h-full shadow-xl hover:-translate-y-1"
                >
                  <div className="relative h-44 overflow-hidden bg-black/50 p-2.5 pb-0">
                    <img
                      src={s.image}
                      alt={s.name}
                      className="w-full h-full object-cover rounded-t-2xl group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => {
                        e.target.src =
                          "https://images.unsplash.com/photo-1518779578993-ec3579fee39f?auto=format&fit=crop&w=800&q=80";
                      }}
                    />
                    {s.category && (
                      <div className="absolute top-5 left-5 bg-black/75 backdrop-blur-md border border-white/15 px-3 py-1 rounded-lg">
                        <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-wider">
                          {s.category}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex flex-col flex-1">
                    {editingId === s._id ? (
                      <div className="flex flex-col gap-3">
                        <div className="flex items-center justify-between border-b border-white/[0.08] pb-2 mb-1">
                          <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase tracking-widest">
                            Editing Service
                          </span>
                        </div>
                        <input
                          value={editData.name}
                          onChange={(e) =>
                            setEditData({ ...editData, name: e.target.value })
                          }
                          placeholder="Name"
                          className="w-full bg-black/60 border border-white/10 px-3 py-2 rounded-xl text-xs font-semibold text-white focus:border-cyan-400/60 outline-none"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            value={editData.price}
                            onChange={(e) =>
                              setEditData({
                                ...editData,
                                price: e.target.value
                              })
                            }
                            placeholder="Price"
                            type="number"
                            className="w-full bg-black/60 border border-white/10 px-3 py-2 rounded-xl text-xs font-semibold text-white focus:border-cyan-400/60 outline-none"
                          />
                          <input
                            value={editData.category}
                            onChange={(e) =>
                              setEditData({
                                ...editData,
                                category: e.target.value
                              })
                            }
                            placeholder="Category"
                            className="w-full bg-black/60 border border-white/10 px-3 py-2 rounded-xl text-xs font-semibold text-white focus:border-cyan-400/60 outline-none"
                          />
                        </div>

                        <input
                          type="url"
                          value={editData.imageUrl}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              imageUrl: e.target.value,
                              image: null
                            })
                          }
                          placeholder="Paste Image URL"
                          className="w-full bg-black/60 border border-white/10 px-3 py-2 rounded-xl text-xs font-medium text-white focus:border-cyan-400/60 outline-none"
                        />
                        <input
                          type="file"
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              image: e.target.files[0],
                              imageUrl: ""
                            })
                          }
                          className="text-[11px] text-white/50 w-full file:mr-2 file:py-1 file:px-2.5 file:rounded-md file:border-0 file:text-[10px] file:font-bold file:bg-cyan-500/15 file:text-cyan-300"
                        />

                        <textarea
                          value={editData.description}
                          onChange={(e) =>
                            setEditData({
                              ...editData,
                              description: e.target.value
                            })
                          }
                          placeholder="Description"
                          rows="2"
                          className="w-full bg-black/60 border border-white/10 px-3 py-2 rounded-xl text-xs font-medium text-white focus:border-cyan-400/60 outline-none resize-none"
                        />

                        <div className="flex gap-2 mt-2">
                          <button
                            onClick={() => saveEdit(s._id)}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-emerald-400 hover:bg-emerald-300 text-black py-2 rounded-xl text-xs font-black uppercase tracking-wider transition"
                          >
                            <Check size={14} /> Save
                          </button>
                          <button
                            onClick={cancelEdit}
                            className="flex-1 flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/15 text-white py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition"
                          >
                            <X size={14} /> Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex-1">
                          <h2 className="text-lg font-black text-white tracking-tight line-clamp-1 mb-1.5 group-hover:text-cyan-300 transition-colors">
                            {s.name}
                          </h2>
                          <p className="text-xs sm:text-sm text-white/45 font-medium line-clamp-2 leading-relaxed">
                            {s.description || "No description provided."}
                          </p>
                        </div>

                        <div className="mt-5 pt-4 border-t border-white/[0.07] flex items-center justify-between">
                          <div className="flex items-baseline gap-1">
                            <span className="text-xs font-mono font-bold text-cyan-400">
                              ₹
                            </span>
                            <span className="text-xl font-mono font-black text-white tracking-tight">
                              {Number(s.price).toLocaleString("en-IN")}
                            </span>
                          </div>

                          <div className="flex gap-2">
                            <motion.button
                              whileTap={{ scale: 0.92 }}
                              onClick={() => startEdit(s)}
                              className="p-2.5 bg-cyan-500/10 text-cyan-300 border border-cyan-500/25 rounded-xl hover:bg-cyan-400 hover:text-black transition-all"
                              title="Edit Service"
                            >
                              <Edit2 size={15} />
                            </motion.button>
                            <motion.button
                              whileTap={{ scale: 0.92 }}
                              onClick={() => deleteService(s._id)}
                              className="p-2.5 bg-rose-500/10 text-rose-400 border border-rose-500/25 rounded-xl hover:bg-rose-500 hover:text-white transition-all"
                              title="Delete Service"
                            >
                              <Trash2 size={15} />
                            </motion.button>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}