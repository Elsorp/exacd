"use client";
import React from "react";
import type { OrderRecord, Product, RawMaterial } from "./types";

const STAFF_ROSTER = [
  { id: "EXACD-001", name: "Ex-ACD Creative Director", dept: "Executive & Management", email: "director@ex-acd.com", status: "Active" },
  { id: "EXACD-002", name: "Master Tailor Kwame", dept: "Atelier & Tailoring", email: "tailor@ex-acd.com", status: "Active" },
  { id: "EXACD-003", name: "Head of Textiles & Sourcing", dept: "Textiles & Sourcing", email: "inventory@ex-acd.com", status: "Active" },
  { id: "EXACD-004", name: "Osu Showroom Lead Stylist", dept: "Osu Showroom & VIP", email: "showroom@ex-acd.com", status: "Active" },
  { id: "EXACD-005", name: "Global Wholesale Director", dept: "Global B2B Wholesale", email: "wholesale@ex-acd.com", status: "Active" },
  { id: "EXACD-006", name: "Accra Finance Controller", dept: "Finance & Treasury", email: "finance@ex-acd.com", status: "Active" },
  { id: "EXACD-007", name: "Ex-ACD Academy Dean", dept: "Fashion Academy", email: "academy@ex-acd.com", status: "Active" },
];

export function ExecutivePanel({ orders, products, materials }: { orders: OrderRecord[]; products: Product[]; materials: RawMaterial[] }) {
  const totalRev = orders.reduce((s, o) => s + Number(o.amountPaid ?? o.totalAmount ?? 0), 0);
  const pendingBal = orders.reduce((s, o) => s + Math.max(0, Number(o.totalAmount || 0) - Number(o.amountPaid ?? o.totalAmount ?? 0)), 0);
  const lowStock = materials.filter((m) => Number(m.quantityOnHand) < 15).length;

  return React.createElement("section", { className: "max-w-6xl mx-auto space-y-6" },
    React.createElement("div", null,
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400" }, "Executive & Management"),
      React.createElement("h2", { className: "text-xl font-bold text-white mt-0.5" }, "EX-ACD Command Overview • Accra Flagship")
    ),
    React.createElement("div", { className: "grid sm:grid-cols-2 lg:grid-cols-4 gap-4" },
      React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4" },
        React.createElement("span", { className: "text-xs text-zinc-400" }, "Collected Cashflow"),
        React.createElement("p", { className: "text-xl font-bold text-emerald-400 mt-1" }, `GHS ${totalRev.toLocaleString()}`)
      ),
      React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4" },
        React.createElement("span", { className: "text-xs text-zinc-400" }, "Outstanding Client Balances"),
        React.createElement("p", { className: "text-xl font-bold text-amber-400 mt-1" }, `GHS ${pendingBal.toLocaleString()}`)
      ),
      React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4" },
        React.createElement("span", { className: "text-xs text-zinc-400" }, "Catalog SKUs"),
        React.createElement("p", { className: "text-xl font-bold text-white mt-1" }, products.length)
      ),
      React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4" },
        React.createElement("span", { className: "text-xs text-zinc-400" }, "Low Textile Alerts"),
        React.createElement("p", { className: "text-xl font-bold text-red-400 mt-1" }, lowStock)
      )
    ),
    React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-2xl p-5" },
      React.createElement("h3", { className: "text-sm font-bold text-white mb-3" }, "Department Heads & Authorized Sign-In Directory"),
      React.createElement("div", { className: "divide-y divide-zinc-800/80" },
        STAFF_ROSTER.map((s) =>
          React.createElement("div", { key: s.id, className: "py-2.5 flex flex-wrap justify-between items-center gap-2 text-xs" },
            React.createElement("div", null,
              React.createElement("span", { className: "font-mono text-amber-400 mr-2" }, s.id),
              React.createElement("span", { className: "font-semibold text-white" }, s.name),
              React.createElement("span", { className: "text-zinc-500 ml-2" }, `(${s.dept})`)
            ),
            React.createElement("div", { className: "flex items-center gap-3" },
              React.createElement("span", { className: "font-mono text-zinc-400" }, s.email),
              React.createElement("span", { className: "px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold" }, s.status)
            )
          )
        )
      )
    )
  );
}
