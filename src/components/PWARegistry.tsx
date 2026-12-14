"use client";

import { useEffect } from "react";

export default function PWARegistry() {
  useEffect(() => {
    if (typeof window === "undefined") return;

    // Purge any stale v1 cache so Chrome mobile never serves an outdated page snapshot
    if ("caches" in window) {
      caches.keys().then((names) => {
        names.forEach((name) => {
          if (name === "prem-portfolio-cache-v1") {
            caches.delete(name);
          }
        });
      });
    }

    if ("serviceWorker" in navigator) {
      const registerSW = () => {
        navigator.serviceWorker
          .register("/sw.js", { updateViaCache: "none" })
          .then((registration) => {
            registration.update().catch(() => {});
          })
          .catch(() => {});
      };

      if (document.readyState === "complete") {
        registerSW();
      } else {
        window.addEventListener("load", registerSW, { once: true });
      }
    }
  }, []);

  return null;
}
