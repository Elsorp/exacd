"use client";
import React, { useEffect, useState } from "react";
import type { Currency } from "./types";

export function PublicMarketplace({ apiUrl, currency, onNotify }: { apiUrl: string; currency: Currency; onNotify: (msg: string) => void }) {
  const [vendors, setVendors] = useState<Array<any>>([]);
  const [catFilter, setCatFilter] = useState("ALL");
  const [shopName, setShopName] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [location, setLocation] = useState("Osu, Accra");
  const [phone, setPhone] = useState("");
  const [category, setCategory] = useState("Handwoven Kente & Textiles");
  const [productTitle, setProductTitle] = useState("");
  const [priceGHS, setPriceGHS] = useState("");
  const [description, setDescription] = useState("");
  const [busy, setBusy] = useState(false);

  const loadVendors = async () => {
    try {
      const res = await fetch(`${apiUrl}/operations`);
      const data = await res.json();
      if (Array.isArray(data?.vendors)) setVendors(data.vendors);
    } catch {}
  };

  useEffect(() => {
    loadVendors();
  }, [apiUrl]);

  const handleAdvertise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shopName.trim() || !productTitle.trim() || !priceGHS) return;
    setBusy(true);
    try {
      const ghs = Number(priceGHS);
      const usd = Math.max(5, Math.round(ghs / 14.2));
      const res = await fetch(`${apiUrl}/operations/vendors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          shopName: shopName.trim(),
          ownerName: ownerName.trim() || "Ghanaian Artisan",
          location: location.trim(),
          phone: phone.trim(),
          category,
          productTitle: productTitle.trim(),
          priceGHS: ghs,
          priceUSD: usd,
          description: description.trim(),
        }),
      });
      const created = await res.json();
      setVendors([created, ...vendors]);
      setShopName(""); setOwnerName(""); setPhone(""); setProductTitle(""); setPriceGHS(""); setDescription("");
      onNotify(`Shop "${created.shopName}" is now live on the EX-ACD Ghana Collective Marketplace!`);
    } catch {
      onNotify("Could not publish shop listing.");
    } finally {
      setBusy(false);
    }
  };

  const categories = ["ALL", "Handwoven Kente & Textiles", "Northern Fugu & Batakari", "Artisan Jewelry & Accessories", "Osu Leather & Footwear", "Natural Shea & Grooming"];
  const filtered = catFilter === "ALL" ? vendors : vendors.filter((v) => v.category === catFilter);

  return React.createElement("div", { className: "space-y-12" },
    React.createElement("div", { className: "border-b border-amber-500/20 pb-6 space-y-3" },
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.35em] text-amber-400" }, "EX-ACD Ghana Artisan & Small-Shop Collective"),
      React.createElement("h2", { className: "text-3xl font-bold text-white" }, "Shop & Advertise Authentic Ghanaian Craft"),
      React.createElement("p", { className: "text-xs text-zinc-100 max-w-2xl leading-relaxed" }, "Supporting small Ghanaian workshops, weavers, leatherworkers, and independent designers across Accra, Kumasi, Krobo, and Tamale—giving local makers global visibility on the EX-ACD platform."),
      React.createElement("div", { className: "pt-2 flex flex-wrap gap-2" },
        categories.map((cat) =>
          React.createElement("button", {
            key: cat,
            onClick: () => setCatFilter(cat),
            className: `px-3.5 py-1.5 rounded-full text-xs border transition ${catFilter === cat ? "border-amber-400 bg-amber-500/15 text-amber-300 font-bold font-bold" : "border-zinc-800 text-zinc-100 hover:border-zinc-700"}`
          }, cat === "ALL" ? "All Ghanaian Shops" : cat)
        )
      )
    ),
    React.createElement("div", { className: "grid md:grid-cols-3 gap-6" },
      filtered.map((v) => {
        let digits = (v.phone || "233551002645").replace(/[^0-9]/g, "");
        if (digits.startsWith("0") && digits.length === 10) digits = "233" + digits.slice(1);
        const msg = `Hello ${v.shopName} (${v.ownerName}), I saw your listing "${v.productTitle}" on the EX-ACD Ghana Collective Marketplace and would like to order!`;
        const waUrl = ["https://wa.", "me/", digits].join("") + "?text=" + encodeURIComponent(msg);
        const priceLabel = currency === "USD" ? `$${Number(v.priceUSD).toLocaleString()}` : `GHS ${Number(v.priceGHS).toLocaleString()}`;
        return React.createElement("article", { key: v.id, className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 flex flex-col justify-between space-y-5" },
          React.createElement("div", { className: "space-y-2.5" },
            React.createElement("div", { className: "flex justify-between items-center gap-2" },
              React.createElement("span", { className: "text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-[#1C140D] text-amber-300 font-bold font-bold" }, v.category),
              React.createElement("span", { className: "text-[10px] font-mono text-emerald-400 font-bold" }, "Verified Shop")
            ),
            React.createElement("h3", { className: "text-base font-bold text-white" }, v.productTitle),
            React.createElement("p", { className: "text-xs text-zinc-100 leading-relaxed" }, v.description),
            React.createElement("div", { className: "pt-2 border-t border-zinc-800/70 text-[11px] text-zinc-100 space-y-0.5" },
              React.createElement("p", null, "Shop: ", React.createElement("strong", { className: "text-white" }, v.shopName)),
              React.createElement("p", null, "Artisan: ", React.createElement("span", { className: "text-zinc-200" }, `${v.ownerName} • ${v.location}`))
            )
          ),
          React.createElement("div", { className: "pt-3 border-t border-zinc-800/80 flex items-center justify-between gap-3" },
            React.createElement("span", { className: "text-lg font-bold text-white" }, priceLabel),
            React.createElement("button", {
              onClick: () => window.open(waUrl, "_blank", "noopener,noreferrer"),
              className: "bg-emerald-500/15 border border-emerald-500/35 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold font-bold px-3.5 py-2 rounded-xl text-xs"
            }, "Order / Chat Shop")
          )
        );
      })
    ),
    React.createElement("form", { onSubmit: handleAdvertise, className: "relative z-10 bg-[#191511] backdrop-blur-md border border-amber-500/35 shadow-md rounded-2xl p-6 md:p-8 max-w-3xl space-y-4" },
      React.createElement("div", null,
        React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-widest text-amber-400" }, "Ghana Small-Business Partner Portal"),
        React.createElement("h3", { className: "text-lg font-bold text-white mt-0.5" }, "Advertise Your Ghanaian Shop & Sell on EX-ACD"),
        React.createElement("p", { className: "text-xs text-zinc-100 mt-1" }, "List your workshop, boutique, or craft product below to reach EX-ACD clients in Accra and worldwide.")
      ),
      React.createElement("div", { className: "grid sm:grid-cols-2 gap-4" },
        React.createElement("input", { type: "text", required: true, placeholder: "Shop or Workshop Name (e.g. Osu Bead Studio)", value: shopName, onChange: (e) => setShopName((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("input", { type: "text", required: true, placeholder: "Owner / Artisan Full Name", value: ownerName, onChange: (e) => setOwnerName((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("input", { type: "text", required: true, placeholder: "Town / Neighborhood (e.g. Kumasi, Osu, Tamale)", value: location, onChange: (e) => setLocation((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("input", { type: "tel", required: true, placeholder: "Shop WhatsApp Number (+233...)", value: phone, onChange: (e) => setPhone((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("select", { value: category, onChange: (e) => setCategory((e.target as HTMLSelectElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" },
          categories.filter((c) => c !== "ALL").map((c) => React.createElement("option", { key: c, value: c }, c))
        ),
        React.createElement("input", { type: "number", required: true, min: "10", placeholder: "Product Price in GHS (e.g. 450)", value: priceGHS, onChange: (e) => setPriceGHS((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" })
      ),
      React.createElement("input", { type: "text", required: true, placeholder: "Featured Product Title (e.g. Handwoven Bonwire Kente Stole)", value: productTitle, onChange: (e) => setProductTitle((e.target as HTMLInputElement).value), className: "w-full bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
      React.createElement("textarea", { rows: 2, placeholder: "Short description of materials, craftsmanship, and delivery options...", value: description, onChange: (e) => setDescription((e.target as HTMLTextAreaElement).value), className: "w-full bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
      React.createElement("button", { type: "submit", disabled: busy, className: "w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3.5 rounded-xl text-xs uppercase tracking-wider" }, busy ? "Publishing Listing..." : "Publish Shop & Product on EX-ACD Collective")
    )
  );
}








