"use client";
import React, { useEffect, useState } from "react";
import type { Product } from "./types";

export function HeroSlider({ products, filter, setFilter, onNavigateTab }: { products?: Array<Product>; filter: string; setFilter: (c: string) => void; onNavigateTab: (t: any) => void }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const validImgs = (products || [])
    .map((p) => p.imageUrl)
    .filter((u): u is string => !!u && u.length > 4 && u !== "https://unsplash.com");

  const slides = [
    {
      chapter: "01 • Royal Couture",
      tag: "OSU FLAGSHIP ATELIER • ACCRA • LONDON • PARIS",
      title: "Bespoke West African Couture & Royal Silk Kente",
      subtitle: "Handwoven Bonwire 24-strip silk Kente, Goodyear-welted Osu calfskin footwear, and precision 15-point anatomical tailoring.",
      bgImg: "/images/slide-1.svg",
      cardImg: validImgs[1] || "/images/kente-agbada.svg",
      cardLabel: "ATELIER COUTURE",
      cardTitle: "Royal Kente Three-Piece Agbada",
      cardSub: "15-Point Custom Fit • Serialized COA",
      btn1: "Start 15-Pt Bespoke Fit", act1: () => onNavigateTab("BESPOKE_FIT"),
      btn2: "Explore Runway Lookbook", act2: () => onNavigateTab("LOOKBOOK"),
    },
    {
      chapter: "02 • Fashion Academy",
      tag: "EX-ACD SCHOOL OF COUTURE & CRAFT • 2027 INTAKE",
      title: "Master the Art of Tailoring & Heritage Loom Weaving",
      subtitle: "Train directly inside our Accra studios under Master Tailors and Creative Directors. Flexible 50% seat deposits via Mobile Money or Card.",
      bgImg: "/images/slide-2.svg",
      cardImg: validImgs[2] || "/images/silk-trench.svg",
      cardLabel: "2027 STUDIO COHORT",
      cardTitle: "Couture Pattern & Loom Mastery",
      cardSub: "12 & 16-Week Intensive • Osu Campus",
      btn1: "Enroll in Academy", act1: () => onNavigateTab("ACADEMY"),
      btn2: "View 2027 Syllabus", act2: () => onNavigateTab("ACADEMY"),
    },
    {
      chapter: "03 • Ghana Collective",
      tag: "EX-ACD GHANA ARTISAN COLLECTIVE • LOCAL MAKERS",
      title: "Curated Ghanaian Workshops, Weavers & Leather Artisans",
      subtitle: "Discover authentic craft from Bonwire, Krobo, Tamale, and Osu—or advertise your Ghanaian shop directly on the EX-ACD platform.",
      bgImg: "/images/slide-3.svg",
      cardImg: validImgs[0] || "/images/adinkra-hoodie.svg",
      cardLabel: "GHANA COLLECTIVE",
      cardTitle: "Verified Artisans & Workshops",
      cardSub: "Accra • Kumasi • Krobo • Tamale",
      btn1: "Shop Ghana Collective", act1: () => onNavigateTab("MARKETPLACE"),
      btn2: "Advertise Your Shop", act2: () => onNavigateTab("MARKETPLACE"),
    },
    {
      chapter: "04 • Investors",
      tag: "INVESTOR RELATIONS & GLOBAL PARTNERSHIPS",
      title: "Partner With West Africa's Vertically Integrated Luxury House",
      subtitle: "Join us in scaling Accra atelier production, pre-financing master weaver guilds, and expanding international showrooms.",
      bgImg: "/images/slide-4.svg",
      cardImg: validImgs[3] || "/images/osu-loafers.svg",
      cardLabel: "2027 EXPANSION",
      cardTitle: "Atelier Scale & Global Export",
      cardSub: "Equity, Stockists & Scholarships",
      btn1: "Partner & Invest", act1: () => onNavigateTab("INVESTORS"),
      btn2: "Our Heritage", act2: () => onNavigateTab("OUR_STORY"),
    },
  ];

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setIndex((prev) => (prev + 1) % slides.length), 6000);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  const cur = slides[index] || slides[0];
  const prev = () => setIndex((p) => (p - 1 + slides.length) % slides.length);
  const next = () => setIndex((p) => (p + 1) % slides.length);

  return React.createElement("section", {
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    className: "relative border-b border-[#3B2B1D] bg-[#120C07] text-[#FAF7F2] overflow-hidden",
  },
    slides.map((s, i) =>
      React.createElement("img", {
        key: i,
        src: s.bgImg,
        alt: s.chapter,
        className: `absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ${i === index ? "opacity-100" : "opacity-0 pointer-events-none"}`,
      })
    ),
    React.createElement("div", { className: "relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 py-10 sm:py-14 md:py-16 grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center" },
      React.createElement("div", { className: "lg:col-span-8 space-y-5" },
        React.createElement("div", { className: "inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/35" },
          React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" }),
          React.createElement("span", { className: "text-[10px] uppercase tracking-[0.28em] text-amber-300 font-bold" }, cur.tag)
        ),
        React.createElement("h2", { className: "text-[clamp(1.7rem,4vw,3.1rem)] font-bold tracking-tight text-white leading-[1.12]" }, cur.title),
        React.createElement("p", { className: "text-sm md:text-base text-[#E5DEC9] max-w-2xl leading-relaxed" }, cur.subtitle),
        React.createElement("div", { className: "pt-2 flex flex-wrap items-center gap-3" },
          React.createElement("button", { onClick: cur.act1, className: "bg-amber-500 hover:bg-amber-400 text-black font-bold px-6 py-3 rounded-full text-xs uppercase tracking-wider shadow-lg transition" }, cur.btn1),
          React.createElement("button", { onClick: cur.act2, className: "bg-white/10 hover:bg-white/15 border border-amber-500/30 text-white font-semibold px-6 py-3 rounded-full text-xs uppercase tracking-wider transition" }, cur.btn2)
        )
      ),
      React.createElement("div", { className: "lg:col-span-4 flex justify-center lg:justify-end" },
        React.createElement("div", { className: "w-full max-w-xs bg-[#1C140D]/90 backdrop-blur-md border border-amber-500/40 rounded-2xl p-4 shadow-2xl space-y-3" },
          React.createElement("div", { className: "overflow-hidden rounded-xl border border-amber-500/25 aspect-[16/10] bg-[#120C07]" },
            React.createElement("img", { src: cur.cardImg, alt: cur.cardTitle, className: "w-full h-full object-cover transition-all duration-700" })
          ),
          React.createElement("div", { className: "space-y-0.5" },
            React.createElement("span", { className: "text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold" }, cur.cardLabel),
            React.createElement("p", { className: "text-base font-bold text-white" }, cur.cardTitle),
            React.createElement("p", { className: "text-xs text-[#D6CBB8]" }, cur.cardSub)
          )
        )
      ),
      React.createElement("div", { className: "lg:col-span-12 pt-4 flex flex-wrap items-center justify-between gap-4 border-t border-white/10" },
        React.createElement("div", { className: "flex flex-wrap items-center gap-2" },
          slides.map((s, i) =>
            React.createElement("button", {
              key: i,
              type: "button",
              onClick: () => setIndex(i),
              className: `px-3 py-1.5 rounded-full text-[11px] font-mono border transition ${i === index ? "bg-amber-500 text-black border-amber-400 font-bold" : "bg-white/5 border-white/15 text-[#D6CBB8] hover:text-white"}`,
            }, s.chapter)
          )
        ),
        React.createElement("div", { className: "flex items-center gap-2" },
          React.createElement("button", { type: "button", onClick: prev, className: "w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold" }, "<"),
          React.createElement("button", { type: "button", onClick: next, className: "w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 text-white text-xs font-bold" }, ">")
        )
      )
    ),
    React.createElement("div", { className: "relative z-10 bg-[#140E09] border-t border-[#3B2B1D] px-6 py-3.5 flex flex-wrap justify-center gap-2" },
      ([["ALL", "All Divisions"], ["RTW_BATCH", "Ready-to-Wear"], ["BESPOKE_MTO", "Bespoke MTO"], ["LUXURY_SERIALIZED", "Runway Serialized"], ["ACCESSORY_FOOTWEAR", "Footwear"], ["SAVED", "Saved Wishlist"]] as const).map(([code, lbl]) =>
        React.createElement("button", { key: code, onClick: () => setFilter(code), className: `px-4 py-1.5 rounded-full text-xs border transition ${filter === code ? "border-amber-400 bg-amber-500 text-black font-bold" : "border-white/15 text-[#D6CBB8] hover:border-amber-400/50"}` }, lbl)
      )
    )
  );
}

