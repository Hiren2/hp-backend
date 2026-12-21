import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Send,
  MessageSquare,
  RotateCcw,
  ArrowUpRight,
  Globe,
  Copy,
  Check,
  Headphones
} from "lucide-react";
import api from "../utils/api";
import { useDomain } from "../context/DomainContext";

const LANG_STORAGE_KEY = "hp_chat_lang";
const LANG_ORDER = ["English", "Hindi", "Gujarati"];

const QUICK_PROMPTS = {
  English: [
    "Track latest order",
    "Order summary",
    "Active coupons",
    "Refund & cancel",
    "Download invoice",
    "Contact support"
  ],
  Hindi: [
    "Mera latest order",
    "Total orders dikhao",
    "Active coupons",
    "Refund aur cancel",
    "Invoice download",
    "Support contact"
  ],
  Gujarati: [
    "Maro latest order",
    "Total orders batavo",
    "Active coupons",
    "Refund ane cancel",
    "Invoice download",
    "Support contact"
  ]
};

// Safe JSON user reader
const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem("user")) || {};
  } catch {
    return {};
  }
};

const getSavedLang = () => {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved && LANG_ORDER.includes(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return "English";
};

const getGreeting = (lang) => {
  const hour = new Date().getHours();
  if (lang === "Hindi") return "Namaste";
  if (lang === "Gujarati") return "Kem cho";
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 17) return "Good afternoon";
  return "Good evening";
};

const formatMoney = (val) => {
  const num = Number(val);
  return Number.isFinite(num) && num > 0
    ? `₹${num.toLocaleString("en-IN")}`
    : null;
};

const getShortId = (order) =>
  String(order?._id || "").slice(-6).toUpperCase() || "ORDER";

const getOrderTitle = (order) => {
  if (!order) return "Service Request";
  if (order.service?.name) return order.service.name;
  if (order.service?.title) return order.service.title;
  if (Array.isArray(order.items) && order.items.length > 0) {
    const first = order.items[0];
    const base =
      first?.name || first?.title || first?.service?.name || "Service Request";
    return order.items.length > 1 ? `${base} +${order.items.length - 1} more` : base;
  }
  return order.title || "Service Request";
};

const getOrderAmount = (order) =>
  formatMoney(
    order?.totalAmount ?? order?.finalAmount ?? order?.total ?? order?.amount
  );

const formatOrderDate = (iso) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
};

const normalizeText = (raw = "") =>
  String(raw)
    .toLowerCase()
    .replace(/[^a-z0-9#\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const containsTerm = (normalized, term) => {
  const clean = term.toLowerCase().trim();
  if (!clean) return false;
  if (clean.includes(" ")) return normalized.includes(clean);
  if (clean.length <= 4) {
    return new RegExp(`(?:^|\\s)${escapeRegex(clean)}(?:\\s|$)`).test(normalized);
  }
  return new RegExp(`(?:^|\\s)${escapeRegex(clean)}`).test(normalized);
};

// Detect natural Hinglish/Gujlish hints without overriding explicit toggle for English queries
const detectReplyLang = (normalized, selectedLang) => {
  const gujaratiHints = [
    "kem cho", "majama", "tamaro", "tamari", "tamara", "maro", "mari",
    "kyare", "aavse", "batavo", "ketla", "ketlu", "malse", "karvu",
    "nathi", "aapo", "kevi rite", "su che", "khabar", "aabhar", "aavjo",
    "kapaya", "pacha", "bhav", "janvu"
  ];
  const hindiHints = [
    "mera", "meri", "aapka", "aapki", "dikhao", "batao", "bataiye",
    "kahan", "kaise", "kitna", "kitne", "milega", "chahiye", "nahi",
    "kya", "karna", "karni", "karu", "hoga", "kab tak", "shukriya",
    "dhanyawad", "paisa", "paise", "kat gaye", "baat", "bhai", "yaar"
  ];

  const guScore = gujaratiHints.reduce(
    (sum, h) => sum + (containsTerm(normalized, h) ? 1 : 0),
    0
  );
  const hiScore = hindiHints.reduce(
    (sum, h) => sum + (containsTerm(normalized, h) ? 1 : 0),
    0
  );

  if (guScore >= 1 && guScore >= hiScore) return "Gujarati";
  if (hiScore >= 1 && hiScore > guScore) return "Hindi";
  return selectedLang || "English";
};

// Pure-React safe inline formatter (**bold**, `code`, and newlines)
const renderFormattedText = (text = "", isBot = true) => {
  const lines = String(text).split("\n");
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
    return (
      <React.Fragment key={lineIdx}>
        {parts.map((part, idx) => {
          if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
            return (
              <strong
                key={idx}
                className={isBot ? "font-semibold text-white" : "font-semibold"}
              >
                {part.slice(2, -2)}
              </strong>
            );
          }
          if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
            return (
              <code
                key={idx}
                className={
                  isBot
                    ? "px-1.5 py-0.5 rounded bg-white/10 text-zinc-100 font-mono text-[11px]"
                    : "px-1.5 py-0.5 rounded bg-black/10 font-mono text-[11px]"
                }
              >
                {part.slice(1, -1)}
              </code>
            );
          }
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </React.Fragment>
    );
  });
};

