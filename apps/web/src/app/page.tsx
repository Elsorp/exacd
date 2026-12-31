"use client";
import { ContactSection } from "./PublicBrandPages";

import React, { useEffect, useState } from "react";
import { CertificateVault } from "./CertificateVault";
import { HeroSlider } from "./HeroSlider";
import { LiveStatusBar } from "./LiveStatusBar";
import { HomeEditorialBlocks } from "./HomeEditorialBlocks";
import { ClientAuthModal, type ClientSession } from "./ClientAuthModal";
import { ClientTracker } from "./ClientTracker";
import { MeasurementVault } from "./MeasurementVault";
import { PublicAcademy } from "./PublicAcademy";
import { PublicInvestors } from "./PublicInvestors";
import { PublicMarketplace } from "./PublicMarketplace";
import { VirtualFittingModal } from "../components/studio/VirtualFittingModal";
import { AboutHeritageSection, BespokeProcessSection, BoutiquesSection, ClientCareSection, LookbookSection } from "./PublicBrandPages";
import type { Currency, Product } from "./types";

const API = (process.env.NEXT_PUBLIC_API_URL || (typeof window !== "undefined" ? `http://${window.location.hostname}:4200` : "http://localhost:4200"));
type StoreTab = "COLLECTIONS" | "LOOKBOOK" | "OUR_STORY" | "BESPOKE_GUIDE" | "BESPOKE_FIT" | "ACADEMY" | "MARKETPLACE" | "INVESTORS" | "TRACKER" | "BOUTIQUES" | "AUTHENTICITY" | "CLIENT_CARE" | "CONTACT";

