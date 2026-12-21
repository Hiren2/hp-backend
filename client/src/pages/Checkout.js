import React, { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import api from "../utils/api";
import { useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { motion, AnimatePresence } from "framer-motion";
import Toast from "../components/Toast";
import useToast from "../components/useToast";
import {
  MapPin,
  CreditCard,
  Smartphone,
  Truck,
  User,
  Phone,
  Receipt,
  ShieldCheck,
  ArrowRight,
  CheckCircle,
  XCircle,
  Loader2,
  Lock,
  Tag,
  TicketPercent,
  X,
  ChevronDown,
  Check,
  Sparkles
} from "lucide-react";

const INDIA_LOCATIONS = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool"],
  Assam: ["Guwahati", "Silchar", "Dibrugarh", "Jorhat", "Nagaon"],
  Bihar: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur", "Purnia"],
  Chhattisgarh: ["Raipur", "Bhilai", "Bilaspur", "Korba", "Raigarh"],
  Delhi: ["New Delhi", "North Delhi", "South Delhi", "East Delhi", "West Delhi", "Central Delhi"],
  Goa: ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Bhavnagar", "Jamnagar", "Gandhinagar"],
  Haryana: ["Chandigarh", "Faridabad", "Gurugram", "Rohtak", "Panipat"],
  "Himachal Pradesh": ["Shimla", "Solan", "Dharamshala", "Mandi", "Palampur"],
  Jharkhand: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro", "Deoghar"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi", "Belagavi"],
  Kerala: ["Thiruvananthapuram", "Kochi", "Kozhikode", "Kollam", "Thrissur"],
  "Madhya Pradesh": ["Bhopal", "Indore", "Jabalpur", "Gwalior", "Ujjain"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane", "Aurangabad", "Navi Mumbai"],
  Odisha: ["Bhubaneswar", "Cuttack", "Rourkela", "Brahmapur", "Sambalpur"],
  Punjab: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Bathinda"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem"],
  Telangana: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar", "Khammam"],
  "Uttar Pradesh": ["Lucknow", "Kanpur", "Ghaziabad", "Agra", "Varanasi", "Noida", "Prayagraj"],
  Uttarakhand: ["Dehradun", "Haridwar", "Roorkee", "Haldwani", "Rudrapur"],
  "West Bengal": ["Kolkata", "Howrah", "Darjeeling", "Siliguri", "Asansol"]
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
          background: `radial-gradient(400px circle at ${pos.x}px ${pos.y}px, ${glowColor}, transparent 65%)`
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}

