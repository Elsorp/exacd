"use client";
import React from "react";

export function HomeEditorialBlocks({ onNavigateTab }: { onNavigateTab: (tab: any) => void }) {
  const pillars = [
    {
      num: "PILLAR 01 • BESPOKE ATELIER",
      title: "15-Point Custom Tailoring",
      desc: "Commission ceremonial Kente Agbadas, structured jackets, and Goodyear-welted calfskin footwear drafted to your exact 15 anatomical measurements.",
      cta: "Open 15-Pt Fit Vault",
      tab: "BESPOKE_FIT",
    },
    {
      num: "PILLAR 02 • ACCRA CAMPUS",
      title: "EX-ACD Fashion Academy",
      desc: "Train in Accra under Master Tailors and textile artisans. Enroll online with a 50% Mobile Money or Card seat deposit.",
      cta: "Explore 2027 Cohorts",
      tab: "ACADEMY",
    },
    {
      num: "PILLAR 03 • GHANA COLLECTIVE",
      title: "Ghana Small-Shop Marketplace",
      desc: "Supporting independent Ghanaian weavers, beadmakers, and leather workshops—browse local craft or list your shop to sell globally.",
      cta: "Visit Ghana Shops",
      tab: "MARKETPLACE",
    },
  ];

  return React.createElement("div", { className: "mt-16 space-y-12 border-t border-amber-500/20 pt-12" },
    React.createElement("div", { className: "space-y-6" },
      React.createElement("div", { className: "flex flex-wrap justify-between items-end gap-4" },
        React.createElement("div", null,
          React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.3em] text-amber-400" }, "The EX-ACD Ecosystem"),
          React.createElement("h3", { className: "text-2xl md:text-3xl font-bold text-white mt-1" }, "Couture House, Academy & Ghanaian Artisan Marketplace")
        ),
        React.createElement("button", { onClick: () => onNavigateTab("OUR_STORY"), className: "text-xs text-amber-400 hover:underline font-bold" }, "Read Our Accra Heritage →")
      ),
      React.createElement("div", { className: "grid md:grid-cols-3 gap-6" },
        pillars.map((p) =>
          React.createElement("div", { key: p.num, className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 hover:border-[#B47B2B] rounded-2xl p-6 flex flex-col justify-between space-y-5 shadow-sm transition" },
            React.createElement("div", { className: "space-y-2.5" },
              React.createElement("span", { className: "text-[10px] font-mono text-amber-400 font-bold" }, p.num),
              React.createElement("h4", { className: "text-xl font-bold text-white" }, p.title),
              React.createElement("p", { className: "text-xs text-zinc-100 leading-relaxed" }, p.desc)
            ),
            React.createElement("button", {
              onClick: () => onNavigateTab(p.tab),
              className: "w-full py-2.5 rounded-xl bg-[#1C140D] hover:bg-[#B47B2B] text-amber-200 hover:text-white text-xs font-bold uppercase tracking-wider transition",
            }, p.cta)
          )
        )
      )
    ),
    React.createElement("div", { className: "bg-[#1C140D] border border-[#B47B2B]/40 rounded-2xl p-8 md:p-10 flex flex-wrap justify-between items-center gap-6 text-[#FAF7F2] shadow-lg" },
      React.createElement("div", { className: "max-w-xl space-y-2" },
        React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.3em] text-amber-400" }, "Partnerships & Capital"),
        React.createElement("h3", { className: "text-2xl md:text-3xl font-bold text-white" }, "Invest in West African Luxury Craft & Loom Expansion"),
        React.createElement("p", { className: "text-xs text-[#D6CBB8] leading-relaxed" }, "Explore equity partnerships, retail stockist opportunities, and Academy scholarship sponsorships with our Accra executive team.")
      ),
      React.createElement("div", { className: "flex flex-wrap gap-3" },
        React.createElement("button", { onClick: () => onNavigateTab("INVESTORS"), className: "bg-amber-500 hover:bg-amber-400 text-black font-bold px-6 py-3 rounded-full text-xs uppercase tracking-wider shadow-lg" }, "Investor Relations"),
        React.createElement("button", { onClick: () => onNavigateTab("BOUTIQUES"), className: "bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold px-6 py-3 rounded-full text-xs uppercase tracking-wider" }, "Visit Accra Salon")
      )
    )
  );
}




