"use client";
import React, { useState } from "react";
import type { StaffSession } from "./StaffGateModal";

const API = (process.env.NEXT_PUBLIC_API_URL || (typeof window !== "undefined" ? `http://${window.location.hostname}:4200` : "http://localhost:4200"));

export function ErpLoginScreen({ onLogin }: { onLogin: (session: StaffSession) => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch(`${API}/auth/staff/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || "Invalid staff email or password.");
        return;
      }
      const session: StaffSession = { ...data.session, accessToken: data.accessToken };
      sessionStorage.setItem("exacd_erp_session", JSON.stringify(session));
      onLogin(session);
    } catch {
      setError("Cannot reach Ex-ACD API server on port 4200.");
    } finally {
      setBusy(false);
    }
  };

  return React.createElement("div", { className: "relative min-h-screen bg-[#141210] text-[#F5EFE6] flex items-center justify-center p-6 overflow-hidden" },
    React.createElement("div", { "aria-hidden": "true", className: "pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden" },
      React.createElement("div", { className: "w-[860px] h-[860px] rounded-full bg-amber-400/20 blur-3xl absolute animate-pulse" }),
      React.createElement("div", { className: "exacd-logo-ring-wrap w-[640px] sm:w-[760px] md:w-[860px]" },
        React.createElement("img", { src: "/ex-acd_logo.png", alt: "", className: "w-full h-full object-contain opacity-[0.22] brightness-125 contrast-125 drop-shadow-[0_0_50px_rgba(250,204,21,0.85)]" }),
        React.createElement("span", { className: "exacd-center-star" }),
        React.createElement("span", { className: "exacd-center-star exacd-center-star-trail" })
      )
    ),
    React.createElement("div", { className: "relative z-10 w-full max-w-md exacd-embossed-card rounded-3xl p-8 md:p-10 space-y-6" },
      React.createElement("div", { className: "text-center flex flex-col items-center border-b border-amber-500/20 pb-6" },
        React.createElement("div", { className: "relative flex items-center justify-center mb-4" },
          React.createElement("span", { className: "w-28 h-28 rounded-full bg-amber-400/25 blur-xl absolute animate-pulse pointer-events-none" }),
          React.createElement("div", { className: "exacd-logo-ring-wrap h-28 z-10" },
            React.createElement("img", { src: "/ex-acd_logo.png", alt: "Exotic Africa Clothing Design & Academy", className: "relative z-10 w-full h-full object-contain brightness-125 contrast-125 drop-shadow-[0_0_20px_rgba(250,204,21,0.85)]" }),
            React.createElement("span", { className: "exacd-star-sparkle" }),
            React.createElement("span", { className: "exacd-star-sparkle exacd-star-sparkle-trail" })
          )
        ),
        React.createElement("span", { className: "text-[10px] font-bold tracking-[0.28em] uppercase text-amber-400" }, "Exotic Africa Clothing Design & Academy"),
        React.createElement("h1", { className: "text-2xl font-bold text-white mt-1.5 tracking-wide" }, "EX-ACD Enterprise OS"),
        React.createElement("p", { className: "text-xs text-zinc-400 mt-1" }, "Authorized Executive & Atelier Staff Portal")
      ),
      React.createElement("form", { onSubmit: handleSubmit, className: "space-y-4" },
        React.createElement("div", null,
          React.createElement("label", { className: "block text-[11px] font-semibold uppercase tracking-wider text-amber-200/80 mb-1.5" }, "Staff Email Address"),
          React.createElement("input", { type: "email", required: true, autoFocus: true, placeholder: "director@ex-acd.com", value: email, onChange: (e) => setEmail((e.target as HTMLInputElement).value), className: "w-full exacd-embossed-inset focus:border-amber-400 outline-none rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 transition" })
        ),
        React.createElement("div", null,
          React.createElement("label", { className: "block text-[11px] font-semibold uppercase tracking-wider text-amber-200/80 mb-1.5" }, "Security Password"),
          React.createElement("input", { type: "password", required: true, placeholder: "Enter password", value: password, onChange: (e) => setPassword((e.target as HTMLInputElement).value), className: "w-full exacd-embossed-inset focus:border-amber-400 outline-none rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-500 transition" })
        ),
        error && React.createElement("p", { className: "text-xs text-red-300 bg-red-500/15 border border-red-500/35 rounded-xl p-3" }, error),
        React.createElement("button", { type: "submit", disabled: busy, className: "w-full bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:brightness-110 disabled:opacity-60 text-black font-bold py-3.5 rounded-xl text-xs uppercase tracking-[0.2em] shadow-[0_8px_24px_rgba(245,158,11,0.35)] transition" }, busy ? "Authenticating..." : "Enter Enterprise OS")
      ),
      React.createElement("div", { className: "pt-3 border-t border-amber-500/15 flex items-center justify-between text-[11px]" },
        React.createElement("a", { href: "/", className: "text-zinc-400 hover:text-amber-300 transition" }, "← Public Storefront"),
        React.createElement("span", { className: "text-zinc-500 font-mono" }, "18 Departments • Encrypted")
      )
    )
  );
}

