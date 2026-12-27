"use client";
import React, { useEffect, useState } from "react";
import type { OrderRecord } from "./types";

export function LogisticsPanel({ orders, clients, apiUrl, onNotify }: { orders: OrderRecord[]; clients: Array<any>; apiUrl: string; onNotify: (msg: string) => void }) {
  const [tracking, setTracking] = useState<Record<string, { carrier: string; waybill: string; dispatched: boolean }>>({});

  useEffect(() => {
    fetch(`${apiUrl}/operations`)
      .then((r) => r.json())
      .then((d) => { if (d?.logistics) setTracking(d.logistics); })
      .catch(() => {});
  }, [apiUrl]);

  const dispatchOrder = async (orderId: string, orderNumber: string, clientName: string) => {
    const cur = tracking[orderId] || { carrier: "Accra VIP Chauffeur", waybill: "", dispatched: false };
    const waybill = cur.waybill.trim() || `EXACD-LOG-${Math.floor(1000 + Math.random() * 8999)}`;
    const updated = { carrier: cur.carrier, waybill, dispatched: true };
    setTracking({ ...tracking, [orderId]: updated });
    await fetch(`${apiUrl}/operations/logistics/${orderId}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(updated),
    });
    onNotify(`Dispatched & Saved: ${orderNumber} to ${clientName} via ${cur.carrier} (${waybill})`);
  };

  return React.createElement("section", { className: "max-w-6xl mx-auto space-y-6" },
    React.createElement("div", null,
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400" }, "Logistics & Dispatch"),
      React.createElement("h2", { className: "text-xl font-bold text-white mt-0.5" }, "Accra Same-Day Courier & Global DHL Express Waybills"),
      React.createElement("p", { className: "text-xs text-zinc-400 mt-1" }, "Assign local riders for Greater Accra deliveries or log DHL Express international air waybills.")
    ),
    React.createElement("div", { className: "space-y-3" },
      orders.map((o) => {
        const client = clients.find((c) => c.id === o.customerId);
        const rec = tracking[o.id] || { carrier: "Accra VIP Chauffeur", waybill: "", dispatched: false };
        return React.createElement("div", { key: o.id, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4 flex flex-wrap justify-between items-center gap-4" },
          React.createElement("div", null,
            React.createElement("span", { className: "font-mono text-xs font-bold text-amber-400" }, o.orderNumber),
            React.createElement("p", { className: "text-sm font-semibold text-white mt-0.5" }, client?.fullName || "VIP Client"),
            React.createElement("p", { className: "text-xs text-zinc-400" }, `${client?.city || "Accra, Ghana"} • ${client?.phone || ""}`)
          ),
          React.createElement("div", { className: "flex flex-wrap items-center gap-2.5" },
            React.createElement("select", {
              value: rec.carrier,
              onChange: (e) => setTracking({ ...tracking, [o.id]: { ...rec, carrier: (e.target as HTMLSelectElement).value } }),
              className: "bg-zinc-950 border border-zinc-800 rounded-lg px-2.5 py-1.5 text-xs text-white"
            },
              React.createElement("option", { value: "Accra VIP Chauffeur" }, "Accra VIP Chauffeur"),
              React.createElement("option", { value: "DHL Express International" }, "DHL Express International"),
              React.createElement("option", { value: "FedEx Priority" }, "FedEx Priority"),
              React.createElement("option", { value: "Osu Showroom Pickup" }, "Osu Showroom Pickup")
            ),
            React.createElement("input", {
              type: "text",
              placeholder: "Waybill / Rider ID",
              value: rec.waybill,
              onChange: (e) => setTracking({ ...tracking, [o.id]: { ...rec, waybill: (e.target as HTMLInputElement).value } }),
              className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs font-mono text-white w-44"
            }),
            React.createElement("button", {
              onClick: () => dispatchOrder(o.id, o.orderNumber, client?.fullName || "Client"),
              className: `px-3.5 py-1.5 rounded-lg text-xs font-bold ${rec.dispatched ? "bg-emerald-500 text-black" : "bg-amber-500 hover:bg-amber-400 text-black"}`
            }, rec.dispatched ? "Dispatched" : "Mark Dispatched")
          )
        );
      })
    )
  );
}
