"use client";
import React, { useEffect, useState } from "react";

export function ConciergePanel({ apiUrl, clients, onNotify }: { apiUrl: string; clients: Array<any>; onNotify: (msg: string) => void }) {
  const [fittings, setFittings] = useState<Array<any>>([]);
  const [note, setNote] = useState("");
  const [clientId, setClientId] = useState("");

  const loadAll = async () => {
    try {
      const [posRes, opsRes] = await Promise.all([
        fetch(`${apiUrl}/pos/fittings`).then((r) => r.json()).catch(() => []),
        fetch(`${apiUrl}/operations`).then((r) => r.json()).catch(() => ({ concierge: [] })),
      ]);
      const posList = Array.isArray(posRes) ? posRes : [];
      const opsList = Array.isArray(opsRes?.concierge) ? opsRes.concierge : [];
      setFittings([...opsList, ...posList]);
    } catch {}
  };

  useEffect(() => {
    loadAll();
    if (!clientId && clients[0]?.id) setClientId(clients[0].id);
  }, [clients]);

  const logRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!note.trim()) return;
    const cl = clients.find((c) => c.id === clientId) || clients[0];
    const res = await fetch(`${apiUrl}/operations/concierge`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        customerId: cl?.id || "",
        customerName: cl?.fullName || "VIP Client",
        phone: cl?.phone || "",
        notes: note.trim(),
      }),
    });
    const created = await res.json();
    setFittings([created, ...fittings]);
    setNote("");
    onNotify(`Saved concierge appointment for ${cl?.fullName || "VIP Client"}`);
  };

  return React.createElement("section", { className: "max-w-6xl mx-auto space-y-6" },
    React.createElement("div", null,
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400" }, "Customer Care & Concierge"),
      React.createElement("h2", { className: "text-xl font-bold text-white mt-0.5" }, "Osu Showroom Fitting Schedule & VIP Alterations"),
      React.createElement("p", { className: "text-xs text-zinc-400 mt-1" }, "Coordinate private fittings, bridal/ceremonial consultations, and post-delivery alterations.")
    ),
    React.createElement("form", { onSubmit: logRequest, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4 flex flex-wrap gap-3 items-center" },
      React.createElement("select", { value: clientId, onChange: (e) => setClientId((e.target as HTMLSelectElement).value), className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" },
        clients.map((c) => React.createElement("option", { key: c.id, value: c.id }, `${c.fullName} (${c.phone || "No phone"})`))
      ),
      React.createElement("input", { type: "text", required: true, placeholder: "Fitting / alteration note...", value: note, onChange: (e) => setNote((e.target as HTMLInputElement).value), className: "flex-1 min-w-[240px] bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }),
      React.createElement("button", { type: "submit", className: "bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-wider" }, "Log Fitting / Ticket")
    ),
    React.createElement("div", { className: "space-y-3" },
      fittings.length === 0
        ? React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-6 text-xs text-zinc-400" }, "No showroom fittings scheduled yet.")
        : fittings.map((f) => {
            const cl = f.customer || clients.find((c) => c.id === f.customerId);
            const name = f.customerName || cl?.fullName || "Showroom Client";
            const digits = (f.phone || cl?.phone || "233200000001").replace(/[^0-9]/g, "");
            const waText = `Hello ${name}, reminder from Exotic-Africa Concierge (Osu, Accra) regarding your atelier session: ${f.notes || "Private Fitting"}.`;
            const waUrl = "https://wa.me" + digits + "?text=" + encodeURIComponent(waText);
            return React.createElement("div", { key: f.id, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4 flex flex-wrap justify-between items-center gap-3" },
              React.createElement("div", null,
                React.createElement("p", { className: "text-sm font-semibold text-white" }, name),
                React.createElement("p", { className: "text-xs text-zinc-400 mt-0.5" }, f.notes || "Private Showroom Fitting")
              ),
              React.createElement("button", {
                onClick: () => window.open(waUrl, "_blank", "noopener,noreferrer"),
                className: "bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-semibold px-3 py-1.5 rounded-lg"
              }, "WhatsApp Reminder")
            );
          })
    )
  );
}