// --- WEIGHTED OFFLINE KNOWLEDGE BASE (ENGLISH + HINGLISH + GUJLISH + TYPOS) ---
const INTENT_RULES = [
  {
    id: "coupon_issues",
    priority: 10,
    phrases: [
      "coupon not working", "promo not working", "code not working", "invalid coupon",
      "coupon expired", "how to apply coupon", "apply promo", "coupon fail",
      "coupon error", "discount not applied", "minimum order", "promo invalid",
      "coupon apply kaise", "coupon nahi lag", "code apply", "coupon kevi rite",
      "coupon kaam nathi"
    ],
    keywords: [
      "invalid", "expired", "min order", "not working", "doesnt work", "cant apply",
      "coupon error", "promo error", "apply code", "reject code", "wrong code",
      "nahi lag raha", "kaam nahi"
    ]
  },
  {
    id: "coupons_active",
    priority: 8,
    phrases: [
      "active coupons", "active offers", "available coupons", "promo codes",
      "discount code", "latest offers", "coupon list", "show coupons",
      "coupons dikhao", "offer dikhao", "coupons batavo", "offer batavo",
      "any discount", "any offer", "best coupon", "save money"
    ],
    keywords: [
      "coupon", "coupons", "copn", "cupn", "promo", "promocode", "discount",
      "discont", "discnt", "offer", "offers", "voucher", "deal", "deals",
      "welcome100", "code", "codes", "chhoot", "sasta", "saving", "save"
    ]
  },
  {
    id: "payment_failed",
    priority: 10,
    phrases: [
      "payment failed", "payment fail", "money deducted", "amount deducted",
      "debited but", "payment stuck", "payment pending", "double charged",
      "charged twice", "transaction failed", "upi failed", "card declined",
      "payment error", "paisa kat", "paise kat", "paise kapaya", "rakam kapai",
      "payment atk", "payment nahi hua"
    ],
    keywords: [
      "deducted", "debited", "declined", "stuck", "double charge", "charged twice",
      "failed", "kat gaya", "kat gaye", "kapaya", "kapai", "error pay", "unsuccessful"
    ]
  },
  {
    id: "refund_policy",
    priority: 9,
    phrases: [
      "refund policy", "money back", "get refund", "when will i get refund",
      "refund status", "refund time", "refund timeline", "rejected order refund",
      "paisa wapas", "paise wapas", "paise pacha", "refund kab", "refund kyare",
      "return policy"
    ],
    keywords: [
      "refund", "refnd", "refun", "reimburse", "cashback", "moneyback", "return",
      "wapas", "pacha", "refunded", "reversal"
    ]
  },
  {
    id: "cancel_order",
    priority: 9,
    phrases: [
      "cancel order", "cancel my order", "stop order", "remove order",
      "delete order", "modify order", "change order", "edit order",
      "order cancel kaise", "order cancel karvu", "order radd", "undo order"
    ],
    keywords: [
      "cancel", "cancle", "cancellation", "cancelation", "radd", "abort",
      "stop order", "modify", "edit order", "reschedule"
    ]
  },
  {
    id: "invoice_download",
    priority: 9,
    phrases: [
      "download invoice", "get invoice", "pdf invoice", "tax invoice",
      "gst invoice", "payment receipt", "bill download", "order bill",
      "invoice kahan", "bill kahan", "invoice kya che", "rasid download"
    ],
    keywords: [
      "invoice", "invoic", "invoce", "receipt", "recipet", "pdf", "bill",
      "rasid", "statement", "slip", "voucher pdf"
    ]
  },
  {
    id: "order_summary",
    priority: 9,
    phrases: [
      "order summary", "all orders", "my orders", "order history", "total orders",
      "how many orders", "pending orders", "completed orders", "approved orders",
      "rejected orders", "list orders", "orders count", "kitne order",
      "total orders dikhao", "ketla order", "total orders batavo", "badha order"
    ],
    keywords: [
      "history", "summary", "all orders", "total order", "kitne", "ketla",
      "breakdown", "count", "past orders", "list my"
    ]
  },
  {
    id: "order_howto",
    priority: 8,
    phrases: [
      "how to order", "place an order", "place order", "how to book",
      "how to buy", "booking process", "checkout process", "order kaise kare",
      "book kaise", "kharid kaise", "order kevi rite", "book kevi rite"
    ],
    keywords: [
      "how to order", "how to book", "steps to order", "new order",
      "first order", "procedure", "place order"
    ]
  },
  {
    id: "order_latest",
    priority: 7,
    phrases: [
      "track my order", "track order", "track latest order", "latest order",
      "order status", "where is my order", "current status", "recent order",
      "last order", "my order status", "order kahan", "order kab",
      "order kyare", "maro latest order", "mera latest order", "delivery date",
      "delivery time", "when will it arrive"
    ],
    keywords: [
      "track", "tracking", "trackng", "ordr", "order", "orders", "status",
      "stts", "statu", "pending", "approved", "processing", "shipped",
      "dispatch", "dispatched", "delivered", "delivery", "delivry", "eta",
      "arrive", "latest", "recent", "kahan", "kab", "kyare", "aavse", "milega",
      "malse", "shipment", "progress"
    ]
  },
  {
    id: "gst_pricing",
    priority: 8,
    phrases: [
      "gst calculation", "how is gst", "tax rate", "extra charges",
      "hidden charges", "price breakdown", "total price", "service cost",
      "how much", "kitna charge", "ketlo charge", "tax kitna", "gst ketlu",
      "pricing details"
    ],
    keywords: [
      "gst", "tax", "taxes", "igst", "cgst", "sgst", "pricing", "price",
      "prices", "cost", "rate", "rates", "charges", "fee", "fees", "bhav",
      "kitna", "ketlu", "subtotal", "amount", "expensive", "cheap", "budget"
    ]
  },
  {
    id: "payment_methods",
    priority: 6,
    phrases: [
      "payment method", "payment options", "how to pay", "accepted payments",
      "cash on delivery", "pay via upi", "pay online", "credit card",
      "debit card", "net banking", "payment kaise", "pay kevi rite"
    ],
    keywords: [
      "payment", "paymnt", "pay", "upi", "gpay", "phonepe", "paytm", "bhim",
      "card", "visa", "mastercard", "rupay", "debit", "credit", "netbanking",
      "cod", "cash", "wallet", "checkout pay", "razorpay", "mode of payment"
    ]
  },
  {
    id: "cart_help",
    priority: 7,
    phrases: [
      "my cart", "view cart", "open cart", "empty cart", "clear cart",
      "remove from cart", "add to cart", "cart item", "checkout page",
      "go to cart", "bag kholo"
    ],
    keywords: [
      "cart", "basket", "bag", "checkout", "qty", "quantity", "add item",
      "remove item", "subtotal"
    ]
  },
  {
    id: "wishlist_help",
    priority: 7,
    phrases: [
      "my wishlist", "saved items", "save for later", "liked services",
      "open wishlist", "favourite services", "favorite items"
    ],
    keywords: [
      "wishlist", "wshlst", "saved", "favourite", "favorite", "fav",
      "bookmark", "liked", "heart"
    ]
  },
  {
    id: "address_location",
    priority: 7,
    phrases: [
      "delivery address", "service location", "available cities", "state city",
      "which cities", "service area", "pincode check", "kahan available",
      "kya available"
    ],
    keywords: [
      "address", "adress", "location", "city", "cities", "state", "states",
      "pincode", "pin", "gujarat", "ahmedabad", "surat", "rajkot", "mumbai",
      "delhi", "india", "area", "region", "branch", "office", "where located",
      "cascading"
    ]
  },
  {
    id: "password_login",
    priority: 9,
    phrases: [
      "forgot password", "reset password", "change password", "cant login",
      "cannot login", "login problem", "login issue", "logged out",
      "session expired", "account suspended", "account locked", "dob verify",
      "password bhul", "password reset kaise", "login nathi thatu", "idle timeout"
    ],
    keywords: [
      "password", "paswrd", "pass", "pswd", "passwd", "pwd", "forgot",
      "reset", "login", "signin", "sign in", "logout", "signout", "locked",
      "suspended", "expired", "timeout", "idle", "dob", "birth", "otp",
      "credentials", "bhul", "log in", "unauthorized"
    ]
  },
  {
    id: "account_profile",
    priority: 7,
    phrases: [
      "edit profile", "update profile", "change name", "change photo",
      "profile picture", "my account", "account settings", "account details",
      "profile update kaise"
    ],
    keywords: [
      "profile", "profl", "account", "acount", "accnt", "avatar", "photo",
      "image", "dp", "username", "name change", "settings", "email change"
    ]
  },
  {
    id: "security_privacy",
    priority: 7,
    phrases: [
      "is it safe", "data privacy", "privacy policy", "terms of service",
      "is payment safe", "data security", "account security"
    ],
    keywords: [
      "safe", "secure", "security", "privacy", "private", "encrypted",
      "encryption", "jwt", "bcrypt", "hack", "hacked", "scam", "trust",
      "trusted", "terms", "policy", "legal", "gdpr", "audit", "leak"
    ]
  },
  {
    id: "reviews_feedback",
    priority: 7,
    phrases: [
      "leave a review", "write review", "give feedback", "submit rating",
      "rate service", "share experience", "review kaise de"
    ],
    keywords: [
      "review", "reviews", "revw", "rating", "ratings", "feedback", "feebck",
      "star", "stars", "comment", "suggestion", "suggest", "experience",
      "anubhav", "rate"
    ]
  },
  {
    id: "notifications_help",
    priority: 7,
    phrases: [
      "order notification", "no notification", "alert bell", "turn off alerts",
      "not getting updates", "update alerts"
    ],
    keywords: [
      "notification", "notifications", "notfication", "notify", "bell",
      "alert", "alerts", "unread", "popup", "updates"
    ]
  },
  {
    id: "demo_sandbox",
    priority: 8,
    phrases: [
      "demo mode", "sandbox mode", "live sandbox", "switch role",
      "test account", "white label", "hospital mode", "school mode",
      "role switch", "demo account", "try admin"
    ],
    keywords: [
      "demo", "sandbox", "dummy", "sample", "tester", "superadmin",
      "manager role", "admin role", "hospital", "school", "campus",
      "clinic", "marketplace mode", "whitelabel", "reset sandbox"
    ]
  },
  {
    id: "services_catalog",
    priority: 6,
    phrases: [
      "what services", "show services", "available services", "browse services",
      "service list", "all services", "what do you offer", "kya service",
      "su service", "service catalog", "book service"
    ],
    keywords: [
      "service", "services", "srvce", "catalog", "catalogue", "category",
      "categories", "ac", "cooling", "hardware", "repair", "maintenance",
      "it", "software", "web", "website", "design", "logo", "edit", "editing",
      "photo", "video", "word", "excel", "document", "cloud", "setup", "book",
      "buy", "purchase", "packages", "plans", "browse", "menu", "explore"
    ]
  },
  {
    id: "human_support",
    priority: 9,
    phrases: [
      "contact support", "human support", "talk to human", "talk to agent",
      "customer care", "customer service", "support email", "raise complaint",
      "file complaint", "need help from team", "support se baat",
      "manager se baat", "call support", "helpline number"
    ],
    keywords: [
      "human", "agent", "person", "specialist", "representative", "executive",
      "contact", "call", "phone", "mobile", "number", "email", "mail",
      "support", "supprt", "helpline", "desk", "complaint", "complain",
      "shikayat", "issue", "problem", "escalate", "ticket", "baat",
      "sampark", "reach", "connect", "hours", "timing", "staff"
    ]
  },
  {
    id: "language_switch",
    priority: 8,
    phrases: [
      "change language", "switch language", "talk in hindi", "talk in gujarati",
      "talk in english", "hindi mein", "gujarati ma", "in english", "in hindi",
      "in gujarati", "bhasha badlo"
    ],
    keywords: ["hindi", "gujarati", "english", "language", "bhasha", "gujlish", "hinglish"]
  },
  {
    id: "capabilities_help",
    priority: 6,
    phrases: [
      "what can you do", "how can you help", "who are you", "help menu",
      "show options", "kya kar sakte", "su kari shako", "tu kaun hai", "tame kon"
    ],
    keywords: ["help", "guide", "commands", "features", "capabilities", "options", "info"]
  },
  {
    id: "how_are_you",
    priority: 5,
    phrases: [
      "how are you", "whats up", "what is up", "kaise ho", "kaisa hai",
      "kya haal", "kem cho", "maja ma", "majama"
    ],
    keywords: ["how r u", "hru", "wassup", "sup"]
  },
  {
    id: "greeting",
    priority: 4,
    phrases: ["good morning", "good afternoon", "good evening", "hello there", "hi there"],
    keywords: [
      "hi", "hii", "hiii", "hello", "helo", "hey", "heyy", "namaste",
      "namaskar", "pranam", "hola", "yo", "gm", "ge", "ga", "kem"
    ]
  },
  {
    id: "thanks",
    priority: 5,
    phrases: ["thank you", "thanks a lot", "thx", "very helpful", "great help", "badiya hai", "mast hai"],
    keywords: [
      "thanks", "thank", "thanku", "tnx", "ty", "shukriya", "dhanyawad",
      "aabhar", "helpful", "awesome", "great", "perfect", "super", "nice",
      "mast", "saras", "badiya", "good job"
    ]
  },
  {
    id: "bye",
    priority: 5,
    phrases: ["see you", "good night", "bye bye", "talk later", "have a nice day"],
    keywords: ["bye", "goodbye", "gn", "alvida", "aavjo", "tata", "cya", "exit", "quit"]
  },
  {
    id: "acknowledgement",
    priority: 2,
    phrases: ["got it", "all good", "no problem", "never mind", "thik hai", "theek hai", "koi baat nahi"],
    keywords: ["ok", "okay", "okk", "okie", "alright", "fine", "cool", "done", "barabar", "saru", "acha", "achha", "hmm", "yes", "no"]
  }
];

