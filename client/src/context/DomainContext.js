import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo
} from "react";

export const DOMAIN_PRESETS = {
  marketplace: {
    id: "marketplace",
    name: "Enterprise Marketplace",
    shortLabel: "Marketplace",
    portalSubtitle: "Enterprise Portal",
    tagline: "Multi-role service marketplace & operations suite",
    accent: "cyan",
    labels: {
      services: "Services",
      servicesLong: "Services Marketplace",
      manageServices: "Manage Services",
      orders: "Orders",
      myOrders: "My Orders",
      manageOrders: "Manage Orders",
      assignedOrders: "Assigned Orders",
      allOrders: "All Orders",
      cart: "Cart",
      cartLong: "Service Cart",
      wishlist: "Wishlist",
      wishlistLong: "Saved Items",
      users: "Users",
      manageUsers: "Manage Users",
      feedback: "Feedback",
      feedbackLong: "Feedback Hub",
      roles: {
        user: "Client",
        manager: "Manager",
        admin: "Admin",
        superadmin: "SuperAdmin"
      }
    }
  },
  hospital: {
    id: "hospital",
    name: "Healthcare & Clinic OS",
    shortLabel: "Hospital",
    portalSubtitle: "Clinical Command",
    tagline: "Patient care, ward workflows & clinical audit governance",
    accent: "emerald",
    labels: {
      services: "Care Plans",
      servicesLong: "Clinical Services",
      manageServices: "Manage Care Plans",
      orders: "Appointments",
      myOrders: "My Appointments",
      manageOrders: "Manage Appointments",
      assignedOrders: "Assigned Cases",
      allOrders: "All Appointments",
      cart: "Care Bag",
      cartLong: "Selected Procedures",
      wishlist: "Saved Care",
      wishlistLong: "Saved Treatments",
      users: "Patients & Staff",
      manageUsers: "Manage Staff",
      feedback: "Care Reviews",
      feedbackLong: "Patient Feedback",
      roles: {
        user: "Patient",
        manager: "Ward Lead",
        admin: "Medical Admin",
        superadmin: "Chief Director"
      }
    }
  },
  school: {
    id: "school",
    name: "Campus & Academy OS",
    shortLabel: "School",
    portalSubtitle: "Academic Portal",
    tagline: "Course enrollments, faculty approvals & campus governance",
    accent: "violet",
    labels: {
      services: "Programs",
      servicesLong: "Academic Programs",
      manageServices: "Manage Programs",
      orders: "Enrollments",
      myOrders: "My Enrollments",
      manageOrders: "Manage Admissions",
      assignedOrders: "Assigned Admissions",
      allOrders: "All Enrollments",
      cart: "Course Bag",
      cartLong: "Selected Programs",
      wishlist: "Shortlist",
      wishlistLong: "Shortlisted Courses",
      users: "Students & Faculty",
      manageUsers: "Manage Faculty",
      feedback: "Course Reviews",
      feedbackLong: "Campus Feedback",
      roles: {
        user: "Student",
        manager: "Coordinator",
        admin: "Dean / Admin",
        superadmin: "Chancellor"
      }
    }
  }
};

const DEMO_STORAGE_KEY = "hp_demo_domain_preset";
const LEGACY_STORAGE_KEY = "hp_domain_preset";

const readIsDemoUser = () => {
  try {
    const raw = localStorage.getItem("user");
    if (!raw) return false;
    return Boolean(JSON.parse(raw)?.isDemo);
  } catch {
    return false;
  }
};

const readSavedDemoDomain = () => {
  try {
    if (localStorage.getItem(LEGACY_STORAGE_KEY)) {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
    const saved = localStorage.getItem(DEMO_STORAGE_KEY);
    if (saved && DOMAIN_PRESETS[saved]) return saved;
  } catch {
    // Ignore storage access errors
  }
  return "marketplace";
};

const DomainContext = createContext({
  domainId: "marketplace",
  domain: DOMAIN_PRESETS.marketplace,
  setDomainId: () => {},
  presets: DOMAIN_PRESETS,
  getRoleLabel: (role) => role,
  isDemoDomainEnabled: false,
  syncDomainSession: () => {}
});

export function DomainProvider({ children }) {
  const [isDemoSession, setIsDemoSession] = useState(readIsDemoUser);
  const [demoDomainId, setDemoDomainId] = useState(readSavedDemoDomain);

  const syncDomainSession = useCallback(() => {
    const nextIsDemo = readIsDemoUser();
    setIsDemoSession(nextIsDemo);
    if (nextIsDemo) {
      setDemoDomainId(readSavedDemoDomain());
    }
  }, []);

  const setDomainId = useCallback((nextId) => {
    if (!DOMAIN_PRESETS[nextId]) return;
    // Only demo sandbox sessions can switch white-label modes
    if (!readIsDemoUser()) return;

    setIsDemoSession(true);
    setDemoDomainId(nextId);
    try {
      localStorage.setItem(DEMO_STORAGE_KEY, nextId);
    } catch {
      // Ignore storage write errors
    }
  }, []);

  // Multi-tab sync strictly isolated to demo sessions
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "user" || e.key === "token" || e.key === null) {
        syncDomainSession();
      } else if (
        e.key === DEMO_STORAGE_KEY &&
        e.newValue &&
        DOMAIN_PRESETS[e.newValue] &&
        readIsDemoUser()
      ) {
        setDemoDomainId(e.newValue);
      }
    };

    window.addEventListener("storage", onStorage);
    window.addEventListener("userProfileUpdated", syncDomainSession);
    window.addEventListener("focus", syncDomainSession);
    window.addEventListener("popstate", syncDomainSession);

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("userProfileUpdated", syncDomainSession);
      window.removeEventListener("focus", syncDomainSession);
      window.removeEventListener("popstate", syncDomainSession);
    };
  }, [syncDomainSession]);

  const effectiveDomainId = isDemoSession ? demoDomainId : "marketplace";

  const value = useMemo(() => {
    const domain =
      DOMAIN_PRESETS[effectiveDomainId] || DOMAIN_PRESETS.marketplace;
    const getRoleLabel = (role) => {
      const key = String(role || "").toLowerCase().trim();
      return domain.labels.roles[key] || role || "User";
    };
    return {
      domainId: effectiveDomainId,
      domain,
      setDomainId,
      presets: DOMAIN_PRESETS,
      getRoleLabel,
      isDemoDomainEnabled: isDemoSession,
      syncDomainSession
    };
  }, [effectiveDomainId, setDomainId, isDemoSession, syncDomainSession]);

  return (
    <DomainContext.Provider value={value}>{children}</DomainContext.Provider>
  );
}

export function useDomain() {
  return useContext(DomainContext);
}