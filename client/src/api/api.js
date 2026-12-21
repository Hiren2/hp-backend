import axios from "axios";
import { getToken, clearAuth } from "../utils/auth";

let isLoggingOut = false;

const api = axios.create({
  baseURL:
    process.env.REACT_APP_API_URL || "https://hp-backend-ec7x.onrender.com/api",
  timeout: 20000
});

api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

const triggerSessionReset = (reason = "expired") => {
  if (isLoggingOut) return;
  isLoggingOut = true;

  clearAuth();
  localStorage.setItem("app_logout", Date.now().toString());

  if (!window.location.pathname.includes("/login")) {
    window.location.replace(`/login?${reason}=true`);
  }

  setTimeout(() => {
    isLoggingOut = false;
  }, 1500);
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = String(error.response?.data?.message || "").toLowerCase();
    const requestUrl = String(error.config?.url || "").toLowerCase();

    const isAuthEndpoint =
      requestUrl.includes("/auth/login") ||
      requestUrl.includes("/auth/register") ||
      requestUrl.includes("/auth/verify-dob") ||
      requestUrl.includes("/auth/reset-password");

    if (isAuthEndpoint) {
      return Promise.reject(error);
    }

    if (status === 403 && message.includes("sandbox mode")) {
      return Promise.reject(error);
    }

    if (
      status === 403 &&
      (message.includes("suspend") ||
        message.includes("blocked") ||
        message.includes("deactivated"))
    ) {
      triggerSessionReset("suspended");
      return Promise.reject(error);
    }

    if (status === 401) {
      triggerSessionReset("expired");
    }

    return Promise.reject(error);
  }
);

export default api;