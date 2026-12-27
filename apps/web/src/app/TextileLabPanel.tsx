"use client";
import React, { useEffect, useState } from "react";

export function TextileLabPanel({ apiUrl, onNotify }: { apiUrl: string; onNotify: (msg: string) => void }) {
  const [looms, setLooms] = useState<Array<any>>([]);
  const [weavePattern, setWeavePattern] = useState("");
  const [originTown, setOriginTown] = useState("Bonwire, Ashanti");
  const [masterWeaver, setMasterWeaver] = useState("Nana Yaw Mensah");
  const [stripsTarget, setStripsTarget] = useState("24");
  const [dyeType, setDyeType] = useState("Natural Gold & Indigo Silk");

  const loadLooms = async () => {
    try {
      const res = await fetch(`${apiUrl}/operations`);
      const data = await res.json();
      if (Array.isArray(data?.looms)) setLooms(data.looms);
    } catch {}
  };

  useEffect(() => {
    loadLooms();
  }, [apiUrl]);

  const addBatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!weavePattern.trim()) return;
    const res = await fetch(`${apiUrl}/operations/looms`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ weavePattern: weavePattern.trim(), originTown, masterWeaver, stripsTarget: Number(stripsTarget), dyeType }),
    });
    const created = await res.json();
    setLooms([created, ...looms]);
    setWeavePattern("");
    onNotify(`Commissioned new Kente loom batch ${created.batchCode}!`);
  };

  const advanceBatch = async (id: string, code: string) => {
    const res = await fetch(`${apiUrl}/operations/looms/${id}/advance`, { method: "PATCH" });
    const updated = await res.json();
    if (updated?.id) {
      setLooms((prev) => prev.map((x) => (x.id === id ? updated : x)));
      onNotify(`Updated ${code}: ${updated.stripsCompleted}/${updated.stripsTarget} strips woven (${updated.status})`);
    }
  };

  return React.createElement("section", { className: "max-w-6xl mx-auto space-y-6" },
    React.createElement("div", null,
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400" }, "Textile Mill & Kente Loom Lab"),
      React.createElement("h2", { className: "text-xl font-bold text-white mt-0.5" }, "Bonwire, Agotime & Tamale Hand-Loom Batch Tracker"),
      React.createElement("p", { className: "text-xs text-zinc-400 mt-1" }, "Monitor strip-weaving progress, natural indigo dye baths, and bolt readiness for Osu Atelier cutting.")
    ),
    React.createElement("form", { onSubmit: addBatch, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3" },
      React.createElement("input", { type: "text", required: true, placeholder: "Weave pattern (e.g. Adwinasa Gold)", value: weavePattern, onChange: (e) => setWeavePattern((e.target as HTMLInputElement).value), className: "lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }),
      React.createElement("input", { type: "text", value: originTown, onChange: (e) => setOriginTown((e.target as HTMLInputElement).value), className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }),
      React.createElement("input", { type: "text", value: masterWeaver, onChange: (e) => setMasterWeaver((e.target as HTMLInputElement).value), className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }),
      React.createElement("button", { type: "submit", className: "bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-wider" }, "+ Commission Loom")
    ),
    React.createElement("div", { className: "grid md:grid-cols-3 gap-4" },
      looms.map((l) => {
        const pct = Math.min(100, Math.round((Number(l.stripsCompleted) / Math.max(1, Number(l.stripsTarget))) * 100));
        return React.createElement("div", { key: l.id, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-5 flex flex-col justify-between space-y-4" },
          React.createElement("div", { className: "space-y-2" },
            React.createElement("div", { className: "flex justify-between items-center" },
              React.createElement("span", { className: "text-[10px] font-mono text-amber-400 font-bold" }, l.batchCode),
              React.createElement("span", { className: `text-[10px] font-bold px-2 py-0.5 rounded ${l.status === "READY_FOR_ATELIER" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/15 text-amber-300"}` }, l.status.replace(/_/g, " "))
            ),
            React.createElement("h3", { className: "text-sm font-bold text-white" }, l.weavePattern),
            React.createElement("p", { className: "text-xs text-zinc-400" }, `${l.originTown} • Master Weaver: ${l.masterWeaver}`),
            React.createElement("p", { className: "text-[11px] text-zinc-500" }, `Dye Spec: ${l.dyeType}`),
            React.createElement("div", { className: "pt-2" },
              React.createElement("div", { className: "flex justify-between text-[11px] font-mono text-zinc-300 mb-1" },
                React.createElement("span", null, `Strips: ${l.stripsCompleted} / ${l.stripsTarget}`),
                React.createElement("span", null, `${pct}%`)
              ),
              React.createElement("div", { className: "w-full h-2 rounded-full bg-zinc-900 overflow-hidden" },
                React.createElement("div", { style: { width: `${pct}%` }, className: "h-full bg-amber-400 transition-all" })
              )
            )
          ),
          l.status !== "READY_FOR_ATELIER" && React.createElement("button", {
            onClick: () => advanceBatch(l.id, l.batchCode),
            className: "w-full py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-amber-500/40 text-amber-300 text-xs font-bold"
          }, "+ Log 6 Woven Strips")
        );
      })
    )
  );
}
