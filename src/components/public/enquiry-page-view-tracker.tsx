"use client";

import { useEffect, useRef } from "react";

export function EnquiryPageViewTracker() {
  const sent = useRef(false);
  const requestId = useRef<string | null>(null);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    requestId.current = crypto.randomUUID();

    const url = new URL(window.location.href);
    const payload = {
      requestId: requestId.current,
      referrer: document.referrer,
      utm_source: url.searchParams.get("utm_source") || "",
      utm_medium: url.searchParams.get("utm_medium") || "",
      utm_campaign: url.searchParams.get("utm_campaign") || "",
    };

    void (async () => {
      for (let attempt = 0; attempt < 2; attempt += 1) {
        try {
          const response = await fetch("/api/enquiry-page-views", {
            method: "POST",
            credentials: "same-origin",
            headers: {
              Accept: "application/json",
              "Content-Type": "application/json",
            },
            body: JSON.stringify(payload),
            keepalive: true,
          });
          if (response.ok || response.status < 500) return;
        } catch {
          if (attempt === 1) return;
        }
        await new Promise((resolve) => setTimeout(resolve, 400));
      }
    })();
  }, []);

  return null;
}
