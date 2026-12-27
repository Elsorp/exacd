"use client";
import React, { useEffect, useState } from "react";
import type { OrderRecord } from "./types";

const STAGES = ["CONSULTATION", "PATTERN_DRAFTING", "CUTTING", "SEWING_ASSEMBLY", "FIRST_FITTING", "EMBROIDERY_FINISHING", "QUALITY_CONTROL", "PACKAGING_READY"];

export function ClientTracker({ apiUrl, customerId, onNotify }: { apiUrl: string; customerId?: string; onNotify: (msg: string) => void }) {
  const [orderNum, setOrderNum] = useState("");
  const [tracked, setTracked] = useState<OrderRecord | null>(null);
  const [fittings, setFittings] = useState<any[]>([]);
  const [dateVal, setDateVal] = useState("2026-12-28T14:00");
  const [loc, setLoc] = useState("OSU_SHOWROOM_ACCRA");
  const [notes, setNotes] = useState("");

  const loadFittings = async () => {
    const res = await fetch(`${apiUrl}/pos/fittings`).then((r) => r.json()).catch(() => []);
    setFittings(Array.isArray(res) ? res : []);
  };
  useEffect(() => { loadFittings(); }, []);

  const lookup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderNum.trim()) return;
    const res = await fetch(`${apiUrl}/orders/track/${encodeURIComponent(orderNum.trim())}`);
    const data = await res.json();
    if (!res.ok) { setTracked(null); return onNotify(data.message || "Order not found"); }
    setTracked(data);
  };

  const bookFitting = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) return onNotify("No client profile selected");
    await fetch(`${apiUrl}/pos/fittings`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ clientId: customerId, scheduledFor: dateVal, location: loc, notes }),
    });
    setNotes("");
    onNotify("Fitting appointment booked!");
    await loadFittings();
  };

  return React.createElement("div", { className: "grid lg:grid-cols-2 gap-6" },
    React.createElement("div", { className: "bg-[#14110E] border border-zinc-800 rounded-xl p-6 space-y-4" },
      React.createElement("h2", { className: "text-base font-bold text-white border-b border-zinc-800 pb-3" }, "1. Live Order & Atelier Progress Tracker"),
      React.createElement("form", { onSubmit: lookup, className: "flex gap-2" },
        React.createElement("input", { type: "text", placeholder: "Enter Order Number (e.g., ORD-2026-XXXX)", value: orderNum, onChange: (e) => setOrderNum(e.target.value), className: "flex-1 bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs font-mono text-white" }),
        React.createElement("button", { className: "bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 rounded-lg text-xs uppercase" }, "Track")
      ),
      tracked && React.createElement("div", { className: "bg-zinc-950 border border-zinc-800 rounded-lg p-4 space-y-3" },
        React.createElement("div", { className: "flex justify-between text-xs" },
          React.createElement("span", { className: "font-mono font-bold text-amber-400" }, tracked.orderNumber),
          React.createElement("span", { className: "text-emerald-400 font-semibold" }, tracked.status || "CONFIRMED")
        ),
        tracked.items.map((it) => {
          const idx = it.productionJob ? STAGES.indexOf(it.productionJob.stage) : -1;
          return React.createElement("div", { key: it.id, className: "border-t border-zinc-800 pt-2.5 space-y-1.5" },
            React.createElement("p", { className: "text-xs font-semibold text-white" }, `${it.archetype} × ${it.quantity}`),
            it.productionJob
              ? React.createElement("div", { className: "space-y-1" },
                  React.createElement("p", { className: "text-[11px] font-mono text-amber-300" }, `Ticket ${it.productionJob.jobTicketCode}: ${it.productionJob.stage}`),
                  React.createElement("div", { className: "grid grid-cols-8 gap-1" },
                    STAGES.map((st, sIdx) => React.createElement("div", { key: st, className: `h-1.5 rounded ${sIdx <= idx ? "bg-amber-400" : "bg-zinc-800"}` }))
                  )
                )
              : React.createElement("p", { className: "text-[11px] text-zinc-200" }, "Ready-to-Wear / Dispatch Ready")
          );
        })
      )
    ),
    React.createElement("div", { className: "bg-[#14110E] border border-zinc-800 rounded-xl p-6 space-y-4" },
      React.createElement("h2", { className: "text-base font-bold text-white border-b border-zinc-800 pb-3" }, "2. Book Osu Showroom / Virtual Fitting"),
      React.createElement("form", { onSubmit: bookFitting, className: "space-y-3" },
        React.createElement("select", { value: loc, onChange: (e) => setLoc((e.target as HTMLSelectElement).value), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" },
          React.createElement("option", { value: "OSU_SHOWROOM_ACCRA" }, "Osu Flagship Showroom (Accra)"),
          React.createElement("option", { value: "VIRTUAL_CONSULTATION" }, "Virtual Video Styling & Measurement")
        ),
        React.createElement("input", { type: "datetime-local", value: dateVal, onChange: (e) => setDateVal(e.target.value), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
        React.createElement("input", { type: "text", placeholder: "Notes (e.g., Bridal Agbada 1st Fitting)", value: notes, onChange: (e) => setNotes(e.target.value), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
        React.createElement("button", { className: "w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider" }, "Confirm Fitting Appointment")
      ),
      React.createElement("div", { className: "pt-2 border-t border-zinc-800 space-y-2" },
        React.createElement("p", { className: "text-[11px] uppercase tracking-wider text-zinc-200 font-bold" }, `Scheduled Fittings (${fittings.length})`),
        fittings.slice(-3).map((f) => React.createElement("div", { key: f.id, className: "bg-zinc-950 border border-zinc-800 rounded p-2.5 text-xs flex justify-between" },
          React.createElement("span", { className: "text-zinc-200" }, `${f.locationType} • ${f.notes || "Fitting"}`),
          React.createElement("span", { className: "text-amber-300 font-mono" }, String(f.scheduledFor).slice(0, 16).replace("T", " "))
        ))
      )
    )
  );
}



