"use client";
import React, { useState } from "react";
import type { RawMaterial } from "./types";
export function StudioAdmin({ apiUrl, materials = [], accessToken, onCreated }: { apiUrl: string; materials?: RawMaterial[]; accessToken?: string; onCreated: (msg: string) => void; }) {
  const [prod, setProd] = useState({ title: "", description: "", imageUrl: "", archetype: "BESPOKE_MTO", basePriceGHS: "4800", basePriceUSD: "350", wholesalePriceUSD: "210", moqWholesale: "5", sizes: "S,M,L,XL", colorName: "Obsidian Black", initialStock: "15", editionTotal: "5" });
  const [bomItems, setBomItems] = useState<Array<{ rawMaterialId: string; quantityRequired: string; isOptionalSwatch: boolean }>>([]);
  const [selectedMat, setSelectedMat] = useState("");
  const [qtyReq, setQtyReq] = useState("4.5");
  const [mat, setMat] = useState({ code: "", name: "", type: "FABRIC_BOLT", unitOfMeasure: "YARDS", quantityOnHand: "30", costPerUnitGHS: "280" });
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; if (!f) return; const r = new FileReader(); r.onload = async () => { const res = await fetch(apiUrl + '/catalog/upload', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (accessToken || '') }, body: JSON.stringify({ fileName: f.name, dataUrl: r.result }) }); const d = await res.json(); if (d.url) { setProd((p) => ({ ...p, imageUrl: d.url })); onCreated('Uploaded lookbook photo: ' + f.name); } }; r.readAsDataURL(f); };
  const addBomRow = () => {
    const matId = selectedMat || materials[0]?.id;
    if (!matId || Number(qtyReq) <= 0) return;
    setBomItems([...bomItems, { rawMaterialId: matId, quantityRequired: qtyReq, isOptionalSwatch: false }]);
  };
  const removeBomRow = (idx: number) => setBomItems(bomItems.filter((_, i) => i !== idx));
  const saveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prod.title) return;
    await fetch(`${apiUrl}/catalog/products`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken || ""}` }, body: JSON.stringify({ ...prod, bomItems }) });
    const title = prod.title; const count = bomItems.length;
    setProd({ ...prod, title: "", description: "", imageUrl: "" }); setBomItems([]);
    onCreated(`Published "${title}" with ${count} BOM material(s)!`);
  };
  const saveMaterial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mat.name) return;
    await fetch(`${apiUrl}/catalog/materials`, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken || ""}` }, body: JSON.stringify(mat) });
    const name = mat.name; setMat({ ...mat, code: "", name: "" });
    onCreated(`Logged "${name}" into Textile Vault!`);
  };
  return React.createElement("div", { className: "grid lg:grid-cols-2 gap-6" },
    React.createElement("form", { onSubmit: saveProduct, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-6 space-y-3" },
      React.createElement("h2", { className: "text-base font-bold text-white border-b border-zinc-800 pb-3" }, "1. Launch New Design / Garment"),
      React.createElement("input", { type: "text", placeholder: "Garment Title (e.g., Ashanti Gold Silk Bomber)", value: prod.title, onChange: (e) => setProd({ ...prod, title: e.target.value }), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
      React.createElement("input", { type: "text", placeholder: "Editorial Description", value: prod.description, onChange: (e) => setProd({ ...prod, description: e.target.value }), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
      React.createElement("input", { type: "url", placeholder: "Lookbook URL or Choose File below", value: prod.imageUrl, onChange: (e) => setProd({ ...prod, imageUrl: (e.target as HTMLInputElement).value }), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
      React.createElement("input", { type: "file", accept: "image/png,image/jpeg,image/webp", onChange: handleFileUpload, className: "w-full bg-zinc-950 border border-dashed border-zinc-700 rounded-lg p-2 text-xs text-amber-300" }),
      React.createElement("select", { value: prod.archetype, onChange: (e) => setProd({ ...prod, archetype: (e.target as HTMLSelectElement).value }), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-amber-300 font-semibold" },
        React.createElement("option", { value: "RTW_BATCH" }, "Ready-to-Wear / Streetwear (RTW_BATCH)"),
        React.createElement("option", { value: "BESPOKE_MTO" }, "Bespoke / Made-to-Measure (BESPOKE_MTO)"),
        React.createElement("option", { value: "LUXURY_SERIALIZED" }, "Luxury Numbered Runway (LUXURY_SERIALIZED)"),
        React.createElement("option", { value: "ACCESSORY_FOOTWEAR" }, "Artisanal Footwear / Leather (ACCESSORY_FOOTWEAR)")
      ),
      React.createElement("div", { className: "grid grid-cols-3 gap-2.5" },
        React.createElement("input", { type: "number", placeholder: "Price GHS", value: prod.basePriceGHS, onChange: (e) => setProd({ ...prod, basePriceGHS: e.target.value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" }),
        React.createElement("input", { type: "number", placeholder: "Price USD", value: prod.basePriceUSD, onChange: (e) => setProd({ ...prod, basePriceUSD: e.target.value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" }),
        React.createElement("input", { type: "number", placeholder: "Wholesale USD", value: prod.wholesalePriceUSD, onChange: (e) => setProd({ ...prod, wholesalePriceUSD: e.target.value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" })
      ),
      (prod.archetype === "RTW_BATCH" || prod.archetype === "ACCESSORY_FOOTWEAR") && React.createElement("div", { className: "grid grid-cols-2 gap-3" },
        React.createElement("input", { type: "text", placeholder: "Sizes (S,M,L,XL)", value: prod.sizes, onChange: (e) => setProd({ ...prod, sizes: e.target.value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" }),
        React.createElement("input", { type: "number", placeholder: "Stock per size", value: prod.initialStock, onChange: (e) => setProd({ ...prod, initialStock: e.target.value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" })
      ),
      prod.archetype === "LUXURY_SERIALIZED" && React.createElement("input", { type: "number", placeholder: "Edition Run Size", value: prod.editionTotal, onChange: (e) => setProd({ ...prod, editionTotal: e.target.value }), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" }),
      React.createElement("div", { className: "bg-zinc-950 border border-zinc-800/80 rounded-lg p-3 space-y-2.5" },
        React.createElement("p", { className: "text-[11px] font-bold uppercase tracking-wider text-amber-400" }, "Bill of Materials (BOM Recipe)"),
        React.createElement("div", { className: "flex gap-2" },
          React.createElement("select", { value: selectedMat || materials[0]?.id || "", onChange: (e) => setSelectedMat((e.target as HTMLSelectElement).value), className: "flex-1 bg-zinc-900 border border-zinc-700 rounded p-2 text-xs text-white" },
            materials.map((m) => React.createElement("option", { key: m.id, value: m.id }, `${m.code} - ${m.name} (${m.unitOfMeasure})`))
          ),
          React.createElement("input", { type: "number", step: "0.1", value: qtyReq, onChange: (e) => setQtyReq(e.target.value), className: "w-20 bg-zinc-900 border border-zinc-700 rounded p-2 text-xs text-center" }),
          React.createElement("button", { type: "button", onClick: addBomRow, className: "bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-bold px-3 rounded text-xs" }, "+ Link")
        ),
        bomItems.map((item, idx) => {
          const info = materials.find((m) => m.id === item.rawMaterialId);
          return React.createElement("div", { key: idx, className: "flex justify-between items-center text-xs text-zinc-300 bg-zinc-900/60 px-2.5 py-1 rounded" },
            React.createElement("span", null, `${info?.name || item.rawMaterialId} — ${item.quantityRequired} ${info?.unitOfMeasure || ""}`),
            React.createElement("button", { type: "button", onClick: () => removeBomRow(idx), className: "text-red-400 hover:text-red-300" }, "Remove")
          );
        })
      ),
      React.createElement("button", { className: "w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider" }, "Publish to Catalog")
    ),
    React.createElement("form", { onSubmit: saveMaterial, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-6 space-y-3" },
      React.createElement("h2", { className: "text-base font-bold text-white border-b border-zinc-800 pb-3" }, "2. Log Raw Textile / Leather Bolt"),
      React.createElement("input", { type: "text", placeholder: "Material Code (e.g., FAB-KENTE-GRN-02)", value: mat.code, onChange: (e) => setMat({ ...mat, code: e.target.value }), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs font-mono text-white" }),
      React.createElement("input", { type: "text", placeholder: "Material Name", value: mat.name, onChange: (e) => setMat({ ...mat, name: e.target.value }), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
      React.createElement("div", { className: "grid grid-cols-2 gap-3" },
        React.createElement("select", { value: mat.type, onChange: (e) => setMat({ ...mat, type: (e.target as HTMLSelectElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" },
          React.createElement("option", { value: "FABRIC_BOLT" }, "Fabric Bolt"),
          React.createElement("option", { value: "LEATHER_HIDE" }, "Leather Hide"),
          React.createElement("option", { value: "TRIM_HARDWARE" }, "Brass / Trim Hardware")
        ),
        React.createElement("select", { value: mat.unitOfMeasure, onChange: (e) => setMat({ ...mat, unitOfMeasure: (e.target as HTMLSelectElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" },
          React.createElement("option", { value: "YARDS" }, "YARDS"),
          React.createElement("option", { value: "SQ_FT" }, "SQ_FT"),
          React.createElement("option", { value: "PIECES" }, "PIECES")
        )
      ),
      React.createElement("div", { className: "grid grid-cols-2 gap-3" },
        React.createElement("input", { type: "number", placeholder: "Quantity on Hand", value: mat.quantityOnHand, onChange: (e) => setMat({ ...mat, quantityOnHand: e.target.value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" }),
        React.createElement("input", { type: "number", placeholder: "Cost per Unit (GHS)", value: mat.costPerUnitGHS, onChange: (e) => setMat({ ...mat, costPerUnitGHS: e.target.value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" })
      ),
      React.createElement("button", { className: "w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider" }, "Add to Textile Vault")
    )
  );
}