export default function Checkout() {
  const { cart, clearCart, appliedCoupon, setAppliedCoupon } = useCart();
  const navigate = useNavigate();
  const { toast, showToast } = useToast();

  const [method, setMethod] = useState("");
  const [loading, setLoading] = useState(false);

  const [upiId, setUpiId] = useState("");
  const [upiState, setUpiState] = useState("input");
  const [timer, setTimer] = useState(300);

  const [couponInput, setCouponInput] = useState("");
  const [showOffersModal, setShowOffersModal] = useState(false);
  const [liveOffers, setLiveOffers] = useState([]);
  const [isFirstOrder, setIsFirstOrder] = useState(false);

  useEffect(() => {
    const fetchCheckoutData = async () => {
      try {
        const orderRes = await api.get("/orders/my");
        if (orderRes.data && orderRes.data.length === 0) {
          setIsFirstOrder(true);
          setCouponInput("WELCOME100");
        }

        const couponRes = await api.get("/coupons/active");
        if (couponRes.data && Array.isArray(couponRes.data)) {
          setLiveOffers(couponRes.data);
        }
      } catch {
        console.warn("Failed to load live coupons or order history.");
      }
    };
    fetchCheckoutData();
  }, []);

  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: ""
  });
  const [isFlipped, setIsFlipped] = useState(false);

  const [showGateway, setShowGateway] = useState(false);
  const [gatewayState, setGatewayState] = useState("loading");

  const [address, setAddress] = useState({
    fullName: "",
    phone: "",
    street: "",
    city: "",
    state: "",
    pincode: ""
  });

  const subtotal = cart.reduce((sum, i) => sum + i.price, 0);

  let discountAmount = 0;
  if (appliedCoupon) {
    let eligibleSubtotal = subtotal;

    if (
      appliedCoupon.applicableCategory &&
      appliedCoupon.applicableCategory.toLowerCase() !== "all"
    ) {
      eligibleSubtotal = cart
        .filter(
          (item) =>
            item.category &&
            item.category.toLowerCase() ===
              appliedCoupon.applicableCategory.toLowerCase()
        )
        .reduce((sum, i) => sum + i.price, 0);
    }

    if (appliedCoupon.type === "percent") {
      discountAmount = Math.round(eligibleSubtotal * (appliedCoupon.value / 100));
      const maxCap = appliedCoupon.maxDiscount ? appliedCoupon.maxDiscount : 10000;
      if (discountAmount > maxCap) discountAmount = maxCap;
    } else {
      discountAmount = appliedCoupon.value;
      if (discountAmount > 10000) discountAmount = 10000;
    }
    if (discountAmount > eligibleSubtotal) discountAmount = eligibleSubtotal;
  }

  const discountedSubtotal = subtotal - discountAmount;
  const tax = discountedSubtotal > 0 ? Math.round(discountedSubtotal * 0.18) : 0;
  const delivery =
    discountedSubtotal === 0 ? 0 : discountedSubtotal > 1000 ? 0 : 49;
  const total = discountedSubtotal + tax + delivery;

  useEffect(() => {
    if (upiState !== "waiting") return;
    setTimer(300);
    const t = setInterval(() => {
      setTimer((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setUpiState("input");
          showToast("UPI Request Expired. Please try again.", "error");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [upiState]);

  const isAddressValid =
    address.fullName.trim().length > 2 &&
    address.phone.length === 10 &&
    address.street.trim() !== "" &&
    address.city.trim() !== "" &&
    address.state.trim() !== "" &&
    address.pincode.length === 6;

  const isValidExpiry = (exp) => {
    if (exp.length !== 5) return false;
    const [mm, yy] = exp.split("/");
    const month = parseInt(mm, 10);
    const year = parseInt(`20${yy}`, 10);
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    if (month < 1 || month > 12) return false;
    if (year < currentYear) return false;
    if (year === currentYear && month < currentMonth) return false;
    return true;
  };

  const isCardValid =
    cardDetails.number.length === 19 &&
    isValidExpiry(cardDetails.expiry) &&
    cardDetails.cvv.length === 3 &&
    cardDetails.name.trim().length > 2;

  const handleCardNumberChange = (e) => {
    const value = e.target.value.replace(/\D/g, "").substring(0, 16);
    const formatted = value.match(/.{1,4}/g)?.join(" ") || value;
    setCardDetails({ ...cardDetails, number: formatted });
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, "").substring(0, 4);
    if (value.length >= 3) value = `${value.substring(0, 2)}/${value.substring(2)}`;
    setCardDetails({ ...cardDetails, expiry: value });
  };

  const handleCardNameChange = (e) => {
    const value = e.target.value.replace(/[^A-Za-z\s]/g, "").toUpperCase();
    setCardDetails({ ...cardDetails, name: value });
  };

  const handleApplyCoupon = (codeToApply) => {
    const code = codeToApply || couponInput;
    if (!code) {
      showToast("Please enter a coupon code", "error");
      return;
    }

    if (code.toUpperCase() === "WELCOME100" && !isFirstOrder) {
      showToast("WELCOME100 is only valid for your first ever order!", "error");
      return;
    }

    const validCoupon = liveOffers.find((c) => c.code === code.toUpperCase());

    if (validCoupon) {
      if (
        validCoupon.applicableCategory &&
        validCoupon.applicableCategory.toLowerCase() !== "all"
      ) {
        const hasEligibleItem = cart.some(
          (item) =>
            item.category &&
            item.category.toLowerCase() ===
              validCoupon.applicableCategory.toLowerCase()
        );
        if (!hasEligibleItem) {
          showToast(
            `This coupon is only valid for '${validCoupon.applicableCategory}' services`,
            "error"
          );
          return;
        }
      }
      setAppliedCoupon(validCoupon);
      setCouponInput("");
      setShowOffersModal(false);
      showToast(`'${validCoupon.code}' applied successfully!`, "success");
    } else {
      showToast("Invalid or expired coupon code", "error");
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    showToast("Coupon removed", "success");
  };

  const handleVerifyUpi = () => {
    if (!isAddressValid) {
      showToast("Please fill out the delivery details (Address) first!", "error");
      return;
    }
    if (!upiId.includes("@") || upiId.length < 5) {
      showToast("Please enter a valid UPI ID (e.g. name@bank)", "error");
      return;
    }
    setUpiState("verifying");
    setTimeout(() => {
      setUpiState("waiting");
      showToast("UPI Verified! Payment Request Sent", "success");
    }, 1500);
  };

  const initiatePayment = () => {
    if (cart.length === 0) {
      showToast("Your cart is empty", "error");
      return;
    }
    if (!isAddressValid) {
      showToast("Please provide complete valid address details", "error");
      return;
    }
    if (!method) {
      showToast("Select a payment method", "error");
      return;
    }

    if (method === "upi" && upiState !== "waiting") {
      showToast("Please verify your UPI ID first to send a request!", "error");
      return;
    }

    if (method === "card" && !isCardValid) {
      showToast("Invalid Card Details. Check Number, Expiry, or CVV", "error");
      return;
    }

    if (method === "cod") {
      processFinalOrder("cod");
    } else {
      setShowGateway(true);
      setGatewayState("loading");
      setTimeout(() => setGatewayState("ready"), 1500);
    }
  };

  const simulatePayment = (status) => {
    setGatewayState("processing");
    setTimeout(() => {
      if (status === "success") {
        setGatewayState("success");
        setTimeout(() => {
          setShowGateway(false);
          processFinalOrder("success");
        }, 2000);
      } else {
        setGatewayState("failed");
      }
    }, 2000);
  };

  const processFinalOrder = async (paymentResult) => {
    if (cart.length === 0) {
      showToast("Your cart is empty", "error");
      return;
    }
    setLoading(true);
    try {
      let fixedCouponUsed = false;

      for (let item of cart) {
        let couponCodeToSend = null;
        if (appliedCoupon) {
          const catRule = String(
            appliedCoupon.applicableCategory || "all"
          ).toLowerCase();
          const itemMatches =
            catRule === "all" ||
            String(item.category || "").toLowerCase() === catRule;

          if (itemMatches) {
            if (appliedCoupon.type === "percent") {
              couponCodeToSend = appliedCoupon.code;
            } else if (!fixedCouponUsed) {
              couponCodeToSend = appliedCoupon.code;
              fixedCouponUsed = true;
            }
          }
        }

        const res = await api.post("/orders", {
          serviceId: item._id,
          address,
          paymentMethod: method === "cod" ? "cod" : "Online",
          couponCode: couponCodeToSend
        });

        if (paymentResult === "success") {
          await api.post("/orders/payment", {
            orderId: res.data._id,
            status: "success"
          });
        }
      }
      clearCart();
      showToast("Order Placed Successfully!", "success");
      setTimeout(() => navigate("/my-orders"), 1500);
    } catch (err) {
      console.error("ORDER ERROR:", err.response?.data || err);
      showToast(
        err.response?.data?.message || "Order processing failed",
        "error"
      );
    } finally {
      setLoading(false);
    }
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

      <div className="relative z-10 max-w-7xl mx-auto pt-8 px-4 pb-20 space-y-8">
        {/* Luxury Obsidian Header */}
        <SpotlightCard
          glowColor="rgba(52,211,153,0.16)"
          className="bg-[#080B14]/90 backdrop-blur-3xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.1] shadow-[0_25px_80px_rgba(0,0,0,0.8)]"
        >
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-emerald-400 via-cyan-400 to-fuchsia-500" />
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[10px] font-mono font-bold uppercase tracking-[0.25em] mb-3">
                <Lock size={11} /> 256-Bit Encrypted Gateway
              </div>
              <h1 className="text-2xl sm:text-4xl font-black flex items-center gap-3 tracking-tighter text-white">
                <span className="w-11 h-11 rounded-2xl bg-gradient-to-br from-emerald-400/20 to-cyan-400/20 border border-emerald-400/35 flex items-center justify-center shrink-0">
                  <ShieldCheck size={22} className="text-emerald-300" />
                </span>
                SECURE{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 via-cyan-300 to-fuchsia-400">
                  CHECKOUT.
                </span>
              </h1>
              <p className="text-white/50 mt-2 text-sm sm:text-base font-medium">
                Finalize your enterprise service request through H&P SecureAuth.
              </p>
            </div>

            <div className="bg-white/[0.04] backdrop-blur-md px-5 py-3 rounded-2xl border border-white/10 flex items-center gap-3 shrink-0 w-fit">
              <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-white/45">
                Net Payable
              </span>
              <span className="text-2xl font-black text-cyan-300 tracking-tight">
                ₹{total}
              </span>
            </div>
          </div>
        </SpotlightCard>

        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Address & Payment */}
          <div className="lg:col-span-8 space-y-8">
            {/* Delivery Coordinates */}
            <SpotlightCard
              glowColor="rgba(34,211,238,0.12)"
              className="bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.08] shadow-xl"
            >
              <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-white mb-7 flex items-center gap-3 pb-4 border-b border-white/[0.07]">
                <span className="p-2 bg-cyan-500/10 border border-cyan-500/25 text-cyan-400 rounded-xl">
                  <MapPin size={18} />
                </span>
                Delivery Coordinates
              </h2>

              <div className="grid md:grid-cols-2 gap-5">
                <Input
                  icon={<User size={17} />}
                  label="Full Name"
                  value={address.fullName}
                  onChange={(val) =>
                    setAddress({
                      ...address,
                      fullName: val.replace(/[^a-zA-Z\s]/g, "")
                    })
                  }
                />

                <Input
                  icon={<Phone size={17} />}
                  label="Phone Number"
                  value={address.phone}
                  onChange={(val) =>
                    setAddress({
                      ...address,
                      phone: val.replace(/\D/g, "").substring(0, 10)
                    })
                  }
                />

                <div className="md:col-span-2">
                  <Input
                    icon={<MapPin size={17} />}
                    label="Street / Area Detail"
                    value={address.street}
                    onChange={(val) => setAddress({ ...address, street: val })}
                  />
                </div>

                <SelectInput
                  icon={<MapPin size={17} />}
                  label="State / Province"
                  value={address.state}
                  onChange={(val) =>
                    setAddress({ ...address, state: val, city: "" })
                  }
                  options={Object.keys(INDIA_LOCATIONS).sort()}
                  placeholder="Select Region"
                />

                <SelectInput
                  icon={<MapPin size={17} />}
                  label="City"
                  value={address.city}
                  onChange={(val) => setAddress({ ...address, city: val })}
                  options={
                    address.state ? INDIA_LOCATIONS[address.state].sort() : []
                  }
                  disabled={!address.state}
                  placeholder={
                    address.state ? "Select City" : "Select State First"
                  }
                />

                <div className="md:col-span-2">
                  <Input
                    icon={<MapPin size={17} />}
                    label="Postal Code (PIN)"
                    value={address.pincode}
                    onChange={(val) =>
                      setAddress({
                        ...address,
                        pincode: val.replace(/\D/g, "").substring(0, 6)
                      })
                    }
                  />
                </div>
              </div>
            </SpotlightCard>

            {/* Payment Method Section */}
            <SpotlightCard
              glowColor="rgba(217,70,239,0.12)"
              className="bg-[#080B14]/85 backdrop-blur-2xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.08] shadow-xl"
            >
              <h2 className="text-base sm:text-lg font-black uppercase tracking-wider text-white mb-7 flex items-center gap-3 pb-4 border-b border-white/[0.07]">
                <span className="p-2 bg-fuchsia-500/10 border border-fuchsia-500/25 text-fuchsia-400 rounded-xl">
                  <CreditCard size={18} />
                </span>
                Payment Method
              </h2>

              <div className="grid sm:grid-cols-3 gap-4">
                <PaymentOption
                  value="upi"
                  current={method}
                  set={setMethod}
                  label="UPI / QR"
                  icon={<Smartphone size={22} />}
                />
                <PaymentOption
                  value="card"
                  current={method}
                  set={setMethod}
                  label="Credit / Debit"
                  icon={<CreditCard size={22} />}
                />
                <PaymentOption
                  value="cod"
                  current={method}
                  set={setMethod}
                  label="Cash on Delivery"
                  icon={<Truck size={22} />}
                />
              </div>

              {/* UPI Form */}
              <AnimatePresence mode="wait">
                {method === "upi" && (
                  <motion.div
                    key="upi-panel"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-7 p-6 sm:p-8 bg-black/50 rounded-3xl border border-white/10"
                  >
                    <div className="flex items-center justify-between mb-7">
                      <h3 className="font-black text-white text-lg tracking-tight">
                        Pay via Fast UPI
                      </h3>
                      <span className="px-3 py-1 bg-emerald-500/15 border border-emerald-500/30 rounded-lg text-[10px] text-emerald-300 font-mono font-black tracking-widest">
                        UPI VERIFIED
                      </span>
                    </div>

                    {upiState === "input" && (
                      <div className="space-y-7">
                        <div className="space-y-2">
                          <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
                            Virtual Payment Address (VPA)
                          </label>
                          <div className="flex flex-col sm:flex-row gap-3 w-full">
                            <input
                              type="text"
                              value={upiId}
                              onChange={(e) =>
                                setUpiId(e.target.value.toLowerCase())
                              }
                              placeholder="e.g. yourname@okbank"
                              className="flex-1 bg-[#080B14] border border-white/10 px-5 py-3.5 rounded-xl focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-bold text-white placeholder-white/25"
                            />
                            <motion.button
                              whileTap={{ scale: 0.96 }}
                              onClick={handleVerifyUpi}
                              className="px-7 py-3.5 bg-gradient-to-r from-cyan-400 to-fuchsia-400 text-black font-black uppercase tracking-widest rounded-xl text-xs transition-all shadow-[0_0_25px_rgba(34,211,238,0.25)] hover:shadow-[0_0_35px_rgba(34,211,238,0.45)]"
                            >
                              Verify & Pay
                            </motion.button>
                          </div>
                        </div>

                        <div className="relative flex items-center py-1">
                          <div className="flex-grow border-t border-white/10" />
                          <span className="flex-shrink-0 mx-4 text-white/35 text-[10px] font-mono font-black uppercase tracking-widest">
                            OR SCAN INSTANTLY
                          </span>
                          <div className="flex-grow border-t border-white/10" />
                        </div>

                        <div className="flex flex-col items-center justify-center bg-white/[0.025] p-7 rounded-2xl border border-white/[0.08]">
                          <p className="text-[11px] font-mono font-bold text-cyan-300 mb-5 uppercase tracking-widest">
                            Dynamic UPI QR Code
                          </p>
                          <div className="inline-block p-3.5 bg-white rounded-2xl shadow-[0_0_40px_rgba(34,211,238,0.2)]">
                            <QRCodeCanvas
                              value={`upi://pay?pa=demo@upi&pn=H&P Solutions&am=${total}`}
                              size={160}
                            />
                          </div>
                          <div className="mt-5 flex items-center gap-2">
                            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_10px_#34d399]" />
                            <span className="text-[10px] font-mono font-bold text-white/45 uppercase tracking-widest">
                              Awaiting Scan
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {upiState === "verifying" && (
                      <div className="py-14 text-center">
                        <Loader2 className="w-12 h-12 text-cyan-400 animate-spin mx-auto mb-5" />
                        <p className="font-black text-white text-xl">
                          Verifying Network Identity...
                        </p>
                        <p className="text-sm text-white/45 mt-2 font-medium">
                          Establishing encrypted banking handshake
                        </p>
                      </div>
                    )}

                    {upiState === "waiting" && (
                      <div className="text-center py-8">
                        <div className="w-20 h-20 bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 rounded-full flex items-center justify-center mx-auto mb-5 relative">
                          <Smartphone size={36} className="animate-bounce" />
                          <span className="absolute -top-1 -right-1 w-6 h-6 bg-emerald-400 text-black font-black rounded-full flex items-center justify-center text-[11px]">
                            1
                          </span>
                        </div>
                        <h3 className="font-black text-2xl sm:text-3xl text-white mb-2">
                          Approve Payment
                        </h3>
                        <p className="text-sm font-medium text-white/55 mb-2">
                          A secure request of{" "}
                          <strong className="text-white">₹{total}</strong> was sent to
                        </p>
                        <p className="text-base font-mono font-black text-cyan-300 mb-7 bg-cyan-500/10 border border-cyan-500/25 inline-block px-5 py-2 rounded-xl">
                          {upiId}
                        </p>

                        <div className="bg-[#080B14] p-7 rounded-2xl border border-white/10 mb-7 max-w-sm mx-auto relative overflow-hidden">
                          <div className="absolute top-0 left-0 w-full h-1.5 bg-white/5">
                            <div
                              className="h-full bg-gradient-to-r from-cyan-400 to-fuchsia-400 transition-all duration-1000"
                              style={{ width: `${(timer / 300) * 100}%` }}
                            />
                          </div>
                          <div className="text-5xl font-mono font-black text-white mb-2 mt-2 tracking-tight">
                            {Math.floor(timer / 60)}:
                            {String(timer % 60).padStart(2, "0")}
                          </div>
                          <p className="text-[10px] font-mono font-bold text-white/40 uppercase tracking-widest">
                            Secure Session Expires
                          </p>
                          <p className="text-xs text-white/50 mt-4 leading-relaxed font-medium">
                            Open your UPI app (GPay, PhonePe, Paytm) and authenticate with your PIN.
                          </p>
                        </div>

                        <div className="border-t border-white/10 pt-7">
                          <p className="text-[10px] font-mono font-bold text-white/40 mb-4 uppercase tracking-widest">
                            Fallback QR Code
                          </p>
                          <div className="bg-white p-2.5 rounded-xl inline-block">
                            <QRCodeCanvas
                              value={`upi://pay?pa=${upiId}&pn=H&P Solutions&am=${total}`}
                              size={120}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Ultra-Luxury 3D Platinum Flip Card Form */}
                {method === "card" && (
                  <motion.div
                    key="card-panel"
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="mt-7 p-6 sm:p-8 bg-black/50 rounded-3xl border border-white/10"
                  >
                    {/* 3D Flip Card Stage */}
                    <div
                      className="relative w-full max-w-[380px] h-[220px] mx-auto mb-9"
                      style={{ perspective: "1000px" }}
                    >
                      <div
                        className="w-full h-full relative transition-transform duration-700 ease-in-out shadow-[0_25px_70px_rgba(34,211,238,0.18)] rounded-2xl"
                        style={{
                          transformStyle: "preserve-3d",
                          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)"
                        }}
                      >
                        {/* Card Front */}
                        <div
                          className="absolute w-full h-full bg-gradient-to-br from-[#121829] via-[#090C16] to-[#1A0D24] rounded-2xl text-white p-6 sm:p-7 flex flex-col justify-between border border-cyan-400/30 overflow-hidden"
                          style={{ backfaceVisibility: "hidden" }}
                        >
                          <div className="absolute -top-12 -right-12 w-40 h-40 bg-cyan-400/15 rounded-full blur-2xl pointer-events-none" />
                          <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-fuchsia-500/15 rounded-full blur-2xl pointer-events-none" />

                          <div className="flex justify-between items-start relative z-10">
                            {/* Metallic Gold EMV Chip */}
                            <div className="w-12 h-9 bg-gradient-to-br from-amber-300 via-yellow-500 to-amber-600 rounded-md overflow-hidden relative shadow-inner border border-amber-200/40">
                              <div className="absolute inset-0 grid grid-cols-2 gap-px p-px opacity-50">
                                <div className="border border-black/30 rounded-tl-sm" />
                                <div className="border border-black/30 rounded-tr-sm" />
                                <div className="border border-black/30 rounded-bl-sm" />
                                <div className="border border-black/30 rounded-br-sm" />
                              </div>
                            </div>

                            <span className="font-black italic text-white tracking-wider text-xl">
                              H&P
                              <span className="text-cyan-400 text-[10px] font-mono not-italic ml-1 align-top">
                                PLATINUM
                              </span>
                            </span>
                          </div>

                          <div className="relative z-10">
                            <p className="font-mono text-lg sm:text-2xl tracking-[0.18em] text-white mb-4 drop-shadow-md">
                              {cardDetails.number || "•••• •••• •••• ••••"}
                            </p>
                            <div className="flex justify-between text-xs font-mono uppercase">
                              <div className="flex flex-col">
                                <span className="text-[9px] tracking-widest text-white/40">
                                  Card Holder
                                </span>
                                <span className="text-white font-bold truncate max-w-[180px] text-xs sm:text-sm mt-0.5 tracking-wider">
                                  {cardDetails.name || "YOUR NAME"}
                                </span>
                              </div>
                              <div className="flex flex-col text-right">
                                <span className="text-[9px] tracking-widest text-white/40">
                                  Valid Thru
                                </span>
                                <span className="text-cyan-300 font-bold text-xs sm:text-sm mt-0.5 tracking-wider">
                                  {cardDetails.expiry || "MM/YY"}
                                </span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Card Back */}
                        <div
                          className="absolute w-full h-full bg-gradient-to-br from-[#0F1424] via-[#090C16] to-[#170B21] rounded-2xl flex flex-col pt-7 border border-fuchsia-400/30 overflow-hidden"
                          style={{
                            backfaceVisibility: "hidden",
                            transform: "rotateY(180deg)"
                          }}
                        >
                          <div className="w-full h-11 bg-black/95 mb-5 border-y border-white/5" />
                          <div className="px-7">
                            <p className="text-[9px] font-mono font-bold text-white/45 uppercase tracking-widest mb-1.5 text-right">
                              CVV Authorization
                            </p>
                            <div className="w-full h-11 bg-white/95 rounded-lg flex items-center justify-end px-4">
                              <span className="text-black font-mono font-black text-lg tracking-widest">
                                {cardDetails.cvv || "•••"}
                              </span>
                            </div>
                            <p className="text-[8px] text-white/35 mt-5 leading-relaxed text-center font-medium">
                              Protected by H&P Solutions Zero-Trust Auth Network.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Card Inputs */}
                    <div className="space-y-5">
                      <div className="space-y-2">
                        <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
                          Card Number
                        </label>
                        <div className="relative">
                          <CreditCard
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35"
                            size={18}
                          />
                          <input
                            type="text"
                            value={cardDetails.number}
                            onChange={handleCardNumberChange}
                            placeholder="0000 0000 0000 0000"
                            className="w-full bg-[#080B14] border border-white/10 pl-12 pr-4 py-3.5 rounded-xl focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-mono font-bold tracking-[0.12em] text-white placeholder-white/25"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
                            Expiry Date
                          </label>
                          <input
                            type="text"
                            value={cardDetails.expiry}
                            onChange={handleExpiryChange}
                            placeholder="MM/YY"
                            className="w-full bg-[#080B14] border border-white/10 px-4 py-3.5 rounded-xl focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-mono font-bold tracking-widest text-center text-white placeholder-white/25"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
                            CVV
                          </label>
                          <div className="relative">
                            <Lock
                              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/35"
                              size={16}
                            />
                            <input
                              type="password"
                              maxLength="3"
                              value={cardDetails.cvv}
                              onChange={(e) =>
                                setCardDetails({
                                  ...cardDetails,
                                  cvv: e.target.value.replace(/\D/g, "")
                                })
                              }
                              onFocus={() => setIsFlipped(true)}
                              onBlur={() => setIsFlipped(false)}
                              placeholder="•••"
                              className="w-full bg-[#080B14] border border-white/10 pl-4 pr-11 py-3.5 rounded-xl focus:border-fuchsia-400/60 focus:ring-2 focus:ring-fuchsia-500/20 outline-none transition-all text-sm font-mono font-bold tracking-[0.2em] text-center text-white placeholder-white/25"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
                          Cardholder Name
                        </label>
                        <input
                          type="text"
                          value={cardDetails.name}
                          onChange={handleCardNameChange}
                          placeholder="e.g. JOHN DOE"
                          className="w-full bg-[#080B14] border border-white/10 px-5 py-3.5 rounded-xl focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-bold text-white placeholder-white/25"
                        />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </SpotlightCard>
          </div>

          {/* Right Column: Sticky Obsidian Digital Invoice */}
          <div className="lg:col-span-4">
            <SpotlightCard
              glowColor="rgba(34,211,238,0.14)"
              className="bg-[#080B14]/90 backdrop-blur-2xl p-6 sm:p-8 rounded-[2rem] border border-white/[0.09] shadow-2xl lg:sticky lg:top-24"
            >
              <h2 className="text-base font-black uppercase tracking-wider text-white mb-6 flex items-center gap-2.5 pb-4 border-b border-white/[0.07]">
                <span className="p-2 bg-cyan-500/10 border border-cyan-500/25 rounded-xl text-cyan-400">
                  <Receipt size={16} />
                </span>
                Digital Invoice
              </h2>

              {/* Cart Items List */}
              <div className="space-y-3.5 max-h-[220px] overflow-y-auto mb-7 pr-2 custom-scrollbar">
                {cart.map((i) => (
                  <div
                    key={i._id}
                    className="flex justify-between items-start text-sm gap-3"
                  >
                    <span className="text-white/75 font-bold leading-snug">
                      {i.name}
                    </span>
                    <span className="font-mono font-black text-white shrink-0">
                      ₹{i.price}
                    </span>
                  </div>
                ))}
              </div>

              {/* Coupon Box */}
              <div className="mb-7 bg-black/45 p-5 rounded-2xl border border-white/[0.08]">
                {!appliedCoupon ? (
                  <>
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                      <span className="text-[10px] font-mono font-black text-white/50 uppercase flex items-center gap-1.5 tracking-widest">
                        <Tag size={13} className="text-cyan-400" /> Promo Code
                      </span>
                      <button
                        onClick={() => setShowOffersModal(true)}
                        className="text-[10px] font-mono font-black text-cyan-400 hover:text-cyan-300 transition-colors uppercase tracking-widest"
                      >
                        View Offers
                      </button>
                    </div>

                    {isFirstOrder && (
                      <p className="text-[10px] text-emerald-400 font-mono font-bold mb-3 uppercase tracking-wider flex items-center gap-1.5">
                        <Sparkles size={12} /> First Order Bonus Eligible!
                      </p>
                    )}

                    <div className="flex gap-2 w-full">
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) =>
                          setCouponInput(e.target.value.toUpperCase())
                        }
                        placeholder="ENTER CODE"
                        className="flex-1 min-w-0 bg-[#080B14] px-3.5 py-2.5 text-xs font-mono font-bold rounded-xl border border-white/10 outline-none focus:border-cyan-400/60 text-white placeholder-white/25 uppercase tracking-wider"
                      />
                      <button
                        onClick={() => handleApplyCoupon()}
                        className="shrink-0 px-4 py-2.5 bg-white hover:bg-cyan-300 text-black text-[11px] tracking-widest uppercase font-black rounded-xl transition-all"
                      >
                        Apply
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 p-3.5 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-emerald-500/20 rounded-full flex items-center justify-center text-emerald-300">
                        <Check size={16} />
                      </div>
                      <div>
                        <p className="text-[11px] font-mono font-black text-emerald-300 uppercase tracking-widest">
                          '{appliedCoupon.code}' APPLIED
                        </p>
                        <p className="text-[10px] text-emerald-200/75 font-bold mt-0.5">
                          Saved ₹{discountAmount} on items!
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={handleRemoveCoupon}
                      className="p-2 text-rose-400 hover:bg-rose-500/15 rounded-lg transition-colors"
                      title="Remove Coupon"
                    >
                      <X size={16} />
                    </button>
                  </div>
                )}
              </div>

              {/* Price Totals */}
              <div className="space-y-3.5 pt-4 text-sm border-t border-dashed border-white/15">
                <div className="flex justify-between text-white/55 font-medium">
                  <span>Gross Total</span>
                  <span className="font-bold text-white">₹{subtotal}</span>
                </div>
                {appliedCoupon && (
                  <div className="flex justify-between text-emerald-400 font-bold">
                    <span>Discount</span>
                    <span>- ₹{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between text-white/55 font-medium">
                  <span>Taxes (GST 18%)</span>
                  <span className="font-bold text-white">₹{tax}</span>
                </div>
                <div className="flex justify-between text-white/55 font-medium">
                  <span>Logistics</span>
                  <span
                    className={
                      delivery === 0
                        ? "text-emerald-400 font-mono font-black text-xs"
                        : "font-bold text-white"
                    }
                  >
                    {delivery === 0 ? "FREE" : `₹${delivery}`}
                  </span>
                </div>
                <div className="flex justify-between items-end pt-5 border-t border-dashed border-white/15 mt-4">
                  <span className="text-xs font-mono font-bold text-white/45 uppercase tracking-widest">
                    Net Payable
                  </span>
                  <span className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-fuchsia-400 tracking-tighter">
                    ₹{total}
                  </span>
                </div>
              </div>

              {/* Authorize CTA */}
              <motion.button
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.97 }}
                disabled={loading}
                onClick={initiatePayment}
                className="w-full mt-8 bg-gradient-to-r from-cyan-400 via-white to-fuchsia-400 text-black py-4 rounded-2xl font-black text-xs tracking-widest uppercase flex items-center justify-center gap-2 shadow-[0_0_35px_rgba(34,211,238,0.3)] hover:shadow-[0_0_50px_rgba(217,70,239,0.45)] transition-all disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Processing...
                  </>
                ) : (
                  <>
                    {method === "upi" && upiState !== "waiting"
                      ? "Verify UPI First"
                      : "Authorize Payment"}
                    <ArrowRight size={16} />
                  </>
                )}
              </motion.button>
            </SpotlightCard>
          </div>
        </div>
      </div>

      {/* Animated Live Offers Modal */}
      <AnimatePresence>
        {showOffersModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setShowOffersModal(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              className="relative z-10 bg-[#080B14] border border-white/15 w-full max-w-md rounded-[2rem] shadow-[0_25px_90px_rgba(0,0,0,0.9)] overflow-hidden"
            >
              <div className="px-7 py-5 flex justify-between items-center border-b border-white/[0.08] bg-white/[0.02]">
                <h3 className="text-white font-black text-lg flex items-center gap-2.5 tracking-tight">
                  <TicketPercent size={22} className="text-cyan-400" />
                  Live Promotions
                </h3>
                <button
                  onClick={() => setShowOffersModal(false)}
                  className="text-white/40 hover:text-white bg-white/5 hover:bg-white/10 p-2 rounded-full transition-colors"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="p-6 space-y-4 max-h-[450px] overflow-y-auto custom-scrollbar">
                {liveOffers.map((offer) => (
                  <div
                    key={offer.code}
                    className="bg-white/[0.03] border border-dashed border-cyan-400/35 hover:border-cyan-400/70 rounded-2xl p-5 transition-all"
                  >
                    <div className="flex justify-between items-start gap-3 mb-4">
                      <div>
                        <p className="font-black text-white text-base tracking-tight">
                          {offer.title}
                        </p>
                        <p className="text-xs text-white/45 mt-1 font-medium">
                          {offer.desc}
                        </p>
                      </div>
                      <span className="shrink-0 px-2.5 py-1 bg-cyan-500/10 text-cyan-300 text-[10px] font-mono font-bold tracking-widest rounded-lg border border-cyan-500/25">
                        {offer.applicableCategory || "ALL"}
                      </span>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-white/[0.07]">
                      <span className="font-mono text-base font-black text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1 rounded-lg">
                        {offer.code}
                      </span>
                      <button
                        onClick={() => handleApplyCoupon(offer.code)}
                        className="px-4 py-2 font-black text-[11px] text-black bg-white hover:bg-cyan-300 rounded-xl transition-colors uppercase tracking-widest"
                      >
                        Apply Now
                      </button>
                    </div>
                  </div>
                ))}

                {liveOffers.length === 0 && (
                  <div className="text-center py-10">
                    <p className="text-white/40 text-sm font-medium">
                      No active promotional campaigns currently.
                    </p>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* H&P SecureAuth Gateway Simulation Modal */}
      <AnimatePresence>
        {showGateway && (
          <div className="fixed inset-0 z-[110] flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/85 backdrop-blur-xl"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 20 }}
              className="relative z-10 bg-[#080B14] w-full max-w-md rounded-[2.25rem] shadow-[0_25px_100px_rgba(34,211,238,0.2)] overflow-hidden border border-white/15"
            >
              <div className="h-[2px] w-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-fuchsia-500" />
              <div className="bg-black/60 px-7 py-5 border-b border-white/[0.07] flex justify-between items-center">
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="text-emerald-400" size={22} />
                  <span className="font-black text-white text-base tracking-tight">
                    H&P SecureAuth
                  </span>
                </div>
                <span className="font-mono font-black text-lg text-cyan-300">
                  ₹{total}
                </span>
              </div>

              <div className="p-8 sm:p-10 text-center">
                {gatewayState === "loading" && (
                  <div className="py-10">
                    <Loader2 className="w-14 h-14 text-cyan-400 animate-spin mx-auto mb-6" />
                    <p className="font-black text-white text-xl">
                      Initializing Secure Pipeline...
                    </p>
                    <p className="text-xs text-white/45 mt-2 font-medium">
                      Do not close or refresh this window
                    </p>
                  </div>
                )}

                {gatewayState === "ready" && (
                  <div className="py-4">
                    <p className="font-mono font-bold text-white/45 text-xs mb-6 uppercase tracking-[0.2em]">
                      Select Simulation Path
                    </p>
                    <div className="space-y-4">
                      <button
                        onClick={() => simulatePayment("success")}
                        className="w-full bg-emerald-400 hover:bg-emerald-300 text-black font-black uppercase tracking-wider text-xs py-4 rounded-xl transition-all shadow-[0_0_25px_rgba(52,211,153,0.3)]"
                      >
                        Simulate Approved Transaction
                      </button>
                      <button
                        onClick={() => simulatePayment("failed")}
                        className="w-full bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/40 font-black uppercase tracking-wider text-xs py-4 rounded-xl transition-all"
                      >
                        Simulate Declined Transaction
                      </button>
                    </div>
                  </div>
                )}

                {gatewayState === "processing" && (
                  <div className="py-10">
                    <Loader2 className="w-14 h-14 text-fuchsia-400 animate-spin mx-auto mb-6" />
                    <p className="font-black text-white text-xl">
                      Authorizing Funds...
                    </p>
                    <p className="text-xs text-white/45 mt-2 font-medium">
                      Communicating with banking node
                    </p>
                  </div>
                )}

                {gatewayState === "success" && (
                  <div className="py-8">
                    <div className="w-20 h-20 bg-emerald-500/15 text-emerald-400 rounded-full flex items-center justify-center mx-auto mb-6 border border-emerald-400/35 shadow-[0_0_35px_rgba(52,211,153,0.3)]">
                      <CheckCircle size={40} />
                    </div>
                    <p className="font-black text-2xl text-white">
                      Authorization Success
                    </p>
                    <p className="text-xs font-medium text-white/45 mt-3">
                      Routing payload to order system...
                    </p>
                  </div>
                )}

                {gatewayState === "failed" && (
                  <div className="py-6">
                    <div className="w-20 h-20 bg-rose-500/15 text-rose-400 rounded-full flex items-center justify-center mx-auto mb-6 border border-rose-500/35">
                      <XCircle size={40} />
                    </div>
                    <p className="font-black text-2xl text-white mb-2">
                      Transaction Denied
                    </p>
                    <p className="text-xs font-medium text-white/45 mb-7 px-2">
                      Gateway rejected the payload. Please verify funds or credentials.
                    </p>
                    <button
                      onClick={() => setGatewayState("ready")}
                      className="w-full bg-white text-black font-black uppercase tracking-widest text-xs py-4 rounded-xl transition-all hover:bg-cyan-300"
                    >
                      Retry Connection
                    </button>
                  </div>
                )}
              </div>

              {gatewayState === "ready" && (
                <div className="bg-black/60 px-6 py-4 border-t border-white/[0.07] text-center">
                  <button
                    onClick={() => setShowGateway(false)}
                    className="text-[11px] font-mono font-bold text-white/40 hover:text-white uppercase tracking-widest transition-colors"
                  >
                    Abort Session
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- SUB-COMPONENTS ---

function Input({ icon, label, value, onChange }) {
  return (
    <div className="space-y-2 flex-1">
      <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
        {label}
      </label>
      <div className="relative group">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors">
            {icon}
          </div>
        )}
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={`Enter ${label}`}
          className={`w-full bg-black/50 border border-white/10 ${
            icon ? "pl-12" : "px-5"
          } pr-4 py-3.5 rounded-xl focus:bg-black/80 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-bold text-white placeholder-white/25`}
        />
      </div>
    </div>
  );
}

function SelectInput({
  icon,
  label,
  value,
  onChange,
  options,
  disabled,
  placeholder
}) {
  return (
    <div className="space-y-2 flex-1">
      <label className="text-[10px] font-mono font-bold text-white/50 uppercase tracking-widest ml-1">
        {label}
      </label>
      <div className="relative group">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/35 group-focus-within:text-cyan-400 transition-colors z-10">
            {icon}
          </div>
        )}
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className={`w-full bg-black/50 border border-white/10 ${
            icon ? "pl-12" : "px-5"
          } pr-10 py-3.5 rounded-xl focus:bg-black/80 focus:border-cyan-400/60 focus:ring-2 focus:ring-cyan-500/20 outline-none transition-all text-sm font-bold text-white appearance-none cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed [color-scheme:dark]`}
        >
          <option value="" disabled hidden>
            {placeholder}
          </option>
          {options.map((opt) => (
            <option key={opt} value={opt} className="bg-[#080B14] text-white">
              {opt}
            </option>
          ))}
        </select>
        <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/40">
          <ChevronDown size={17} />
        </div>
      </div>
    </div>
  );
}

function PaymentOption({ label, value, current, set, icon }) {
  const active = current === value;
  return (
    <motion.div
      whileTap={{ scale: 0.97 }}
      onClick={() => set(value)}
      className={`flex flex-col items-center justify-center p-5 border rounded-2xl cursor-pointer transition-all duration-300 ${
        active
          ? "bg-cyan-500/15 border-cyan-400/60 text-cyan-300 shadow-[0_0_28px_rgba(34,211,238,0.18)] -translate-y-0.5"
          : "bg-white/[0.025] border-white/[0.08] text-white/50 hover:border-white/25 hover:bg-white/[0.05] hover:text-white"
      }`}
    >
      <div
        className={`${
          active ? "text-cyan-300 scale-110" : "text-white/45"
        } mb-3 transition-transform duration-300`}
      >
        {icon}
      </div>
      <span className="text-[10px] font-mono font-black uppercase tracking-widest text-center">
        {label}
      </span>
    </motion.div>
  );
}