const scoreIntent = (normalized, rule) => {
  let score = 0;
  for (const phrase of rule.phrases || []) {
    if (normalized.includes(phrase)) score += 6;
  }
  for (const kw of rule.keywords || []) {
    if (containsTerm(normalized, kw)) score += 2.5;
  }
  return score;
};

const Chatbot = () => {
  const navigate = useNavigate();
  const { domain } = useDomain();
  const labels = domain?.labels || {
    services: "Services",
    orders: "Orders",
    myOrders: "My Orders",
    cart: "Cart",
    wishlist: "Wishlist"
  };

  const [user, setUser] = useState(getStoredUser);
  const rawRole = user?.role || "guest";
  const userRole = String(rawRole).toLowerCase().trim();

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [messages, setMessages] = useState([]);
  const [selectedLang, setSelectedLang] = useState(getSavedLang);
  const [copiedCode, setCopiedCode] = useState("");
  const [syncStatus, setSyncStatus] = useState("idle"); // idle | syncing | ready
  const [liveContext, setLiveContext] = useState({
    orders: [],
    coupons: [],
    services: []
  });

  const chatEndRef = useRef(null);
  const inputRef = useRef(null);
  const copyTimerRef = useRef(null);

  // Keep user state synced across profile updates / role changes
  useEffect(() => {
    const syncUser = () => setUser(getStoredUser());
    window.addEventListener("userProfileUpdated", syncUser);
    window.addEventListener("storage", syncUser);
    return () => {
      window.removeEventListener("userProfileUpdated", syncUser);
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const initWelcome = useCallback(
    (lang = getSavedLang()) => {
      const firstName = (getStoredUser().name || "there").split(" ")[0];
      const greet = getGreeting(lang);

      const introByLang = {
        English: `${greet}, **${firstName}**. Ask me about your **${labels.orders.toLowerCase()}**, active coupons, invoices, refunds, or account help.`,
        Hindi: `${greet} **${firstName}**. Apne **${labels.orders.toLowerCase()}**, active coupons, invoices, refunds, ya account se juda kuch bhi poochh sakte hain.`,
        Gujarati: `${greet} **${firstName}**. Tamara **${labels.orders.toLowerCase()}**, active coupons, invoices, refunds, ke account vishe puchi shako cho.`
      };

      setSelectedLang(lang);
      setMessages([
        {
          id: "welcome",
          text: introByLang[lang] || introByLang.English,
          isBot: true,
          showLangRow: true
        }
      ]);
    },
    [labels.orders]
  );

  useEffect(() => {
    if (userRole !== "user") return;
    initWelcome(getSavedLang());
  }, [userRole, user?.name, initWelcome]);

  // Silently sync live user orders, active coupons, and services when chat opens
  useEffect(() => {
    if (!isOpen || userRole !== "user") return;

    let active = true;
    setSyncStatus("syncing");

    const syncLiveContext = async () => {
      const [ordersRes, couponsRes, servicesRes] = await Promise.allSettled([
        api.get("/orders/my"),
        api.get("/coupons/active"),
        api.get("/services")
      ]);

      if (!active) return;

      const unwrapArray = (res, nestedKey) => {
        if (res.status !== "fulfilled") return [];
        const d = res.value?.data;
        if (Array.isArray(d)) return d;
        if (nestedKey && Array.isArray(d?.[nestedKey])) return d[nestedKey];
        if (Array.isArray(d?.data)) return d.data;
        return [];
      };

      setLiveContext({
        orders: unwrapArray(ordersRes, "orders"),
        coupons: unwrapArray(couponsRes, "coupons"),
        services: unwrapArray(servicesRes, "services")
      });
      setSyncStatus("ready");
    };

    syncLiveContext();
    return () => {
      active = false;
    };
  }, [isOpen, userRole]);

  // Close with Escape & gently focus input on desktop
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    if (typeof window !== "undefined" && window.innerWidth >= 768) {
      const t = setTimeout(() => inputRef.current?.focus(), 180);
      return () => {
        clearTimeout(t);
        window.removeEventListener("keydown", onKeyDown);
      };
    }

    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  if (userRole !== "user") {
    return null;
  }

  const updateLanguage = (nextLang) => {
    setSelectedLang(nextLang);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, nextLang);
    } catch {
      // ignore
    }
  };

  const handleCopyCode = async (code) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const el = document.createElement("textarea");
      el.value = code;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopiedCode(code);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedCode(""), 1800);
  };

  // Match an explicit order ID inside user message (e.g. #A1B2C3 or 6+ hex chars containing a digit)
  const findOrderByMessage = (rawMsg) => {
    if (!liveContext.orders.length) return null;
    const explicit = rawMsg.match(/(?:#|\border\s*(?:id|no|num|number|#)?\s*)([a-f0-9]{4,24})\b/i);
    const candidates = [];
    if (explicit?.[1]) candidates.push(explicit[1].toLowerCase());

    const hexTokens = rawMsg.match(/\b[a-f0-9]{6,24}\b/gi) || [];
    for (const tok of hexTokens) {
      if (/\d/.test(tok)) candidates.push(tok.toLowerCase());
    }

    for (const cand of candidates) {
      const found = liveContext.orders.find((o) =>
        String(o?._id || "").toLowerCase().endsWith(cand) ||
        String(o?._id || "").toLowerCase() === cand
      );
      if (found) return found;
    }
    return null;
  };

  // Match real service names/categories from DB
  const findMatchingServices = (normalized) => {
    if (!liveContext.services.length || normalized.length < 3) return [];
    const stopWords = new Set([
      "what", "show", "give", "tell", "about", "with", "from", "have", "need",
      "want", "your", "this", "that", "does", "service", "services", "price",
      "cost", "book", "buy", "order", "rate", "plan", "plans", "kya", "hai",
      "dikhao", "batavo", "che", "maro", "mera", "active", "available", "help"
    ]);
    const tokens = normalized
      .split(" ")
      .filter((t) => t.length >= 3 && !stopWords.has(t));
    if (!tokens.length) return [];

    return liveContext.services
      .map((s) => {
        const hay = normalizeText(
          `${s?.name || s?.title || ""} ${s?.category || ""} ${s?.description || ""}`
        );
        const hits = tokens.reduce((acc, tok) => acc + (hay.includes(tok) ? 1 : 0), 0);
        return { service: s, hits };
      })
      .filter((entry) => entry.hits > 0)
      .sort((a, b) => b.hits - a.hits)
      .slice(0, 3)
      .map((entry) => entry.service);
  };

  const buildOrderStatusReply = (order, lang, isSpecific = false) => {
    const id = getShortId(order);
    const title = getOrderTitle(order);
    const status = order?.status || "Pending";
    const amt = getOrderAmount(order);
    const dateStr = formatOrderDate(order?.createdAt);
    const meta = [amt, dateStr].filter(Boolean).join(" · ");
    const metaSuffix = meta ? ` (${meta})` : "";

    if (lang === "Gujarati") {
      return {
        text: isSpecific
          ? `Order **#${id}** (**${title}**)${metaSuffix} hal **${status}** status par che.`
          : `Tamaro latest order **#${id}** (**${title}**)${metaSuffix} hal **${status}** status par che.\nTotal records: **${liveContext.orders.length}**.`,
        action: { label: labels.myOrders, path: "/my-orders" }
      };
    }
    if (lang === "Hindi") {
      return {
        text: isSpecific
          ? `Order **#${id}** (**${title}**)${metaSuffix} abhi **${status}** stage par hai.`
          : `Aapka latest order **#${id}** (**${title}**)${metaSuffix} abhi **${status}** stage par hai.\nTotal records: **${liveContext.orders.length}**.`,
        action: { label: labels.myOrders, path: "/my-orders" }
      };
    }
    return {
      text: isSpecific
        ? `Order **#${id}** (**${title}**)${metaSuffix} is currently **${status}**.`
        : `Your latest order **#${id}** (**${title}**)${metaSuffix} is currently **${status}**.\nTotal records on file: **${liveContext.orders.length}**.`,
      action: { label: labels.myOrders, path: "/my-orders" }
    };
  };

  const buildResponseByIntent = (intentId, rawMsg, lang) => {
    const orders = liveContext.orders;
    const coupons = liveContext.coupons;
    const services = liveContext.services;
    const latestOrder = orders[0];

    switch (intentId) {
      case "order_latest": {
        if (latestOrder) return buildOrderStatusReply(latestOrder, lang, false);
        if (lang === "Gujarati") {
          return {
            text: `Tamara account ma hal koi active ${labels.orders.toLowerCase()} nathi. **${labels.services}** mathi navu booking kari shako cho.`,
            action: { label: `Browse ${labels.services}`, path: "/services" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: `Aapke account mein abhi koi ${labels.orders.toLowerCase()} nahi mila. **${labels.services}** catalog se naya order place kar sakte hain.`,
            action: { label: `Browse ${labels.services}`, path: "/services" }
          };
        }
        return {
          text: `You don't have any ${labels.orders.toLowerCase()} yet. Visit **${labels.services}** to place your first request.`,
          action: { label: `Browse ${labels.services}`, path: "/services" }
        };
      }

      case "order_summary": {
        if (!orders.length) {
          return {
            text:
              lang === "Gujarati"
                ? `Tamara account ma hal **0** ${labels.orders.toLowerCase()} che.`
                : lang === "Hindi"
                ? `Aapke account mein abhi **0** ${labels.orders.toLowerCase()} hain.`
                : `You currently have **0** ${labels.orders.toLowerCase()} in your account.`,
            action: { label: `Browse ${labels.services}`, path: "/services" }
          };
        }

        const counts = orders.reduce((acc, o) => {
          const st = String(o?.status || "Pending").toLowerCase();
          acc[st] = (acc[st] || 0) + 1;
          return acc;
        }, {});

        const parts = Object.entries(counts)
          .map(([st, cnt]) => `**${cnt}** ${st}`)
          .join(" · ");
        const recentId = getShortId(latestOrder);
        const recentStatus = latestOrder?.status || "Pending";

        if (lang === "Gujarati") {
          return {
            text: `Tamara total **${orders.length}** ${labels.orders.toLowerCase()} che: ${parts}.\nLatest: **#${recentId}** (${recentStatus}).`,
            action: { label: labels.myOrders, path: "/my-orders" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: `Aapke total **${orders.length}** ${labels.orders.toLowerCase()} hain: ${parts}.\nLatest: **#${recentId}** (${recentStatus}).`,
            action: { label: labels.myOrders, path: "/my-orders" }
          };
        }
        return {
          text: `You have **${orders.length}** total ${labels.orders.toLowerCase()}: ${parts}.\nMost recent: **#${recentId}** (${recentStatus}).`,
          action: { label: labels.myOrders, path: "/my-orders" }
        };
      }

      case "order_howto": {
        if (lang === "Gujarati") {
          return {
            text: `1. **${labels.services}** kholi ne item **${labels.cart}** ma add karo.\n2. Cart ma coupon code ane address (state/city) bharo.\n3. Checkout & payment complete karo — order seedhu **${labels.myOrders}** ma dekhase.`,
            action: { label: `Open ${labels.services}`, path: "/services" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: `1. **${labels.services}** se item choose karke **${labels.cart}** mein add karein.\n2. Cart mein coupon code aur state/city details fill karein.\n3. Payment complete karein — status **${labels.myOrders}** mein mil jayega.`,
            action: { label: `Open ${labels.services}`, path: "/services" }
          };
        }
        return {
          text: `1. Pick an item in **${labels.services}** and add it to your **${labels.cart}**.\n2. Apply any eligible coupon and fill in your state/city details.\n3. Complete checkout — track updates and download your invoice from **${labels.myOrders}**.`,
          action: { label: `Open ${labels.services}`, path: "/services" }
        };
      }

      case "coupons_active": {
        if (coupons.length > 0) {
          const list = coupons
            .slice(0, 4)
            .map((c) => {
              const disc =
                c.type === "percent" ? `${c.value}% off` : `₹${c.value} off`;
              const min =
                Number(c.minOrder) > 0 ? ` · min ₹${Number(c.minOrder).toLocaleString("en-IN")}` : "";
              return `\`${c.code}\` — ${disc}${min}`;
            })
            .join("\n");

          const head =
            lang === "Gujarati"
              ? "Hal active coupons:\n"
              : lang === "Hindi"
              ? "Abhi active coupons:\n"
              : "Active offers right now:\n";

          return {
            text: `${head}${list}`,
            copyCode: coupons[0]?.code || "",
            action: { label: `Open ${labels.cart}`, path: "/cart" }
          };
        }

        if (lang === "Gujarati") {
          return {
            text: "Hal koi live coupon list sync thai nathi. Checkout page par available promo codes check kari shako cho (jem ke `WELCOME100` jo active hoy to).",
            action: { label: `Open ${labels.cart}`, path: "/cart" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: "Abhi koi active coupon list sync nahi hui. Checkout par eligible promo codes check kar sakte hain (jaise `WELCOME100` agar enabled ho).",
            action: { label: `Open ${labels.cart}`, path: "/cart" }
          };
        }
        return {
          text: "No live promo list was returned right now. Check the coupon field at checkout for currently enabled codes (for example, `WELCOME100` if active on your workspace).",
          action: { label: `Open ${labels.cart}`, path: "/cart" }
        };
      }

      case "coupon_issues": {
        if (lang === "Gujarati") {
          return {
            text: "Coupon apply na thato hoy to aa 3 vastu check karo:\n• Code ni **spelling** (spaces vagar).\n• Tamaro cart **category** ane **minimum amount** match thay che ke nahi.\n• Coupon expired na hoy.",
            action: { label: `Check ${labels.cart}`, path: "/cart" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: "Coupon apply nahi ho raha toh ye 3 cheezein check karein:\n• Exact **spelling** (bina extra space ke).\n• Service **category** aur **minimum order amount** match hona chahiye.\n• Coupon expire na hua ho.",
            action: { label: `Check ${labels.cart}`, path: "/cart" }
          };
        }
        return {
          text: "If a coupon isn't applying, check:\n• Exact code spelling with no extra spaces.\n• Eligible **category** and **minimum cart amount** (validated server-side).\n• Expiry status or prior usage limit.",
          action: { label: `Check ${labels.cart}`, path: "/cart" }
        };
      }

      case "gst_pricing": {
        if (lang === "Gujarati") {
          return {
            text: "Subtotal par pehla eligible **coupon discount** lage che ane pachhi **GST** server-side calculate thay che — final breakdown checkout ane PDF invoice banne ma dekhase.",
            action: { label: `Open ${labels.cart}`, path: "/cart" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: "Subtotal par pehle eligible **coupon discount** apply hota hai, uske baad **GST** server-side calculate hota hai. Final breakup checkout aur PDF invoice mein dikh jayega.",
            action: { label: `Open ${labels.cart}`, path: "/cart" }
          };
        }
        return {
          text: "Pricing is validated server-side: eligible **coupon discounts** apply first, followed by **GST calculation**. You'll see the full line-by-line breakdown at checkout and on your PDF invoice.",
          action: { label: `Open ${labels.cart}`, path: "/cart" }
        };
      }

      case "payment_methods": {
        if (lang === "Gujarati") {
          return {
            text: "Checkout par **UPI** ane **Card** payment flows available che. Confirmation pachhi order tarat **My Orders** ma dekhase.",
            action: { label: `Open ${labels.cart}`, path: "/cart" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: "Checkout par **UPI** aur **Card** payment options available hain. Payment verify hote hi order **My Orders** mein save ho jata hai.",
            action: { label: `Open ${labels.cart}`, path: "/cart" }
          };
        }
        return {
          text: "Checkout supports **UPI** and **Card** payment flows. Once captured, your request appears immediately in **My Orders** with its invoice.",
          action: { label: `Open ${labels.cart}`, path: "/cart" }
        };
      }

      case "payment_failed": {
        if (lang === "Gujarati") {
          return {
            text: "Jo payment fail thayu hoy ane paisa kapaya hoy, to duplicate payment **na karo**. Aava transactions generally **24–48 hours** ma original account ma reverse thay che. Problem rahe to `support@hpsolutions.com` par transaction details moklo.",
            action: { label: "Support Center", path: "/support" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: "Agar payment fail hua aur amount deduct hua ho, toh dubara pay **mat karein**. Failed transactions typically **24–48 hours** mein original source par wapas aa jate hain. Issue bana rahe toh `support@hpsolutions.com` par details bhej dein.",
            action: { label: "Support Center", path: "/support" }
          };
        }
        return {
          text: "If a payment failed after deduction, avoid paying a second time right away. Uncaptured amounts generally reverse to your original source in **24–48 hours**. If it stays pending, reach out at `support@hpsolutions.com`.",
          action: { label: "Support Center", path: "/support" }
        };
      }

      case "refund_policy": {
        if (lang === "Gujarati") {
          return {
            text: "Rejected orders ke failed payments mate refund original payment account ma **24–48 hours** ma initiate thay che. Status **My Orders** ma check kari shako cho.",
            action: { label: labels.myOrders, path: "/my-orders" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: "Rejected order ya failed payment ke liye refund original account mein typically **24–48 hours** mein initiate ho jata hai. Details **My Orders** mein dekh sakte hain.",
            action: { label: labels.myOrders, path: "/my-orders" }
          };
        }
        return {
          text: "For rejected orders or failed payments, refunds are typically initiated back to the original payment source within **24–48 hours**. Check order status updates in **My Orders**.",
          action: { label: labels.myOrders, path: "/my-orders" }
        };
      }

      case "cancel_order": {
        if (lang === "Gujarati") {
          return {
            text: "Pending order cancel ke edit karva mate **My Orders** juo athva `support@hpsolutions.com` par order ID sathe contact karo. Manager approval pachhi cancellation mate support team madad karse.",
            action: { label: labels.myOrders, path: "/my-orders" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: "Pending order cancel ya update karne ke liye **My Orders** check karein, ya order ID ke saath `support@hpsolutions.com` par message karein. Approved orders ke liye support team assist karegi.",
            action: { label: labels.myOrders, path: "/my-orders" }
          };
        }
        return {
          text: "To cancel or edit a pending request, open **My Orders** or contact `support@hpsolutions.com` with your short order ID. Requests already approved by a manager may require manual review before reversal.",
          action: { label: labels.myOrders, path: "/my-orders" }
        };
      }

      case "invoice_download": {
        if (lang === "Gujarati") {
          return {
            text: "Tamara completed/placed orders na **PDF invoices** tame **My Orders** page mathi game tyare download kari shako cho.",
            action: { label: "Open Invoices", path: "/my-orders" }
          };
        }
        if (lang === "Hindi") {
          return {
            text: "Aap apne **PDF invoices** aur GST breakup seedha **My Orders** page se download kar sakte hain.",
            action: { label: "Open Invoices", path: "/my-orders" }
          };
        }
        return {
          text: "Automated **PDF invoices** (with item totals and GST breakdown) are available directly inside **My Orders**.",
          action: { label: "Open Invoices", path: "/my-orders" }
        };
      }

      case "services_catalog": {
        if (services.length > 0) {
          const topList = services
            .slice(0, 4)
            .map((s) => {
              const name = s?.name || s?.title || "Service";
              const price = formatMoney(s?.price);
              return price ? `**${name}** (${price})` : `**${name}**`;
            })
            .join("\n");
          const head =
            lang === "Gujarati"
              ? `Available **${labels.services}** (${services.length} total):\n`
              : lang === "Hindi"
              ? `Available **${labels.services}** (${services.length} total):\n`
              : `Available in **${labels.services}** (${services.length} listed):\n`;
          return {
            text: `${head}${topList}`,
            action: { label: `View All ${labels.services}`, path: "/services" }
          };
        }
        return {
          text:
            lang === "Gujarati"
              ? `Tamne **${labels.services}** catalog ma badha plans, categories, ane live prices mali jase.`
              : lang === "Hindi"
              ? `Aap **${labels.services}** catalog mein saare plans, categories, aur prices dekh kar book kar sakte hain.`
              : `Browse categories, details, and pricing directly in the **${labels.services}** catalog.`,
          action: { label: `Browse ${labels.services}`, path: "/services" }
        };
      }

      case "cart_help": {
        return {
          text:
            lang === "Gujarati"
              ? `**${labels.cart}** ma tame quantity adjust kari shako cho, items remove kari shako cho, ane coupon code sathe checkout kari shako cho.`
              : lang === "Hindi"
              ? `**${labels.cart}** mein aap items manage kar sakte hain, quantity update kar sakte hain, aur coupon apply karke checkout kar sakte hain.`
              : `Manage quantities, remove items, apply coupons, and complete GST checkout inside your **${labels.cart}**.`,
          action: { label: `Open ${labels.cart}`, path: "/cart" }
        };
      }

      case "wishlist_help": {
        return {
          text:
            lang === "Gujarati"
              ? `Pasand aavela items **${labels.wishlist}** ma save rahe che, jethi pachi ek click ma cart ma add kari shakay.`
              : lang === "Hindi"
              ? `Save kiye gaye items aapki **${labels.wishlist}** mein rehte hain taaki baad mein seedha cart mein daal sakein.`
              : `Items you save appear in **${labels.wishlist}**, so you can compare and move them to your cart anytime.`,
          action: { label: `Open ${labels.wishlist}`, path: "/wishlist" }
        };
      }

      case "address_location": {
        return {
          text:
            lang === "Gujarati"
              ? "Checkout vakhte **Indian state ane city** dropdown cascading validation sathe available che. Gujarat (Ahmedabad sahit) ane bija major states support thay che."
              : lang === "Hindi"
              ? "Checkout mein **Indian state aur city** cascading dropdowns ke saath validate hote hain. Gujarat (Ahmedabad samet) aur baaki states supported hain."
              : "Checkout includes cascading **Indian state & city** selection with validation. Simply pick your state to load matching cities before completing your request.",
          action: { label: `Open ${labels.cart}`, path: "/cart" }
        };
      }

      case "account_profile": {
        return {
          text:
            lang === "Gujarati"
              ? "Tamaru naam ane profile photo **Profile Overview** page mathi update kari shako cho."
              : lang === "Hindi"
              ? "Aap apna naam aur profile photo **Profile Overview** page se update kar sakte hain."
              : "You can update your display name and profile image anytime from **Profile Overview**.",
          action: { label: "Open Profile", path: "/profile" }
        };
      }

      case "password_login": {
        return {
          text:
            lang === "Gujarati"
              ? "Password bhuli gaya hoy to login page par **Forgot Password** click karo — email + Date of Birth verify kari ne single-use reset link/step thi navo password set thay che. Security mate inactivity par session auto-logout thay che."
              : lang === "Hindi"
              ? "Password bhul gaye ho toh login page par **Forgot Password** use karein — email + DOB verify karke naya password set kar sakte hain. Security ke liye idle timeout ke baad session auto-logout hota hai."
              : "Use **Forgot Password** on the login page to reset via email + Date of Birth verification (single-use 10-minute reset token). Note that inactive sessions auto-expire for security (30 min for Client, 15 min for Admin tiers).",
          action: { label: "Open Profile", path: "/profile" }
        };
      }

      case "security_privacy": {
        return {
          text:
            lang === "Gujarati"
              ? "Accounts **JWT authentication**, **Bcrypt password hashing**, rate-limited password recovery, ane role-guard middleware thi protected che."
              : lang === "Hindi"
              ? "Accounts **JWT authentication**, **Bcrypt password hashing**, rate-limited password recovery, aur server-side role guards se protected hain."
              : "Your workspace uses **JWT authentication**, **Bcrypt password hashing**, rate-limited recovery checks, and strict server-side role validation across protected routes."
        };
      }

      case "reviews_feedback": {
        return {
          text:
            lang === "Gujarati"
              ? "Order complete thay pachhi tame tamaro rating ane feedback direct **My Orders** ke service page par submit kari shako cho."
              : lang === "Hindi"
              ? "Order complete hone ke baad aap apna rating aur feedback **My Orders** ya service details page se share kar sakte hain."
              : "You can submit ratings and reviews after completing a request — feedback helps admins track service quality.",
          action: { label: labels.myOrders, path: "/my-orders" }
        };
      }

      case "notifications_help": {
        return {
          text:
            lang === "Gujarati"
              ? "Order status badlay tyare top header ma **bell icon** par notification update dekhase (active tab ma automatic refresh thay che)."
              : lang === "Hindi"
              ? "Order status update hone par top navbar ke **bell icon** mein alert dikhta hai. Browser tab active hone par alerts automatically refresh hote hain."
              : "Order updates appear under the **notification bell** in the top bar. Polling pauses automatically when the browser tab is hidden to save bandwidth."
        };
      }

      case "demo_sandbox": {
        return {
          text:
            lang === "Gujarati"
              ? "Demo Sandbox accounts real data thi alag rakhel che. Demo mode ma role switcher thi **Client, Manager, Admin, SuperAdmin** explore kari shako cho."
              : lang === "Hindi"
              ? "Demo Sandbox accounts real production data se isolated hain. Demo mode mein aap **Client, Manager, Admin, aur SuperAdmin** views test kar sakte hain."
              : "Sandbox demo accounts are separated from real records so you can explore **Client, Manager, Admin, and SuperAdmin** workflows safely without touching production data."
        };
      }

      case "human_support": {
        return {
          text:
            lang === "Gujarati"
              ? "Direct team support mate `support@hpsolutions.com` par email karo athva **Support Center** kholi ne message moklo."
              : lang === "Hindi"
              ? "Team se seedha connect karne ke liye `support@hpsolutions.com` par email karein ya **Support Center** page open karein."
              : "For manual assistance, email `support@hpsolutions.com` or open the **Support Center** page.",
          action: { label: "Support Center", path: "/support" }
        };
      }

      case "language_switch": {
        const lower = normalizeText(rawMsg);
        const target = lower.includes("gujarati") || lower.includes("gujlish")
          ? "Gujarati"
          : lower.includes("hindi") || lower.includes("hinglish")
          ? "Hindi"
          : "English";
        updateLanguage(target);
        return {
          text:
            target === "Gujarati"
              ? "Language **Gujarati** par set thai gai che. Have orders, coupons ke services vishe puchi shako cho."
              : target === "Hindi"
              ? "Language **Hindi** set ho gayi hai. Ab aap orders, coupons, ya services ke baare mein poochh sakte hain."
              : "Switched to **English**. Ask me about orders, coupons, invoices, or account help."
        };
      }

      case "capabilities_help": {
        return {
          text:
            lang === "Gujarati"
              ? "Hu tamne aa badha ma madad kari shaku chu:\n• Live **Order status** & ID lookup\n• **Active coupons** & GST breakup\n• **Invoices**, refunds & cancellation\n• **Services**, cart, wishlist & account help"
              : lang === "Hindi"
              ? "Main in sab mein turant madad kar sakta hoon:\n• Live **Order status** & ID tracking\n• **Active coupons** & GST breakup\n• **Invoices**, refunds & cancellation\n• **Services**, cart, wishlist & account help"
              : "Here's what I can help with right away:\n• Live **order tracking** & order ID lookup\n• **Active coupons**, GST & pricing breakdown\n• **Invoices**, refunds & cancellations\n• **Services**, cart, wishlist & account settings"
        };
      }

      case "how_are_you": {
        return {
          text:
            lang === "Gujarati"
              ? "Baju mast, thanks! Tamari aaj su madad karu?"
              : lang === "Hindi"
              ? "Main badhiya hoon, shukriya! Aapka kya check karna hai?"
              : "Doing well, thanks. What can I help you check today?"
        };
      }

      case "greeting": {
        return {
          text:
            lang === "Gujarati"
              ? "Kem cho! Tamara orders, coupons, ke services mate puchi shako cho."
              : lang === "Hindi"
              ? "Namaste! Apne orders, active coupons, ya services ke baare mein bataiye."
              : "Hello. What can I help you look up — orders, coupons, invoices, or services?"
        };
      }

      case "thanks": {
        return {
          text:
            lang === "Gujarati"
              ? "Tamaro aabhar! Biju kai jarur hoy to puchi lejo."
              : lang === "Hindi"
              ? "Aapka swagat hai! Koi aur sawal ho toh poochh lena."
              : "Happy to help. Let me know if you need anything else."
        };
      }

      case "bye": {
        return {
          text:
            lang === "Gujarati"
              ? "Aavjo! Jarur pade tyare chat kholi lejo."
              : lang === "Hindi"
              ? "Alvida! Zaroorat pade toh kabhi bhi message kar dena."
              : "Take care. Feel free to reopen this chat anytime."
        };
      }

      case "acknowledgement": {
        return {
          text:
            lang === "Gujarati"
              ? "Barabar! Biju kai check karvu hoy to kaho."
              : lang === "Hindi"
              ? "Theek hai! Kuch aur check karna ho toh bataiye."
              : "Got it. Let me know if there's anything else I can check."
        };
      }

      default:
        return null;
    }
  };

  const evaluateLocalEngine = (rawMsg, fallbackLang) => {
    const normalized = normalizeText(rawMsg);
    const replyLang = detectReplyLang(normalized, fallbackLang);

    // 1. Exact Order ID match from user's live DB orders
    const matchedOrder = findOrderByMessage(rawMsg);
    if (matchedOrder) {
      return {
        reply: buildOrderStatusReply(matchedOrder, replyLang, true),
        confidence: 100
      };
    }

    // 2. Score all structured intents
    let bestRule = null;
    let bestScore = 0;

    for (const rule of INTENT_RULES) {
      const rawScore = scoreIntent(normalized, rule);
      if (rawScore <= 0) continue;
      const weighted = rawScore + rule.priority * 0.15;
      if (weighted > bestScore) {
        bestScore = weighted;
        bestRule = rule;
      }
    }

    // 3. If user typed a specific service name from DB, surface exact live pricing
    const matchedServices = findMatchingServices(normalized);
    if (
      matchedServices.length > 0 &&
      (!bestRule || bestRule.id === "services_catalog" || bestScore < 4.5)
    ) {
      const list = matchedServices
        .map((s) => {
          const name = s?.name || s?.title || "Service";
          const price = formatMoney(s?.price);
          const cat = s?.category ? ` · ${s.category}` : "";
          return price ? `**${name}** (${price}${cat})` : `**${name}**${cat}`;
        })
        .join("\n");
      const head =
        replyLang === "Gujarati"
          ? "Tamari search sathe match thati services:\n"
          : replyLang === "Hindi"
          ? "Aapki query se matching services:\n"
          : "Matching items in catalog:\n";
      return {
        reply: {
          text: `${head}${list}`,
          action: { label: `Browse ${labels.services}`, path: "/services" }
        },
        confidence: 10
      };
    }

    if (bestRule) {
      return {
        reply: buildResponseByIntent(bestRule.id, rawMsg, replyLang),
        confidence: bestScore
      };
    }

    // 4. Default catch-all
    const catchAll =
      replyLang === "Gujarati"
        ? `Hu tamne **${labels.orders.toLowerCase()}**, **active coupons**, **invoices**, **refunds**, ke **${labels.services.toLowerCase()}** mate madad kari shaku chu. Niche mathi topic select karo athva thodu clear lakho.`
        : replyLang === "Hindi"
        ? `Main **${labels.orders.toLowerCase()}**, **active coupons**, **invoices**, **refunds**, ya **${labels.services.toLowerCase()}** mein madad kar sakta hoon. Niche diye quick option try karein ya thoda detail likhein.`
        : `I can help with **${labels.orders.toLowerCase()}**, **active coupons**, **invoices**, **refunds**, and **${labels.services.toLowerCase()}**. Try a quick topic below or ask with a bit more detail.`;

    return {
      reply: {
        text: catchAll,
        action: { label: `Browse ${labels.services}`, path: "/services" }
      },
      confidence: 0
    };
  };

  const handleSend = async (manualMsg = null) => {
    const msgText = (manualMsg !== null ? manualMsg : input).trim();
    if (!msgText || isTyping) return;

    const currentLang = selectedLang || "English";
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-u`, text: msgText, isBot: false }
    ]);
    setInput("");
    setIsTyping(true);

    const local = evaluateLocalEngine(msgText, currentLang);

    // High-confidence local matches & live DB queries answer instantly without waiting on external API limits
    if (local.confidence >= 3.2) {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-b`,
            text: local.reply.text,
            action: local.reply.action || null,
            copyCode: local.reply.copyCode || "",
            isBot: true
          }
        ]);
        setIsTyping(false);
      }, 280);
      return;
    }

    // Open-ended queries try the backend chat endpoint with a short timeout, then fall back smoothly
    try {
      const response = await api.post(
        "/support/chat",
        { message: msgText, language: currentLang },
        { timeout: 6500 }
      );

      const apiText = response?.data?.reply;
      if (apiText && String(apiText).trim()) {
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-b`,
            text: String(apiText).trim(),
            action: local.confidence > 0 ? local.reply.action || null : null,
            isBot: true
          }
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `${Date.now()}-b`,
            text: local.reply.text,
            action: local.reply.action || null,
            copyCode: local.reply.copyCode || "",
            isBot: true
          }
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `${Date.now()}-b`,
          text: local.reply.text,
          action: local.reply.action || null,
          copyCode: local.reply.copyCode || "",
          isBot: true
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const activeChips = QUICK_PROMPTS[selectedLang] || QUICK_PROMPTS.English;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 font-sans">
      {/* Minimal Trigger Pill */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.18 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => setIsOpen(true)}
            aria-label="Open support chat"
            className="flex items-center gap-2.5 bg-[#0C0F16] hover:bg-[#121621] text-zinc-100 pl-3.5 pr-4 py-3 rounded-full border border-white/15 hover:border-white/30 shadow-[0_12px_35px_rgba(0,0,0,0.65)] transition-colors"
          >
            <span className="relative flex items-center justify-center">
              <MessageSquare size={17} className="text-zinc-200" />
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 border border-[#0C0F16]" />
            </span>
            <span className="text-xs font-semibold tracking-wide">Chat</span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Clean Obsidian Support Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="H&P Support Chat"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="w-[calc(100vw-2rem)] sm:w-[392px] h-[560px] max-h-[82vh] bg-[#0B0E14] rounded-2xl flex flex-col border border-white/10 shadow-[0_24px_70px_rgba(0,0,0,0.8)] overflow-hidden"
          >
            {/* Header */}
            <div className="px-4 py-3.5 bg-[#0E121A] border-b border-white/[0.08] flex justify-between items-center shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center shrink-0 relative">
                  <Headphones size={17} className="text-zinc-200" />
                  <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-[#0E121A]" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold text-white tracking-tight truncate">
                    H&P Support
                  </h3>
                  <p className="text-[11px] text-zinc-400 truncate">
                    {syncStatus === "syncing"
                      ? "Syncing orders & offers..."
                      : "Orders, coupons & help"}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    const next =
                      LANG_ORDER[(LANG_ORDER.indexOf(selectedLang) + 1) % LANG_ORDER.length];
                    updateLanguage(next);
                  }}
                  title="Switch language"
                  className="px-2 py-1.5 rounded-lg hover:bg-white/[0.07] text-[11px] font-medium text-zinc-300 flex items-center gap-1 transition-colors"
                >
                  <Globe size={13} className="text-zinc-400" />
                  {selectedLang.slice(0, 2).toUpperCase()}
                </button>

                <button
                  type="button"
                  onClick={() => initWelcome(selectedLang)}
                  title="Reset conversation"
                  aria-label="Reset conversation"
                  className="p-2 rounded-lg hover:bg-white/[0.07] text-zinc-400 hover:text-zinc-100 transition-colors"
                >
                  <RotateCcw size={14} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close chat"
                  aria-label="Close chat"
                  className="p-2 rounded-lg hover:bg-white/[0.07] text-zinc-400 hover:text-zinc-100 transition-colors"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 p-4 overflow-y-auto space-y-3.5 custom-scrollbar bg-[#090C12]">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col ${m.isBot ? "items-start" : "items-end"}`}
                >
                  <div
                    className={`px-3.5 py-2.5 rounded-2xl text-[13px] max-w-[86%] leading-relaxed ${
                      m.isBot
                        ? "bg-white/[0.05] text-zinc-200 rounded-tl-md border border-white/[0.07]"
                        : "bg-zinc-100 text-zinc-950 font-medium rounded-tr-md"
                    }`}
                  >
                    {renderFormattedText(m.text, m.isBot)}
                  </div>

                  {/* Subtle inline language pills on welcome message */}
                  {m.showLangRow && (
                    <div className="flex gap-1.5 mt-2 flex-wrap">
                      {LANG_ORDER.map((lang) => {
                        const active = selectedLang === lang;
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() => {
                              updateLanguage(lang);
                              initWelcome(lang);
                            }}
                            className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition-colors ${
                              active
                                ? "bg-white text-zinc-950 border-white"
                                : "bg-white/[0.03] text-zinc-400 border-white/10 hover:text-zinc-100 hover:border-white/25"
                            }`}
                          >
                            {lang}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Copy coupon + navigation actions */}
                  {m.isBot && (m.action || m.copyCode) && (
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      {m.copyCode && (
                        <button
                          type="button"
                          onClick={() => handleCopyCode(m.copyCode)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.1] text-zinc-200 border border-white/10 text-[11px] font-medium transition-colors"
                        >
                          {copiedCode === m.copyCode ? (
                            <>
                              <Check size={12} className="text-emerald-400" />
                              Copied
                            </>
                          ) : (
                            <>
                              <Copy size={12} className="text-zinc-400" />
                              Copy {m.copyCode}
                            </>
                          )}
                        </button>
                      )}

                      {m.action && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsOpen(false);
                            navigate(m.action.path);
                          }}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white text-zinc-200 hover:text-zinc-950 border border-white/10 text-[11px] font-medium transition-colors"
                        >
                          {m.action.label}
                          <ArrowUpRight size={12} />
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {/* Subtle Typing Dots */}
              {isTyping && (
                <div className="bg-white/[0.05] border border-white/[0.07] px-3.5 py-3 rounded-2xl rounded-tl-md inline-flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-pulse" />
                  <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-pulse [animation-delay:0.15s]" />
                  <span className="w-1.5 h-1.5 bg-zinc-400 rounded-full animate-pulse [animation-delay:0.3s]" />
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Quick Prompts */}
            <div className="px-3 py-2 bg-[#0B0E14] border-t border-white/[0.06] flex gap-1.5 overflow-x-auto shrink-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {activeChips.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => handleSend(chip)}
                  className="whitespace-nowrap px-2.5 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.08] text-[11px] font-medium text-zinc-300 hover:text-white transition-colors shrink-0"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="p-3 bg-[#0E121A] border-t border-white/[0.08] flex items-center gap-2 shrink-0"
            >
              <input
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                className="flex-1 min-w-0 bg-white/[0.04] border border-white/10 focus:border-white/30 px-3.5 py-2.5 rounded-xl outline-none text-[13px] text-zinc-100 placeholder-zinc-500 transition-colors"
                placeholder={
                  selectedLang === "Gujarati"
                    ? "Order, coupon ke madad vishe lakho..."
                    : selectedLang === "Hindi"
                    ? "Order, coupon ya help ke baare mein likhein..."
                    : "Ask about orders, coupons, or help..."
                }
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                aria-label="Send message"
                className="p-2.5 rounded-xl bg-white hover:bg-zinc-200 disabled:opacity-25 disabled:hover:bg-white text-zinc-950 transition-colors shrink-0"
              >
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Chatbot;