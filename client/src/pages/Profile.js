import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { getUser } from "../utils/auth";
import api from "../utils/api";
import Toast from "../components/Toast";
import useToast from "../components/useToast";

import {
  Save,
  UserCircle,
  Mail,
  ShieldCheck,
  BadgeCheck,
  CheckCircle2,
  Image as ImageIcon,
  UploadCloud,
  Sparkles,
  Loader2,
  Lock
} from "lucide-react";

const MAX_RAW_FILE_BYTES = 10 * 1024 * 1024; // 10MB raw before compression

// --- Mouse-Tracking Spotlight Glass Container ---
function SpotlightCard({
  children,
  className = "",
  glowColor = "rgba(34,211,238,0.14)"
}) {
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (window.innerWidth < 768) return;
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
        className="hidden md:block pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

// --- Pure-SVG Billionaire Luxury Emblem Generator ---
const makeLuxuryAvatar = (bg1, bg2, accent1, accent2, shape) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop stop-color="${bg1}"/>
          <stop offset="1" stop-color="${bg2}"/>
        </linearGradient>
        <linearGradient id="ac" x1="20" y1="20" x2="100" y2="100" gradientUnits="userSpaceOnUse">
          <stop stop-color="${accent1}"/>
          <stop offset="1" stop-color="${accent2}"/>
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="60" fill="url(#bg)"/>
      <circle cx="60" cy="60" r="54" stroke="url(#ac)" stroke-opacity="0.45" stroke-width="2.5"/>
      ${shape}
    </svg>`
  )}`;

const LUXURY_AVATARS = [
  // 1. Royal Obsidian & Gold Crown
  makeLuxuryAvatar(
    "#141008",
    "#05050A",
    "#FDE047",
    "#D97706",
    `<path d="M30 76L36 44L50 58L60 36L70 58L84 44L90 76H30Z" fill="url(#ac)" fill-opacity="0.22" stroke="url(#ac)" stroke-width="3.5" stroke-linejoin="round"/><rect x="32" y="82" width="56" height="5" rx="2.5" fill="url(#ac)"/>`
  ),
  // 2. Cyber Cyan Prism
  makeLuxuryAvatar(
    "#06131F",
    "#030308",
    "#22D3EE",
    "#38BDF8",
    `<polygon points="60,24 92,60 60,96 28,60" fill="url(#ac)" fill-opacity="0.18" stroke="url(#ac)" stroke-width="3.5" stroke-linejoin="round"/><polygon points="60,40 76,60 60,80 44,60" fill="url(#ac)"/>`
  ),
  // 3. Fuchsia Nebula Hexagon
  makeLuxuryAvatar(
    "#19071F",
    "#05030A",
    "#E879F9",
    "#A855F7",
    `<polygon points="60,24 90,42 90,78 60,96 30,78 30,42" fill="url(#ac)" fill-opacity="0.18" stroke="url(#ac)" stroke-width="3.5"/><circle cx="60" cy="60" r="14" fill="url(#ac)"/>`
  ),
  // 4. Emerald Vault Shield
  makeLuxuryAvatar(
    "#051712",
    "#030806",
    "#34D399",
    "#10B981",
    `<path d="M60 25L88 37V61C88 78 75 90 60 95C45 90 32 78 32 61V37L60 25Z" fill="url(#ac)" fill-opacity="0.18" stroke="url(#ac)" stroke-width="3.5" stroke-linejoin="round"/><path d="M48 60L57 69L74 51" stroke="url(#ac)" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
  ),
  // 5. Platinum Monogram Star
  makeLuxuryAvatar(
    "#111521",
    "#05060B",
    "#FFFFFF",
    "#94A3B8",
    `<path d="M60 24L68 52L96 60L68 68L60 96L52 68L24 60L52 52L60 24Z" fill="url(#ac)" fill-opacity="0.22" stroke="url(#ac)" stroke-width="3" stroke-linejoin="round"/>`
  ),
  // 6. Crimson Eclipse Ring
  makeLuxuryAvatar(
    "#1C070E",
    "#070305",
    "#FB7185",
    "#E11D48",
    `<circle cx="60" cy="60" r="28" stroke="url(#ac)" stroke-width="4" fill="url(#ac)" fill-opacity="0.12"/><circle cx="60" cy="60" r="12" fill="url(#ac)"/>`
  ),
  // 7. Midnight Gold Infinity Crest
  makeLuxuryAvatar(
    "#120F07",
    "#050508",
    "#FBBF24",
    "#F59E0B",
    `<circle cx="46" cy="60" r="18" stroke="url(#ac)" stroke-width="4"/><circle cx="74" cy="60" r="18" stroke="url(#ac)" stroke-width="4"/>`
  ),
  // 8. Cyan-Fuchsia Dual Orbit
  makeLuxuryAvatar(
    "#070D1A",
    "#13071B",
    "#22D3EE",
    "#E879F9",
    `<ellipse cx="60" cy="60" rx="34" ry="14" transform="rotate(35 60 60)" stroke="url(#ac)" stroke-width="3.5"/><ellipse cx="60" cy="60" rx="34" ry="14" transform="rotate(-35 60 60)" stroke="url(#ac)" stroke-width="3.5"/><circle cx="60" cy="60" r="8" fill="#FFFFFF"/>`
  ),
  // 9. Titanium Minimalist Delta
  makeLuxuryAvatar(
    "#0D1117",
    "#030407",
    "#E2E8F0",
    "#64748B",
    `<polygon points="60,26 92,84 28,84" fill="url(#ac)" fill-opacity="0.16" stroke="url(#ac)" stroke-width="3.5" stroke-linejoin="round"/><polygon points="60,46 75,74 45,74" fill="url(#ac)"/>`
  ),
  // 10. Imperial Sapphire Core
  makeLuxuryAvatar(
    "#060D21",
    "#03040B",
    "#60A5FA",
    "#818CF8",
    `<rect x="34" y="34" width="52" height="52" rx="14" transform="rotate(45 60 60)" fill="url(#ac)" fill-opacity="0.18" stroke="url(#ac)" stroke-width="3.5"/><circle cx="60" cy="60" r="10" fill="#FFFFFF"/>`
  )
];

export default function Profile() {
  const { toast, showToast } = useToast();

  const [user, setUser] = useState(() => getUser());
  const [name, setName] = useState(() => getUser()?.name || "");
  const [image, setImage] = useState(() => getUser()?.image || "");
  const [selectedEmblemIdx, setSelectedEmblemIdx] = useState(null);
  const [imageError, setImageError] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Sync local view if user profile updates in another tab or session refresh
  useEffect(() => {
    const syncUser = () => {
      const latest = getUser();
      setUser(latest);
      if (latest) {
        setName(latest.name || "");
        setImage(latest.image || "");
        setImageError(false);
      }
    };
    window.addEventListener("userProfileUpdated", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("userProfileUpdated", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  const initial = (name || user?.name)?.charAt(0)?.toUpperCase() || "U";
  const hasUnsavedChanges =
    name.trim() !== (user?.name || "").trim() ||
    image !== (user?.image || "");

  const handleImage = (e) => {
    const file = e.target.files?.[0];
    e.target.value = ""; // Allow re-selecting the same file
    if (!file) return;

    if (!file.type || !file.type.startsWith("image/")) {
      showToast("Please select a valid image file (JPG, PNG, WebP).", "error");
      return;
    }

    if (file.size > MAX_RAW_FILE_BYTES) {
      showToast("Image file is too large. Please choose one under 10MB.", "error");
      return;
    }

    const reader = new FileReader();
    reader.onerror = () => {
      showToast("Could not read the selected image.", "error");
    };
    reader.onload = (event) => {
      const img = new Image();
      img.onerror = () => {
        showToast("Unsupported or corrupted image file.", "error");
      };
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const MAX_SIZE = 320;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          }
        } else if (height > MAX_SIZE) {
          width = Math.round((width * MAX_SIZE) / height);
          height = MAX_SIZE;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        // Fill dark backdrop so transparent PNGs don't get harsh artifacts in JPEG
        ctx.fillStyle = "#0B101D";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const compressedBase64 = canvas.toDataURL("image/jpeg", 0.78);
        setImage(compressedBase64);
        setSelectedEmblemIdx(null);
        setImageError(false);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const svgToPngBase64 = (svgDataUrl) =>
    new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = 256;
          canvas.height = 256;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, 256, 256);
          resolve(canvas.toDataURL("image/png"));
        } catch {
          resolve(svgDataUrl);
        }
      };
      img.onerror = () => resolve(svgDataUrl);
      img.src = svgDataUrl;
    });

  const saveProfile = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      showToast("Full name cannot be empty.", "error");
      return;
    }

    setIsSaving(true);
    try {
      let finalImage = image;

      // Convert SVG emblem to crisp PNG Base64 so storage & avatars render reliably everywhere
      if (finalImage && finalImage.startsWith("data:image/svg+xml")) {
        finalImage = await svgToPngBase64(finalImage);
      }

      const payload = { name: trimmedName };
      if (finalImage) {
        payload.image = finalImage;
      }

      const res = await api.put("/auth/profile", payload);
      const updatedUserDB = res.data?.user;

      if (updatedUserDB) {
        localStorage.setItem("user", JSON.stringify(updatedUserDB));
        setUser(updatedUserDB);
        setName(updatedUserDB.name || trimmedName);
        setImage(updatedUserDB.image || finalImage);
        setImageError(false);
      }

      showToast("Profile updated and saved!", "success");
      window.dispatchEvent(new Event("userProfileUpdated"));
    } catch (err) {
      console.error("DB SYNC ERROR:", err.response?.data || err);
      showToast(
        err.response?.data?.message ||
          "Failed to update profile. Please try again.",
        "error"
      );
    } finally {
      setIsSaving(false);
    }
  };

  const roleStyle = () => {
    const r = user?.role?.toLowerCase();
    if (r === "superadmin")
      return "bg-rose-500/15 text-rose-300 border-rose-500/35";
    if (r === "admin")
      return "bg-cyan-500/15 text-cyan-300 border-cyan-500/35";
    if (r === "manager")
      return "bg-fuchsia-500/15 text-fuchsia-300 border-fuchsia-500/35";
    return "bg-emerald-500/15 text-emerald-300 border-emerald-500/35";
  };

  return (
    <div className="min-h-screen bg-[#030308] text-white font-sans antialiased relative overflow-x-hidden selection:bg-cyan-500/40 selection:text-cyan-100">
      <Toast message={toast.message} type={toast.type} />

      {/* Subtle Ambient Background Orbs & Architectural Grid */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4.5rem_4.5rem] [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_60%,transparent_100%)]" />
        <div className="absolute top-[-20%] left-[-10%] w-[45vw] h-[45vw] bg-cyan-600/10 rounded-full blur-[160px]" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[45vw] h-[45vw] bg-fuchsia-600/10 rounded-full blur-[160px]" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 max-w-4xl mx-auto pt-8 px-4 pb-16"
      >
        <SpotlightCard
          glowColor="rgba(34,211,238,0.14)"
          className="bg-[#080B14] md:bg-[#080B14]/90 md:backdrop-blur-3xl rounded-[2rem] shadow-[0_25px_90px_rgba(0,0,0,0.85)] border border-white/[0.1] overflow-hidden"
        >
          {/* Top Neon Accent Line */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-cyan-400 via-white to-fuchsia-500 z-30" />

          {/* Luxury Obsidian Cover Banner */}
          <div className="h-40 sm:h-48 bg-gradient-to-br from-[#0D162D] via-[#0A0E1C] to-[#1D0B29] relative overflow-hidden border-b border-white/[0.07]">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:2.5rem_2.5rem] opacity-50" />
            <div className="absolute -top-12 right-10 w-64 h-64 bg-cyan-500/20 rounded-full blur-[70px] pointer-events-none" />
            <div className="absolute -bottom-16 left-10 w-64 h-64 bg-fuchsia-500/20 rounded-full blur-[70px] pointer-events-none" />

            <div className="absolute top-5 right-6 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-[10px] font-mono font-bold uppercase tracking-[0.22em] text-cyan-300">
              <Sparkles size={12} /> Identity Vault
            </div>
          </div>

          <div className="px-6 sm:px-10 pb-10">
            {/* Avatar & Name Header */}
            <div className="flex flex-col sm:flex-row sm:items-end gap-6 -mt-16 sm:-mt-20 mb-9 relative z-20">
              <div className="relative group w-32 h-32 sm:w-40 sm:h-40 rounded-full bg-[#080B14] p-1.5 shadow-[0_0_45px_rgba(34,211,238,0.25)] border-2 border-cyan-400/40 mx-auto sm:mx-0 shrink-0">
                {image && !imageError ? (
                  <img
                    src={image}
                    className="w-full h-full rounded-full object-cover bg-[#0B101D]"
                    alt="profile"
                    onError={() => setImageError(true)}
                  />
                ) : (
                  <div className="w-full h-full rounded-full bg-gradient-to-tr from-cyan-400 to-fuchsia-400 text-black flex items-center justify-center text-5xl font-black">
                    {initial}
                  </div>
                )}

                <input
                  type="file"
                  onChange={handleImage}
                  accept="image/*"
                  className="absolute inset-0 opacity-0 cursor-pointer z-20 rounded-full"
                  title="Upload image from your device"
                />

                <div className="absolute inset-1.5 rounded-full bg-black/70 backdrop-blur-[2px] flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-10">
                  <UploadCloud className="text-cyan-300 mb-1" size={24} />
                  <span className="text-white text-[10px] font-mono font-bold uppercase tracking-wider text-center px-2">
                    Upload Photo
                  </span>
                </div>
              </div>

              <div className="flex-1 text-center sm:text-left pb-2">
                <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-2">
                  <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tighter capitalize">
                    {name || "Enterprise User"}
                  </h2>
                  {user?.role && (
                    <span
                      className={`px-3 py-1 rounded-xl text-[11px] font-mono font-black uppercase tracking-widest border w-fit mx-auto sm:mx-0 flex items-center gap-1.5 ${roleStyle()}`}
                    >
                      <ShieldCheck size={14} /> {user.role}
                    </span>
                  )}
                </div>
                <p className="text-white/50 text-sm font-medium flex items-center justify-center sm:justify-start gap-2">
                  <BadgeCheck size={16} className="text-cyan-400" />
                  Verified H&P Enterprise Account
                </p>
              </div>
            </div>

            {/* Luxury Emblem Picker */}
            <div className="mb-8 bg-black/40 rounded-3xl p-6 border border-white/[0.08]">
              <h3 className="text-xs font-mono font-bold text-white/55 uppercase tracking-[0.22em] mb-5 flex items-center gap-2">
                <ImageIcon size={15} className="text-cyan-400" /> Choose a Luxury Emblem
              </h3>

              <div className="grid grid-cols-5 sm:grid-cols-10 gap-3">
                {LUXURY_AVATARS.map((url, i) => {
                  const isSelected = image === url || selectedEmblemIdx === i;
                  return (
                    <motion.button
                      type="button"
                      key={i}
                      whileHover={{ scale: 1.12 }}
                      whileTap={{ scale: 0.92 }}
                      onClick={() => {
                        setImage(url);
                        setSelectedEmblemIdx(i);
                        setImageError(false);
                      }}
                      className={`relative rounded-full p-1 transition-all duration-300 focus:outline-none ${
                        isSelected
                          ? "ring-2 ring-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.45)] bg-cyan-500/15"
                          : "hover:bg-white/10"
                      }`}
                    >
                      <img
                        src={url}
                        alt={`emblem-${i + 1}`}
                        className="w-full h-full rounded-full bg-[#0B101D] border border-white/10"
                      />
                      {isSelected && (
                        <CheckCircle2
                          size={16}
                          className="absolute -top-1 -right-1 text-cyan-400 bg-[#080B14] rounded-full"
                        />
                      )}
                    </motion.button>
                  );
                })}
              </div>

              <p className="text-[11px] text-white/35 mt-4 font-medium">
                Once saved, your avatar persists across logins until you pick a new emblem or upload another photo.
              </p>
            </div>

            {/* Account Information Form */}
            <div className="bg-black/40 border border-white/[0.08] rounded-3xl p-6 sm:p-8">
              <h3 className="text-base font-black uppercase tracking-wider text-white mb-6 flex items-center gap-2.5 pb-4 border-b border-white/[0.07]">
                <span className="p-2 bg-cyan-500/10 border border-cyan-500/25 rounded-xl text-cyan-400">
                  <UserCircle size={17} />
                </span>
                Account Information
              </h3>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
                    Full Name
                  </label>
                  <div className="relative group">
                    <UserCircle
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors"
                    />
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full bg-[#080B14] border border-white/10 pl-11 pr-4 py-3.5 rounded-xl focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-bold text-white placeholder-white/25"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25"
                    />
                    <input
                      value={user?.email || ""}
                      disabled
                      className="w-full bg-white/[0.03] border border-white/[0.07] pl-11 pr-10 py-3.5 rounded-xl text-sm font-semibold text-white/40 cursor-not-allowed"
                    />
                    <Lock
                      size={14}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-white/25"
                    />
                  </div>
                  <p className="text-[10px] text-white/35 ml-1 font-medium">
                    Email is verified and locked for security.
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-col sm:flex-row sm:items-center justify-end gap-3">
                {hasUnsavedChanges && !isSaving && (
                  <span className="text-[11px] font-mono text-amber-300/90 text-center sm:text-right">
                    Unsaved changes — click Save to persist
                  </span>
                )}
                <motion.button
                  type="button"
                  whileHover={{ scale: isSaving ? 1 : 1.02 }}
                  whileTap={{ scale: isSaving ? 1 : 0.96 }}
                  onClick={saveProfile}
                  disabled={isSaving}
                  className="flex items-center gap-2.5 bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 text-black px-8 py-3.5 rounded-xl font-black text-xs uppercase tracking-widest shadow-[0_0_30px_rgba(34,211,238,0.3)] hover:shadow-[0_0_45px_rgba(217,70,239,0.45)] transition-all duration-300 w-full sm:w-auto justify-center disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSaving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" /> Saving to DB...
                    </>
                  ) : (
                    <>
                      <Save size={16} /> Save Changes
                    </>
                  )}
                </motion.button>
              </div>
            </div>
          </div>
        </SpotlightCard>
      </motion.div>
    </div>
  );
}