"use client";
import React, { useEffect, useState } from "react";
import type { OrderRecord } from "./types";

export function QualityControlPanel({ orders, apiUrl, onNotify }: { orders: OrderRecord[]; apiUrl: string; onNotify: (msg: string) => void }) {
  const [qaMap, setQaMap] = useState<Record<string, { passed: boolean; note: string }>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});

  useEffect(() => {
    fetch(`${apiUrl}/operations`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.qa) {
          setQaMap(d.qa);
          const initNotes: Record<string, string> = {};
          Object.keys(d.qa).forEach((k) => { initNotes[k] = d.qa[k].note || ""; });
          setNotes(initNotes);
        }
      })
      .catch(() => {});
  }, [apiUrl]);

  const jobs = orders.flatMap((o) =>
    o.items
      .filter((it) => it.productionJob)
      .map((it) => ({ orderNumber: o.orderNumber, job: it.productionJob!, archetype: it.archetype }))
  );

  const togglePass = async (id: string, ticketCode: string) => {
    const next = !qaMap[id]?.passed;
    const note = notes[id] || "";
    setQaMap((prev) => ({ ...prev, [id]: { passed: next, note } }));
    await fetch(`${apiUrl}/operations/qa/${id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ passed: next, note }),
    });
    onNotify(next ? `QA Passed & Saved: ${ticketCode}` : `QA Re-opened: ${ticketCode}`);
  };

  return React.createElement("section", { className: "max-w-6xl mx-auto space-y-6" },
    React.createElement("div", null,
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400" }, "Quality Control & Finishing"),
      React.createElement("h2", { className: "text-xl font-bold text-white mt-0.5" }, "Pre-Delivery Garment Inspection & Luxury Packaging"),
      React.createElement("p", { className: "text-xs text-zinc-400 mt-1" }, "Verify seam tension, Bonwire silk Kente pattern alignment, pressing, and serialized COA tag attachment.")
    ),
    React.createElement("div", { className: "space-y-3" },
      jobs.length === 0
        ? React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-6 text-xs text-zinc-400" }, "No active atelier garments in the QA queue yet.")
        : jobs.map(({ orderNumber, job, archetype }) => {
            const passed = !!qaMap[job.jobTicketCode]?.passed;
            return React.createElement("div", { key: job.jobTicketCode, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4 flex flex-wrap justify-between items-center gap-4" },
              React.createElement("div", null,
                React.createElement("div", { className: "flex items-center gap-2" },
                  React.createElement("span", { className: "font-mono text-xs font-bold text-amber-400" }, job.jobTicketCode),
                  React.createElement("span", { className: "text-[10px] px-2 py-0.5 rounded bg-zinc-900 text-zinc-300 font-mono" }, `${orderNumber} • ${job.stage}`)
                ),
                React.createElement("p", { className: "text-sm font-semibold text-white mt-1" }, `${archetype} — 4-Point Stitch, Press & COA Tag Check`)
              ),
              React.createElement("div", { className: "flex items-center gap-2.5" },
                React.createElement("input", {
                  type: "text",
                  placeholder: "Inspector note (e.g. Hem & buttons verified)",
                  value: notes[job.jobTicketCode] || "",
                  onChange: (e) => setNotes({ ...notes, [job.jobTicketCode]: (e.target as HTMLInputElement).value }),
                  className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-1.5 text-xs text-white w-60"
                }),
                React.createElement("button", {
                  onClick: () => togglePass(job.jobTicketCode, job.jobTicketCode),
                  className: `px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${passed ? "bg-emerald-500 text-black" : "bg-zinc-900 border border-amber-500/40 text-amber-300 hover:bg-amber-500/15"}`
                }, passed ? "QA Approved & Sealed" : "Approve QA Sign-Off")
              )
            );
          })
    )
  );
}