export default function PublicStorefront() {
  const [tab, setTab] = useState<StoreTab>(() => (typeof window !== "undefined" && new URLSearchParams(window.location.search).get("academy_ref") ? "ACADEMY" : "COLLECTIONS"));
  const [currency, setCurrency] = useState<Currency>("GHS");
  const [filter, setFilter] = useState<string>("ALL");
  const [products, setProducts] = useState<Product[]>([]);
  const [profiles, setProfiles] = useState<any[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [certificates, setCertificates] = useState<any[]>([]);
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [selectedProfile, setSelectedProfile] = useState<string>("");
  const [toast, setToast] = useState<string | null>(null);
  const [activeClient, setActiveClient] = useState<ClientSession | null>(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"FEATURED" | "PRICE_ASC" | "PRICE_DESC">("FEATURED");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [tryOnProduct, setTryOnProduct] = useState<Product | null>(null);
  const [bag, setBag] = useState<Array<{ product: Product; choiceVal: string; profileId: string; qty: number }>>([]);
  const [bagOpen, setBagOpen] = useState(false);
  const [wishlist, setWishlist] = useState<Array<string>>([]);
  const [newsletterEmail, setNewsletterEmail] = useState("");

  useEffect(() => {
    try {
      const savedWl = localStorage.getItem("exacd_wishlist");
      if (savedWl) setWishlist(JSON.parse(savedWl));
    } catch {}
  }, []);

  const toggleWishlist = (productId: string, title: string) => {
    setWishlist((prev) => {
      const exists = prev.includes(productId);
      const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
      localStorage.setItem("exacd_wishlist", JSON.stringify(next));
      setToast(exists ? `Removed "${title}" from Saved Pieces` : `Saved "${title}" to your Wishlist`);
      return next;
    });
  };

  const addToBag = (p: Product) => {
    const choiceVal = choice[p.id] || "";
    setBag((prev) => {
      const idx = prev.findIndex((x) => x.product.id === p.id && x.choiceVal === choiceVal);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], qty: copy[idx].qty + 1 };
        return copy;
      }
      return [...prev, { product: p, choiceVal, profileId: selectedProfile, qty: 1 }];
    });
    setBagOpen(true);
  };

  const checkoutBag = async (depositPct: number) => {
    if (bag.length === 0) return;
    const customerId = activeClient?.id || clients[0]?.id;
    if (!customerId) return setToast("Please sign in or wait for catalog sync.");
    const items = bag.map(({ product: p, choiceVal, profileId, qty }) => {
      if (p.archetype === "RTW_BATCH" || p.archetype === "ACCESSORY_FOOTWEAR") {
        return { archetype: p.archetype, variantId: choiceVal || p.variants?.[0]?.id, quantity: qty };
      }
      if (p.archetype === "LUXURY_SERIALIZED") {
        return { archetype: p.archetype, serializedUnitId: choiceVal || p.serializedUnits?.find((u) => !u.isSold)?.id, quantity: 1 };
      }
      return { archetype: p.archetype, productId: p.id, measurementProfileId: profileId || undefined, customNotes: choiceVal || "Bespoke web order", quantity: qty };
    });
    setToast("Initializing multi-item Paystack checkout...");
    const res = await fetch(`${API}/payments/paystack/initialize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId, currency, depositPct, callbackUrl: window.location.origin, items }),
    });
    const data = await res.json();
    if (!res.ok) return setToast(data.message || "Checkout error");
    window.location.href = data.authorizationUrl;
  };

  const load = async () => {
    const [p, mp, cl, coa] = await Promise.all([
      fetch(`${API}/catalog/products`).then((r) => r.json()),
      fetch(`${API}/measurements`).then((r) => r.json()),
      fetch(`${API}/pos/clients`).then((r) => r.json()),
      fetch(`${API}/catalog/certificates`).then((r) => r.json()),
    ]);
    setProducts(Array.isArray(p) ? p : []);
    setProfiles(Array.isArray(mp) ? mp : []);
    setClients(Array.isArray(cl) ? cl : []);
    setCertificates(Array.isArray(coa) ? coa : []);
    if (Array.isArray(mp) && mp[0] && !selectedProfile) setSelectedProfile(mp[0].id);
    const defaults: Record<string, string> = {};
    (Array.isArray(p) ? p : []).forEach((item: Product) => {
      if (item.variants?.[0]) defaults[item.id] = item.variants[0].id;
      const openUnit = item.serializedUnits?.find((u) => !u.isSold);
      if (openUnit) defaults[item.id] = openUnit.id;
    });
    setChoice((prev) => ({ ...defaults, ...prev }));
  };

  useEffect(() => {
    const init = async () => {
      const saved = localStorage.getItem("exacd_client");
      if (saved) { try { setActiveClient(JSON.parse(saved)); } catch {} }
      const params = new URLSearchParams(window.location.search);
      const pskRef = params.get("psk_ref");
      const orderId = params.get("orderId");
      const simAmount = params.get("sim_amount");
      if (pskRef && orderId) {
        const res = await fetch(`${API}/payments/paystack/verify`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reference: pskRef, orderId, simAmount: simAmount || undefined }),
        });
        const verified = await res.json();
        if (res.ok) setToast(`Payment confirmed for ${verified.orderNumber} (${verified.status})!`);
        window.history.replaceState({}, "", window.location.pathname);
      }
      await load();
    };
    init();
  }, []);

  const buyWithPaystack = async (p: Product, depositPct = 100) => {
    const customerId = activeClient?.id || clients[0]?.id;
    if (!customerId) return setToast("Please register a client profile first");
    const item: Record<string, unknown> = { productId: p.id, quantity: 1 };
    if (p.archetype === "RTW_BATCH" || p.archetype === "ACCESSORY_FOOTWEAR") item.variantId = choice[p.id];
    if (p.archetype === "LUXURY_SERIALIZED") item.serializedUnitId = choice[p.id];
    if (p.archetype === "BESPOKE_MTO") {
      item.measurementProfileId = selectedProfile || undefined;
      item.customSpecs = { notes: choice[p.id] || "Accra Atelier Tailoring", depositPct };
    }
    const res = await fetch(`${API}/payments/paystack/initialize`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ customerId, currency, depositPct, callbackUrl: window.location.origin, items: [item] }),
    });
    const data = await res.json();
    if (!res.ok) return setToast(data.message || "Checkout error");
    window.location.href = data.authorizationUrl;
  };
  const filteredProducts = (filter === "ALL" ? products : filter === "SAVED" ? products.filter((p) => wishlist.includes(p.id)) : products.filter((p: any) => p.archetype === filter || p.collection?.slug === filter))
    .filter((p) => !searchQuery.trim() || p.title.toLowerCase().includes(searchQuery.toLowerCase()) || (p.description || "").toLowerCase().includes(searchQuery.toLowerCase()))
    .slice()
    .sort((a, b) => {
      const pa = Number(currency === "GHS" ? a.basePriceGHS : a.basePriceUSD);
      const pb = Number(currency === "GHS" ? b.basePriceGHS : b.basePriceUSD);
      if (sortBy === "PRICE_ASC") return pa - pb;
      if (sortBy === "PRICE_DESC") return pb - pa;
      return 0;
    });

  return React.createElement("div", { className: "relative min-h-screen bg-[#141210] text-[#F5EFE6] flex flex-col overflow-x-hidden" },
    React.createElement("div", { "aria-hidden": "true", className: "pointer-events-none fixed inset-0 z-0 flex items-center justify-center overflow-hidden" },
      React.createElement("div", { className: "w-[320px] h-[320px] sm:w-[480px] sm:h-[480px] md:w-[620px] md:h-[620px] rounded-full bg-amber-400/20 blur-3xl absolute animate-pulse" }),
      React.createElement("div", { className: "w-[380px] h-[380px] rounded-full bg-amber-300/15 blur-2xl absolute" }),
      React.createElement("div", { className: "exacd-logo-ring-wrap w-[260px] sm:w-[360px] md:w-[460px]" },
        React.createElement("img", { src: "/ex-acd_logo.png", alt: "", className: "w-full h-full object-contain opacity-[0.18] brightness-125 contrast-125 drop-shadow-[0_0_45px_rgba(250,204,21,0.85)]" }),
        React.createElement("span", { className: "exacd-center-star" }),
        React.createElement("span", { className: "exacd-center-star exacd-center-star-trail" })
      )
    ),
    React.createElement(ClientAuthModal, { open: authOpen, onClose: () => setAuthOpen(false), apiUrl: API, onSignedIn: (c) => { setActiveClient(c); setToast(`Welcome back to Ex-ACD, ${c.fullName}!`); load(); } }),
    React.createElement(LiveStatusBar, { apiUrl: API }),
    React.createElement("header", { className: "sticky top-0 z-40 border-b border-amber-500/25 bg-[#0F1115] text-[#FAF7F2] shadow-xl" },
      React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 pt-3 pb-2.5 flex flex-wrap items-center justify-between gap-3" },
        React.createElement("button", { type: "button", onClick: () => setTab("COLLECTIONS"), className: "flex items-center gap-3.5 text-left" },
          React.createElement("span", { className: "relative flex items-center justify-center shrink-0" },
            React.createElement("span", { className: "w-24 h-24 rounded-full bg-amber-400/25 blur-xl absolute animate-pulse pointer-events-none" }),
            React.createElement("span", { className: "exacd-logo-ring-wrap h-24 z-10" },
              React.createElement("img", { src: "/ex-acd_logo.png", alt: "Ex-ACD Crest", className: "w-full h-full object-contain brightness-125 contrast-125 drop-shadow-[0_0_18px_rgba(250,204,21,0.85)]" }),
              React.createElement("span", { className: "exacd-star-sparkle z-20", style: { width: "22px", height: "22px" } }),
              React.createElement("span", { className: "exacd-star-sparkle exacd-star-sparkle-trail z-20", style: { width: "15px", height: "15px" } })
            )
          ),
          React.createElement("div", null,
            React.createElement("span", { className: "text-[10px] tracking-[0.35em] uppercase text-amber-400 block font-bold" }, "Accra • London • Paris"),
            React.createElement("span", { className: "text-[clamp(0.9rem,2.1vw,1.3rem)] font-bold tracking-[0.09em] text-white font-serif leading-snug block" }, "EXOTIC AFRICA CLOTHING DESIGN & ACADEMY")
          )
        ),
        React.createElement("div", { className: "flex items-center gap-2" },
          React.createElement("div", { className: "flex rounded-full bg-black/40 p-0.5 border border-white/15" },
            (["GHS", "USD"] as Array<Currency>).map((curCode) =>
              React.createElement("button", { key: curCode, onClick: () => setCurrency(curCode), className: `px-2.5 py-1 rounded-full text-[11px] font-bold transition ${currency === curCode ? "bg-amber-500 text-black" : "text-[#D6CBB8] hover:text-white"}` }, curCode === "GHS" ? "₵ GHS" : "$ USD")
            )
          ),
          React.createElement("button", { onClick: () => setBagOpen(true), className: "text-xs bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 px-3 py-1.5 rounded-full font-bold transition" }, `Bag (${bag.reduce((s, x) => s + x.qty, 0)})`),
          activeClient
            ? React.createElement("button", { onClick: () => { localStorage.removeItem("exacd_client"); setActiveClient(null); setToast("Signed out."); }, className: "text-xs bg-white/10 border border-amber-500/40 text-amber-200 px-3 py-1.5 rounded-full font-semibold" }, `${activeClient.fullName.split(" ")[0]} (Out)`)
            : React.createElement("button", { onClick: () => setAuthOpen(true), className: "text-xs bg-white/10 hover:bg-white/15 border border-white/15 text-white px-3 py-1.5 rounded-full font-semibold transition" }, "Sign In"),
          React.createElement("a", { href: "/erp", className: "text-xs bg-amber-500 hover:bg-amber-400 text-black px-3.5 py-1.5 rounded-full font-bold transition" }, "ERP →")
        )
      ),
      React.createElement("nav", { className: "border-t border-white/10" },
        React.createElement("div", { className: "max-w-7xl mx-auto px-4 sm:px-6 py-2 flex items-center lg:justify-between gap-1.5 overflow-x-auto no-scrollbar" },
          ([["COLLECTIONS", "Home"], ["LOOKBOOK", "Lookbook"], ["OUR_STORY", "Heritage"], ["BESPOKE_GUIDE", "Bespoke"], ["BESPOKE_FIT", "15-Pt Fit"], ["ACADEMY", "Academy"], ["MARKETPLACE", "Ghana Shops"], ["INVESTORS", "Investors"], ["TRACKER", "Orders"], ["BOUTIQUES", "Boutiques"], ["AUTHENTICITY", "COA"], ["CLIENT_CARE", "Client Care"]] as const).map(([id, label]) =>
            React.createElement("button", {
              key: id,
              onClick: () => setTab(id),
              className: `px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap transition ${tab === id ? "bg-amber-500 text-black shadow-sm" : "text-[#E5DEC9] hover:bg-white/10 hover:text-white"}`
            }, label)
          )
        )
      )
    ),    tab === "COLLECTIONS" && React.createElement(HeroSlider, { products, filter, setFilter, onNavigateTab: (t) => setTab(t) }),
    mobileMenuOpen && React.createElement("div", { className: "xl:hidden border-b border-zinc-800 bg-[#0A0A0E] px-6 py-4 grid grid-cols-2 sm:grid-cols-3 gap-2" },
      ([["COLLECTIONS", "Home & Collections"], ["LOOKBOOK", "Lookbook"], ["OUR_STORY", "Our Heritage"], ["BESPOKE_GUIDE", "Bespoke Guide"], ["BESPOKE_FIT", "15-Pt Fit Vault"], ["ACADEMY", "Academy"], ["MARKETPLACE", "Ghana Shops"], ["INVESTORS", "Investors"], ["TRACKER", "Order Tracker"], ["BOUTIQUES", "Boutiques"], ["AUTHENTICITY", "COA"], ["CLIENT_CARE", "Client Care"]] as const).map(([id, label]) =>
        React.createElement("button", { key: id, onClick: () => { setTab(id); setMobileMenuOpen(false); }, className: `px-3 py-2 rounded-xl text-left text-xs font-semibold ${tab === id ? "bg-amber-500 text-black" : "bg-zinc-900/80 text-zinc-300"}` }, label)
      ),
      React.createElement("a", { href: "/erp", className: "px-3 py-2 rounded-xl text-left text-xs font-semibold bg-[#0F1115] text-amber-300 font-bold" }, "Atelier ERP →")
    ),
    React.createElement(VirtualFittingModal, { product: tryOnProduct, currency, onClose: () => setTryOnProduct(null), onAddToBag: (prod) => addToBag(prod) }),
    quickViewProduct && React.createElement("div", { className: "fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4", onClick: () => setQuickViewProduct(null) },
      React.createElement("div", { className: "bg-[#0C0C0F] border border-amber-500/30 rounded-2xl max-w-xl w-full p-6 space-y-4 shadow-2xl", onClick: (e) => e.stopPropagation() },
        React.createElement("div", { className: "flex justify-between items-start gap-3" },
          React.createElement("div", null,
            React.createElement("span", { className: "text-[10px] font-mono uppercase tracking-widest text-amber-400" }, quickViewProduct.archetype.replace("_", " ")),
            React.createElement("h3", { className: "text-2xl font-bold text-white mt-0.5" }, quickViewProduct.title)
          ),
          React.createElement("button", { onClick: () => setQuickViewProduct(null), className: "text-zinc-400 hover:text-white text-sm px-2 py-1" }, "✕")
        ),
        quickViewProduct.imageUrl && React.createElement("img", { src: quickViewProduct.imageUrl, alt: quickViewProduct.title, className: "w-full h-56 object-cover rounded-xl border border-zinc-800" }),
        React.createElement("p", { className: "text-xs text-zinc-300 leading-relaxed" }, quickViewProduct.description),
        React.createElement("div", { className: "flex justify-between items-center pt-3 border-t border-zinc-800" },
          React.createElement("span", { className: "text-lg font-bold text-amber-300" }, currency === "GHS" ? `₵${Number(quickViewProduct.basePriceGHS).toLocaleString()}` : `$${Number(quickViewProduct.basePriceUSD).toLocaleString()}`),
          React.createElement("button", { onClick: () => { const prod = quickViewProduct; setQuickViewProduct(null); buyWithPaystack(prod, prod.archetype === "BESPOKE_MTO" ? 50 : 100); }, className: "bg-amber-500 hover:bg-amber-400 text-black font-bold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider" }, quickViewProduct.archetype === "BESPOKE_MTO" ? "Reserve with 50% Deposit" : "Acquire Now")
        )
      )
    ),
        bagOpen && React.createElement("div", { className: "fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex justify-end", onClick: () => setBagOpen(false) },
      React.createElement("div", { className: "w-full max-w-md bg-[#0C0C0F] border-l border-zinc-800 h-full p-6 flex flex-col justify-between", onClick: (e) => e.stopPropagation() },
        React.createElement("div", { className: "space-y-4 overflow-y-auto" },
          React.createElement("div", { className: "flex justify-between items-center border-b border-zinc-800 pb-4" },
            React.createElement("div", null,
              React.createElement("span", { className: "text-[10px] font-mono uppercase tracking-widest text-amber-400" }, "Osu Flagship Checkout"),
              React.createElement("h3", { className: "text-lg font-bold text-white" }, "Your Atelier Bag")
            ),
            React.createElement("button", { onClick: () => setBagOpen(false), className: "text-zinc-400 hover:text-white px-2 py-1" }, "✕")
          ),
          bag.length === 0
            ? React.createElement("p", { className: "text-xs text-zinc-500 py-8 text-center" }, "Your bag is empty. Add couture, ready-to-wear, or footwear pieces to combine them into one order.")
            : bag.map((item, idx) => {
                const unitPrice = Number(currency === "GHS" ? item.product.basePriceGHS : item.product.basePriceUSD);
                return React.createElement("div", { key: idx, className: "bg-zinc-950 border border-zinc-800/90 rounded-xl p-3.5 flex justify-between items-center gap-3" },
                  React.createElement("div", null,
                    React.createElement("p", { className: "text-xs font-bold text-white" }, item.product.title),
                    React.createElement("p", { className: "text-[11px] text-zinc-400 mt-0.5" }, `Qty: ${item.qty} × ${currency} ${unitPrice.toLocaleString()}`)
                  ),
                  React.createElement("button", { onClick: () => setBag(bag.filter((_, i) => i !== idx)), className: "text-[11px] text-red-400 hover:underline" }, "Remove")
                );
              })
        ),
        bag.length > 0 && React.createElement("div", { className: "pt-4 border-t border-zinc-800 space-y-3" },
          React.createElement("div", { className: "flex justify-between text-sm font-bold text-white" },
            React.createElement("span", null, "Bag Subtotal"),
            React.createElement("span", { className: "text-amber-300" }, `${currency} ${bag.reduce((s, it) => s + Number(currency === "GHS" ? it.product.basePriceGHS : it.product.basePriceUSD) * it.qty, 0).toLocaleString()}`)
          ),
          React.createElement("div", { className: "grid grid-cols-2 gap-2" },
            React.createElement("button", { onClick: () => checkoutBag(50), className: "bg-zinc-900 border border-amber-500/40 text-amber-300 font-bold py-3 rounded-xl text-xs uppercase" }, "50% Deposit"),
            React.createElement("button", { onClick: () => checkoutBag(100), className: "bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 rounded-xl text-xs uppercase" }, "Checkout 100%")
          )
        )
      )
    ),
    React.createElement("main", { className: "flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10" },
      tab === "COLLECTIONS" && React.createElement("div", { className: "mb-7 flex flex-wrap justify-between items-center gap-3 relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 rounded-2xl p-3.5 shadow-lg" },
        React.createElement("div", { className: "w-full flex flex-wrap gap-1.5 pt-2 border-t border-zinc-800/80" }, ([["ALL","All Pieces"],["bridal-ceremonial","Bridal & Gala"],["heritage-kente","Kente Outfits"],["sovereign-bubu-kaftan","Luxury Bubu & Kaftan"],["contemporary-ankara","Ankara 2-Piece & Dresses"],["executive-menswear","Male Kaftan & Suits"],["SAVED","Saved"]] as const).map(([k,lbl]) => React.createElement("button", { key: k, onClick: () => setFilter(k), className: "px-3 py-1 rounded-full text-[11px] font-bold transition " + (filter === k ? "bg-amber-500 text-black" : "bg-zinc-900 text-zinc-300 hover:bg-zinc-800") }, lbl))),
        React.createElement("input", { type: "text", placeholder: "Search Kente couture, Agbada, calfskin footwear...", value: searchQuery, onChange: (e) => setSearchQuery((e.target as HTMLInputElement).value), className: "flex-1 min-w-[220px] bg-[#12100E] border border-zinc-700/80 rounded-xl text-[#F5EFE6] px-3.5 py-2 text-xs text-zinc-900" }),
        React.createElement("div", { className: "flex items-center gap-2 text-xs" },
          React.createElement("span", { className: "text-amber-200/80 font-semibold" }, `${filteredProducts.length} pieces`),
          React.createElement("select", { value: sortBy, onChange: (e) => setSortBy((e.target as HTMLSelectElement).value as any), className: "bg-[#12100E] border border-zinc-700/80 rounded-xl text-[#F5EFE6] px-3 py-2 text-xs text-amber-300 font-bold" },
            React.createElement("option", { value: "FEATURED" }, "Sort: Featured"),
            React.createElement("option", { value: "PRICE_ASC" }, "Price: Low to High"),
            React.createElement("option", { value: "PRICE_DESC" }, "Price: High to Low")
          )
        )
      ),
      toast && React.createElement("div", { className: "mb-6 p-3.5 rounded-xl bg-[#0F1115] border border-[#B47B2B] text-amber-200 text-xs font-medium shadow-lg flex justify-between" },
        React.createElement("span", null, toast),
        React.createElement("button", { onClick: () => setToast(null) }, "✕")
      ),
      tab === "COLLECTIONS" && React.createElement("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-7" },
        filteredProducts.map((p) => React.createElement("article", { key: p.id, className: "group relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 hover:border-amber-400/60 rounded-2xl p-6 flex flex-col justify-between shadow-md hover:shadow-xl transition-all duration-300" },
          React.createElement("div", null,
            (() => { const fallbackImg = p.imageUrl || (p.archetype === "BESPOKE_MTO" ? "/images/kente-agbada.svg" : p.archetype === "LUXURY_SERIALIZED" ? "/images/slide-1.svg" : "/images/slide-2.svg"); return React.createElement("div", { className: "mb-4 overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-950 aspect-[4/5]" }, React.createElement("img", { src: fallbackImg, alt: p.title, className: "w-full h-full object-cover object-top hover:scale-105 transition duration-500" })); })(),
            React.createElement("div", { className: "flex justify-between items-center mb-3" },
              React.createElement("span", { className: "text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded-full bg-[#0F1115] text-amber-300 font-bold" }, p.archetype.replace("_", " ")),
              React.createElement("span", { className: "text-xl font-bold text-amber-300" }, currency === "GHS" ? `₵${Number(p.basePriceGHS).toLocaleString()}` : `$${Number(p.basePriceUSD).toLocaleString()}`)
            ),
            React.createElement("div", { className: "flex justify-between items-start gap-2" }, React.createElement("h3", { className: "text-2xl font-bold text-white group-hover:text-amber-300 transition" }, p.title), React.createElement("button", { type: "button", onClick: () => setQuickViewProduct(p), className: "text-[11px] font-bold text-amber-400 hover:underline shrink-0" }, "Quick View")),
            React.createElement("p", { className: "text-sm text-zinc-300 mt-1.5 mb-5" }, p.description),
            (p.archetype === "RTW_BATCH" || p.archetype === "ACCESSORY_FOOTWEAR") && React.createElement("select", { value: choice[p.id] || "", onChange: (e) => setChoice({ ...choice, [p.id]: (e.target as HTMLSelectElement).value }), className: "w-full bg-[#12100E] border border-zinc-700/80 rounded-xl text-[#F5EFE6] p-3 text-xs text-zinc-900" },
              p.variants.map((v) => React.createElement("option", { key: v.id, value: v.id }, `${v.sizeLabel} (${v.colorName}) — ${v.stockOnHand} in stock`))
            ),
            p.archetype === "LUXURY_SERIALIZED" && React.createElement("select", { value: choice[p.id] || "", onChange: (e) => setChoice({ ...choice, [p.id]: (e.target as HTMLSelectElement).value }), className: "w-full bg-[#12100E] border border-zinc-700/80 rounded-xl text-[#F5EFE6] p-3 text-xs text-zinc-900" },
              p.serializedUnits.map((u) => React.createElement("option", { key: u.id, value: u.id, disabled: u.isSold }, `${u.serialNumber} — ${u.isSold ? "SOLD OUT" : "AVAILABLE"}`))
            ),
            p.archetype === "BESPOKE_MTO" && React.createElement("div", { className: "space-y-2.5" },
              React.createElement("select", { value: selectedProfile, onChange: (e) => setSelectedProfile((e.target as HTMLSelectElement).value), className: "w-full bg-[#12100E] border border-zinc-700/80 rounded-xl text-[#F5EFE6] p-3 text-xs text-zinc-900" },
                React.createElement("option", { value: "" }, `-- Select Saved 15-Pt Measurement Profile (${profiles.length}) --`),
                profiles.map((mp) => React.createElement("option", { key: mp.id, value: mp.id }, `${mp.profileLabel} (${mp.unit})`))
              ),
              React.createElement("input", { type: "text", placeholder: "Bespoke embroidery or fit notes...", value: choice[p.id] || "", onChange: (e) => setChoice({ ...choice, [p.id]: (e.target as HTMLInputElement).value }), className: "w-full bg-[#12100E] border border-zinc-700/80 rounded-xl text-[#F5EFE6] p-3 text-xs text-zinc-900" })
            )
          ),
          React.createElement("div", { className: "mt-6 space-y-2" },
            p.archetype === "BESPOKE_MTO"
              ? React.createElement("div", { className: "grid grid-cols-2 gap-2" },
                  React.createElement("button", { onClick: () => buyWithPaystack(p, 50), className: "bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider" }, "50% Deposit"),
                  React.createElement("button", { onClick: () => buyWithPaystack(p, 100), className: "bg-zinc-900 hover:bg-zinc-800 border border-amber-500/40 text-amber-300 font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider" }, "100% Full")
                )
              : React.createElement("button", { onClick: () => buyWithPaystack(p, 100), className: "w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider" }, "Acquire Piece (MoMo / Card)"),
            React.createElement("div", { className: "grid grid-cols-2 gap-2" },
          React.createElement("button", { onClick: () => setTryOnProduct(p), className: "w-full bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-semibold py-2 rounded-xl text-[11px] uppercase tracking-wider" }, "Try On Virtually"),
          React.createElement("button", { onClick: () => addToBag(p), className: "w-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-300 font-semibold py-2 rounded-xl text-[11px] uppercase tracking-wider" }, "+ Atelier Bag")
        ),
            React.createElement("div", { className: "grid grid-cols-2 gap-2 pt-1" },
              React.createElement("button", { type: "button", onClick: () => toggleWishlist(p.id, p.title), className: `py-1.5 rounded-xl border text-[11px] font-medium ${wishlist.includes(p.id) ? "border-amber-400 bg-amber-500/15 text-amber-300 font-bold" : "border-zinc-700 bg-[#141210] text-zinc-200 hover:border-[#B47B2B]"}` }, wishlist.includes(p.id) ? "Saved in Wishlist" : "Save Piece"),
              React.createElement("button", { type: "button", onClick: () => window.open(["https://wa.", "me/233551002645?text=", encodeURIComponent(`Hello EX-ACD Osu Stylist, I have a question about "${p.title}".`)].join(""), "_blank", "noopener,noreferrer"), className: "py-1.5 rounded-xl border border-emerald-500/35 bg-emerald-500/15 text-emerald-300 text-[11px] font-bold hover:bg-emerald-500/25" }, "Ask Stylist (WhatsApp)")
            )
          )
        ))
      ),
      tab === "COLLECTIONS" && React.createElement(HomeEditorialBlocks, { onNavigateTab: (t) => setTab(t) }),
      tab === "BESPOKE_FIT" && React.createElement(MeasurementVault, { profiles, customerId: activeClient?.id || clients[0]?.id, apiUrl: API, onSaved: () => { setToast("15-Point Measurement Profile saved!"); load(); } }),
      tab === "TRACKER" && React.createElement(ClientTracker, { apiUrl: API, customerId: activeClient?.id || clients[0]?.id, onNotify: (msg: string) => setToast(msg) }),
      tab === "ACADEMY" && React.createElement(PublicAcademy, { apiUrl: API, currency, onNotify: (msg: string) => setToast(msg) }),
      tab === "LOOKBOOK" && React.createElement(LookbookSection, {
        onShopCategory: (f) => { setFilter(f); setTab("COLLECTIONS"); },
        onBookBespoke: () => setTab("BESPOKE_GUIDE"),
      }),
      tab === "OUR_STORY" && React.createElement(AboutHeritageSection, {
        onExploreCollections: () => setTab("COLLECTIONS"),
        onBookFitting: () => setTab("BOUTIQUES"),
      }),
      tab === "BESPOKE_GUIDE" && React.createElement(BespokeProcessSection, {
        onGoFitVault: () => setTab("BESPOKE_FIT"),
        onGoCollections: () => { setFilter("BESPOKE_MTO"); setTab("COLLECTIONS"); },
      }),
      tab === "BOUTIQUES" && React.createElement(BoutiquesSection),
      tab === "CLIENT_CARE" && React.createElement(ClientCareSection),
      tab === "CONTACT" && React.createElement(ContactSection, { apiUrl: API, onNotify: (msg: string) => setToast(msg) }),
      tab === "MARKETPLACE" && React.createElement(PublicMarketplace, { apiUrl: API, currency, onNotify: (msg: string) => setToast(msg) }),
      tab === "INVESTORS" && React.createElement(PublicInvestors, { apiUrl: API, onNotify: (msg: string) => setToast(msg) }),
      tab === "AUTHENTICITY" && React.createElement(CertificateVault, { certificates })
    ),
    React.createElement("footer", { className: "border-t border-[#3B2B1D] bg-[#0F1115] px-6 lg:px-12 py-12 text-xs text-[#D6CBB8] space-y-8" },
      React.createElement("div", { className: "max-w-6xl mx-auto grid sm:grid-cols-2 lg:grid-cols-4 gap-8" },
        React.createElement("div", { className: "space-y-3" },
          React.createElement("div", { className: "flex items-center gap-3" },
            React.createElement("span", { className: "relative flex items-center justify-center shrink-0" },
              React.createElement("span", { className: "w-16 h-16 rounded-full bg-amber-400/25 blur-lg absolute animate-pulse pointer-events-none" }),
              React.createElement("span", { className: "exacd-logo-ring-wrap h-16 z-10" },
                React.createElement("img", { src: "/ex-acd_logo.png", alt: "EX-ACD Crest", className: "w-full h-full object-contain brightness-125 contrast-125 drop-shadow-[0_0_15px_rgba(250,204,21,0.85)]" }),
                React.createElement("span", { className: "exacd-star-sparkle z-20", style: { width: "16px", height: "16px" } }),
                React.createElement("span", { className: "exacd-star-sparkle exacd-star-sparkle-trail z-20", style: { width: "11px", height: "11px" } })
              )
            ),
            React.createElement("div", null,
              React.createElement("p", { className: "font-bold text-white tracking-wider leading-snug" }, "EXOTIC AFRICA CLOTHING DESIGN & ACADEMY")
            )
          ),
          React.createElement("p", { className: "text-[#B8AA96] leading-relaxed" }, "Wedding Gowns, Male & Female Outfits, Bespoke Tailoring, Sewing Academy, Ready-to-Wear (RTW), Jewellery, Fabrics & Accessories."),
          React.createElement("form", {
            onSubmit: (e: React.FormEvent) => {
              e.preventDefault();
              if (!newsletterEmail.trim()) return;
              setToast(`Subscribed ${newsletterEmail.trim()} to EX-ACD Private Runway Drops!`);
              setNewsletterEmail("");
            },
            className: "pt-2 flex gap-1.5"
          },
            React.createElement("input", { type: "email", required: true, placeholder: "Join VIP Drop List (Email)", value: newsletterEmail, onChange: (e) => setNewsletterEmail((e.target as HTMLInputElement).value), className: "flex-1 min-w-0 bg-black/30 border border-white/15 rounded-lg px-2.5 py-1.5 text-[11px] text-white" }),
            React.createElement("button", { type: "submit", className: "bg-amber-500 hover:bg-amber-400 text-black font-bold px-3 py-1.5 rounded-lg text-[11px]" }, "Join")
          )
        ),
        React.createElement("div", { className: "space-y-2" },
          React.createElement("p", { className: "font-bold text-white uppercase tracking-wider text-[11px]" }, "Maison & Collections"),
          React.createElement("div", { className: "flex flex-col items-start space-y-1.5" },
            React.createElement("button", { onClick: () => setTab("COLLECTIONS"), className: "hover:text-amber-300" }, "All Collections"),
            React.createElement("button", { onClick: () => setTab("LOOKBOOK"), className: "hover:text-amber-300" }, "Runway Lookbook"),
            React.createElement("button", { onClick: () => setTab("OUR_STORY"), className: "hover:text-amber-300" }, "About Us & Heritage"),
            React.createElement("button", { onClick: () => setTab("ACADEMY"), className: "hover:text-amber-300" }, "Fashion Design Academy"),
            React.createElement("button", { onClick: () => setTab("MARKETPLACE"), className: "hover:text-amber-300" }, "Ghana Artisan Shops"),
            React.createElement("button", { onClick: () => setTab("INVESTORS"), className: "hover:text-amber-300" }, "Partners & Investors")
          )
        ),
        React.createElement("div", { className: "space-y-2" },
          React.createElement("p", { className: "font-bold text-white uppercase tracking-wider text-[11px]" }, "Bespoke & Client Services"),
          React.createElement("div", { className: "flex flex-col items-start space-y-1.5" },
            React.createElement("button", { onClick: () => setTab("BESPOKE_GUIDE"), className: "hover:text-amber-300" }, "Bespoke Commission Guide"),
            React.createElement("button", { onClick: () => setTab("BESPOKE_FIT"), className: "hover:text-amber-300" }, "15-Point Fit Vault"),
            React.createElement("button", { onClick: () => setTab("TRACKER"), className: "hover:text-amber-300" }, "Order Tracker & Fittings"),
            React.createElement("button", { onClick: () => setTab("AUTHENTICITY"), className: "hover:text-amber-300" }, "Authenticity COA Vault"),
            React.createElement("button", { onClick: () => setTab("CLIENT_CARE"), className: "hover:text-amber-300" }, "Shipping & Client Care")
          )
        ),
        React.createElement("div", { className: "space-y-2" },
          React.createElement("p", { className: "font-bold text-white uppercase tracking-wider text-[11px]" }, "Flagship Atelier"),
          React.createElement("p", { className: "text-[#E5DEC9]" }, "GK-085-90375, Kpone-Katamanso Municipal District, PMB 107 MD, Greater Accra Region, GH"),
          React.createElement("p", { className: "text-amber-300 font-semibold" }, "Tel / WhatsApp: 0551002645 / 0506355446"),
          React.createElement("p", { className: "text-[#E5DEC9] break-all" }, "Email: exacd.fashionacademy@gmail.com"),
          React.createElement("p", { className: "text-[#B8AA96]" }, "Salons: Accra • London • Paris"),
          React.createElement("button", { onClick: () => setTab("CONTACT"), className: "text-amber-400 hover:underline pt-1 block font-bold" }, "Contact Us & Concierge →")
        )
      ),
      React.createElement("div", { className: "max-w-6xl mx-auto pt-6 border-t border-white/10 flex flex-wrap justify-between items-center gap-4 text-[#B8AA96]" },
        React.createElement("span", null, "© 2026 Exotic Africa Clothing Design & Academy (EX-ACD) • Kpone-Katamanso, Greater Accra, GH • Powered by EKAS"),
        React.createElement("a", { href: "/erp", className: "text-amber-300 hover:text-amber-200 font-semibold" }, "Staff Enterprise ERP Portal →")
      )
    )
  );
}





































