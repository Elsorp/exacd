"use client";
import React, { useState } from "react";

export interface ClientSession {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
}

export function ClientAuthModal({
  open,
  onClose,
  apiUrl,
  onSignedIn,
}: {
  open: boolean;
  onClose: () => void;
  apiUrl: string;
  onSignedIn: (client: ClientSession) => void;
}) {
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/pos/auth`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, fullName, phone }),
      });
      const user = await res.json();
      if (res.ok && user?.id) {
        localStorage.setItem("exacd_client", JSON.stringify(user));
        onSignedIn(user);
        onClose();
      }
    } finally {
      setBusy(false);
    }
  };

  return React.createElement("div", { className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" },
    React.createElement("form", { onSubmit: submit, className: "bg-[#0C0C0F] border border-zinc-800 rounded-2xl p-6 w-full max-w-sm space-y-4" },
      React.createElement("div", { className: "flex justify-between items-center border-b border-zinc-800 pb-3" },
        React.createElement("div", null,
          React.createElement("span", { className: "text-[10px] uppercase tracking-widest text-amber-400 font-bold" }, "Ex-ACD Clienteling"),
          React.createElement("h2", { className: "text-base font-bold text-white" }, "Client Sign In / Register")
        ),
        React.createElement("button", { type: "button", onClick: onClose, className: "text-zinc-400 hover:text-white text-sm" }, "✕")
      ),
      React.createElement("input", { type: "email", required: true, placeholder: "Email Address *", value: email, onChange: (e) => setEmail((e.target as HTMLInputElement).value), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
      React.createElement("input", { type: "text", placeholder: "Full Name (for new clients)", value: fullName, onChange: (e) => setFullName((e.target as HTMLInputElement).value), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
      React.createElement("input", { type: "text", placeholder: "WhatsApp / Phone (+233...)", value: phone, onChange: (e) => setPhone((e.target as HTMLInputElement).value), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
      React.createElement("button", { disabled: busy, className: "w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider" }, busy ? "Accessing Vault..." : "Continue to Atelier")
    )
  );
}
