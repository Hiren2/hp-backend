import { useEffect, useRef } from "react";
import Swal from "sweetalert2";
import { logout } from "./auth";

const WARNING_MS = 60 * 1000;

export default function useIdleTimeout(user) {
  const timerRef = useRef(null);
  const warningOpenRef = useRef(false);

  useEffect(() => {
    if (!user || user.isDemo) return;

    const role = String(user.role || "").toLowerCase().trim();
    const totalTimeoutMs =
      role === "admin" || role === "superadmin"
        ? 15 * 60 * 1000
        : 30 * 60 * 1000;

    const triggerWarning = () => {
      if (warningOpenRef.current) return;
      warningOpenRef.current = true;

      let countdownInterval;
      Swal.fire({
        title: "Session Expiring Soon",
        html: `No activity detected. Auto-logout in <b id="idle-sec" style="color:#22d3ee">60</b>s for security.`,
        icon: "warning",
        timer: WARNING_MS,
        timerProgressBar: true,
        showCancelButton: true,
        confirmButtonText: "Stay Logged In",
        cancelButtonText: "Log Out Now",
        confirmButtonColor: "#06b6d4",
        cancelButtonColor: "#e11d48",
        background: "#080B14",
        color: "#f8fafc",
        allowOutsideClick: false,
        customClass: {
          popup: "border border-white/10 rounded-3xl shadow-2xl"
        },
        didOpen: () => {
          const secEl = document.getElementById("idle-sec");
          countdownInterval = setInterval(() => {
            const left = Swal.getTimerLeft();
            if (secEl && typeof left === "number") {
              secEl.textContent = Math.max(0, Math.ceil(left / 1000));
            }
          }, 500);
        },
        willClose: () => {
          clearInterval(countdownInterval);
        }
      }).then((result) => {
        warningOpenRef.current = false;
        if (result.isConfirmed) {
          resetTimer();
        } else {
          logout();
        }
      });
    };

    const resetTimer = () => {
      if (warningOpenRef.current) return;
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(triggerWarning, totalTimeoutMs - WARNING_MS);
    };

    let lastActivity = 0;
    const handleActivity = () => {
      const now = Date.now();
      if (now - lastActivity < 2000) return;
      lastActivity = now;
      resetTimer();
    };

    const events = ["mousemove", "mousedown", "keydown", "scroll", "touchstart"];
    events.forEach((evt) => window.addEventListener(evt, handleActivity, { passive: true }));
    resetTimer();

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((evt) => window.removeEventListener(evt, handleActivity));
    };
  }, [user]);
}