"use client";
import React, { useEffect, useState } from "react";
export function TextileLabPanel({ apiUrl, onNotify }: { apiUrl: string; onNotify: (msg: string) => void }) {
  const [looms, setLooms] = useState<any[]>([]);
  const [lots, setLots] = useState<any[]>([]);
  const [materials, setMaterials] = useState<any[]>([]);
  const [weavePattern, setWeavePattern] = useState("");
  const [originTown, setOriginTown] = useState("Bonwire, Ashanti");
  const [masterWeaver, setMasterWeaver] = useState("Nana Yaw Mensah");
  const [lotForm, setLotForm] = useState({ rawMaterialId: "", lotNumber: "LOT-GH-2027", rollCode: "", initialQuantity: "60", shrinkagePct: "2.5", supplierName: "Akosombo Textiles" });
  const loadLooms = async () => {
    const [opsRes, catRes] = await Promise.all([fetch(apiUrl + "/operations"), fetch(apiUrl + "/catalog").catch(() => null)]);
    const data = await opsRes.json();
    if (Array.isArray(data?.looms)) setLooms(data.looms);
    if (Array.isArray(data?.materialLots)) setLots(data.materialLots);
    if (catRes && catRes.ok) { const cat = await catRes.json(); const mats = cat.rawMaterials || []; setMaterials(mats); if (!lotForm.rawMaterialId && mats[0]?.id) setLotForm((f) => ({ ...f, rawMaterialId: mats[0].id })); }
  };
  useEffect(() => { loadLooms(); }, [apiUrl]);
  const addBatch = async (e: React.FormEvent) => {
    e.preventDefault(); if (!weavePattern.trim()) return;
    const res = await fetch(apiUrl + "/operations/looms", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ weavePattern: weavePattern.trim(), originTown, masterWeaver, stripsTarget: 24, dyeType: "Natural Gold & Indigo Silk" }) });
    const created = await res.json(); setLooms([created, ...looms]); setWeavePattern(""); onNotify("Commissioned loom batch " + created.batchCode);
  };
  const advanceBatch = async (id: string, code: string) => {
    const res = await fetch(apiUrl + "/operations/looms/" + id + "/advance", { method: "PATCH" }); const u = await res.json();
    if (u?.id) { setLooms((p) => p.map((x) => (x.id === id ? u : x))); onNotify("Updated " + code + ": " + u.stripsCompleted + "/" + u.stripsTarget); }
  };
  const addRollLot = async (e: React.FormEvent) => {
    e.preventDefault(); if (!lotForm.rawMaterialId) return;
    const res = await fetch(apiUrl + "/operations/material-lots", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ rawMaterialId: lotForm.rawMaterialId, lotNumber: lotForm.lotNumber, rollCode: lotForm.rollCode || "ROLL-" + Date.now().toString().slice(-4), initialQuantity: Number(lotForm.initialQuantity || 50), shrinkagePct: Number(lotForm.shrinkagePct || 0), supplierName: lotForm.supplierName }) });
    const created = await res.json(); if (created?.id) { setLots([created, ...lots]); setLotForm({ ...lotForm, rollCode: "" }); onNotify("Logged roll " + created.rollCode + " (Shrinkage " + created.shrinkagePct + "%)"); }
  };
  return React.createElement("section", { className: "max-w-6xl mx-auto space-y-6" },
    React.createElement("div", null, React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400" }, "Textile Mill & Kente Loom Lab"), React.createElement("h2", { className: "text-xl font-bold text-white mt-0.5" }, "Hand-Loom Batches & Dye-Lot Shrinkage Control")),
    React.createElement("form", { onSubmit: addBatch, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4 grid sm:grid-cols-2 lg:grid-cols-5 gap-3" }, React.createElement("input", { type: "text", required: true, placeholder: "Weave pattern (e.g. Adwinasa Gold)", value: weavePattern, onChange: (e) => setWeavePattern((e.target as HTMLInputElement).value), className: "lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }), React.createElement("input", { type: "text", value: originTown, onChange: (e) => setOriginTown((e.target as HTMLInputElement).value), className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }), React.createElement("input", { type: "text", value: masterWeaver, onChange: (e) => setMasterWeaver((e.target as HTMLInputElement).value), className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }), React.createElement("button", { type: "submit", className: "bg-amber-500 text-black font-bold px-4 py-2 rounded-lg text-xs uppercase" }, "+ Commission Loom")),
    React.createElement("div", { className: "grid md:grid-cols-3 gap-4" }, looms.map((l) => React.createElement("div", { key: l.id, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-5 space-y-3" }, React.createElement("div", { className: "flex justify-between text-[10px] font-mono text-amber-400" }, React.createElement("span", null, l.batchCode), React.createElement("span", null, l.status)), React.createElement("h3", { className: "text-sm font-bold text-white" }, l.weavePattern), React.createElement("p", { className: "text-xs text-zinc-400" }, l.originTown + " | " + l.masterWeaver + " | Strips: " + l.stripsCompleted + "/" + l.stripsTarget), l.status !== "READY_FOR_ATELIER" && React.createElement("button", { onClick: () => advanceBatch(l.id, l.batchCode), className: "w-full py-2 rounded-lg bg-zinc-900 border border-amber-500/40 text-amber-300 text-xs font-bold" }, "+ Log 6 Woven Strips")))),
    React.createElement("form", { onSubmit: addRollLot, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4 grid sm:grid-cols-2 lg:grid-cols-6 gap-3" }, React.createElement("select", { value: lotForm.rawMaterialId, onChange: (e) => setLotForm({ ...lotForm, rawMaterialId: (e.target as HTMLSelectElement).value }), className: "lg:col-span-2 bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-amber-300" }, materials.map((m: any) => React.createElement("option", { key: m.id, value: m.id }, m.code + " - " + m.name))), React.createElement("input", { type: "text", placeholder: "Dye Lot #", value: lotForm.lotNumber, onChange: (e) => setLotForm({ ...lotForm, lotNumber: (e.target as HTMLInputElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }), React.createElement("input", { type: "number", placeholder: "Yards", value: lotForm.initialQuantity, onChange: (e) => setLotForm({ ...lotForm, initialQuantity: (e.target as HTMLInputElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }), React.createElement("input", { type: "number", step: "0.1", placeholder: "Shrinkage %", value: lotForm.shrinkagePct, onChange: (e) => setLotForm({ ...lotForm, shrinkagePct: (e.target as HTMLInputElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }), React.createElement("button", { type: "submit", className: "bg-emerald-500 text-black font-bold px-4 py-2 rounded-lg text-xs uppercase" }, "+ Receive Roll")),
    React.createElement("div", { className: "grid md:grid-cols-3 gap-3" }, lots.map((lot) => React.createElement("div", { key: lot.id, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4 text-xs space-y-1" }, React.createElement("div", { className: "flex justify-between font-mono text-emerald-400" }, React.createElement("span", null, lot.rollCode), React.createElement("span", null, "Lot: " + lot.lotNumber)), React.createElement("p", { className: "text-white font-bold" }, "Remaining: " + lot.quantityRemaining + " / " + lot.initialQuantity + " yds"), React.createElement("p", { className: "text-zinc-400" }, "Shrinkage: " + lot.shrinkagePct + "% | " + (lot.supplierName || "Mill Direct")))))
  );
}