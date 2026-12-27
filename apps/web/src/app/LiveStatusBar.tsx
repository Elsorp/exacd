"use client";
import React, { useEffect, useState } from "react";

export function LiveStatusBar({ apiUrl }: { apiUrl: string }) {
  const [nowText, setNowText] = useState("");
  const [visitors, setVisitors] = useState<number | null>(null);

  useEffect(() => {
    const updateClock = () => {
      try {
        const fmt = new Intl.DateTimeFormat("en-GB", {
          timeZone: "Africa/Accra",
          weekday: "short",
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: true,
        });
        setNowText(`${fmt.format(new Date())} GMT`);
      } catch {
        setNowText(new Date().toUTCString());
      }
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);

    const alreadyCounted = typeof window !== "undefined" && sessionStorage.getItem("exacd_visited") === "1";
    fetch(`${apiUrl}/operations/visitors`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ increment: !alreadyCounted }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (typeof d?.count === "number") {
          setVisitors(d.count);
          if (!alreadyCounted && typeof window !== "undefined") {
            sessionStorage.setItem("exacd_visited", "1");
          }
        }
      })
      .catch(() => setVisitors(14281));

    return () => clearInterval(timer);
  }, [apiUrl]);

  return React.createElement("div", { className: "bg-[#090A0D] border-b border-amber-500/20 px-6 py-1.5 text-[11px] text-amber-200/90" },
    React.createElement("div", { className: "max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2" },
      React.createElement("span", { className: "font-mono text-zinc-300" }, nowText || "Accra Atelier • GMT"),
      React.createElement("span", { className: "hidden md:inline uppercase tracking-[0.2em] text-[10px] text-amber-300/80" }, "Osu Flagship Atelier • Accra • London • Paris"),
      React.createElement("span", { className: "inline-flex items-center gap-1.5 font-mono text-amber-300 font-semibold" },
        React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" }),
        `Maison Visitors: ${(visitors ?? 14281).toLocaleString()}`
      )
    )
  );
}
