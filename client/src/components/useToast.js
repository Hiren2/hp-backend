import { useState, useRef, useCallback } from "react";

export default function useToast() {
  const [toast, setToast] = useState({
    id: 0,
    message: "",
    type: "info"
  });

  const timerRef = useRef(null);

  const showToast = useCallback((message, type = "info", duration = 3200) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    setToast({
      id: Date.now(),
      message,
      type
    });

    timerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, message: "" }));
    }, duration);
  }, []);

  const hideToast = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    setToast((prev) => ({ ...prev, message: "" }));
  }, []);

  return { toast, showToast, hideToast };
}