"use client";
import React from "react";

export function AboutHeritageSection({ onExploreCollections, onBookFitting }: { onExploreCollections: () => void; onBookFitting: () => void }) {
  return React.createElement("div", { className: "space-y-12" },
    React.createElement("div", { className: "border-b border-amber-500/20 pb-8 grid lg:grid-cols-5 gap-8 items-center" },
      React.createElement("div", { className: "lg:col-span-3 space-y-4" },
        React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.35em] text-amber-400" }, "Our Heritage • Founded in Accra, Ghana"),
        React.createElement("h2", { className: "text-3xl md:text-4xl font-bold text-white leading-tight" }, "Where West African Royal Loom Craft Meets Architectural Tailoring"),
        React.createElement("p", { className: "text-sm text-zinc-200 leading-relaxed" }, "Exotic Africa Clothing Design & Academy (EX-ACD) was established in Osu, Accra to elevate indigenous Ghanaian textiles—handwoven Bonwire silk Kente, northern Fugu strip-cloth, and vegetable-tanned Osu calfskin—into numbered couture editions and precision 15-point bespoke garments."),
        React.createElement("p", { className: "text-sm text-zinc-100 leading-relaxed" }, "Alongside our flagship atelier, the EX-ACD School of Couture & Craft trains the next generation of master tailors, pattern drafters, and textile artisans across West Africa."),
        React.createElement("div", { className: "pt-2 flex flex-wrap gap-3" },
          React.createElement("button", { onClick: onExploreCollections, className: "bg-amber-500 hover:bg-amber-400 text-black font-bold px-5 py-2.5 rounded-full text-xs uppercase tracking-wider" }, "Explore Collections"),
          React.createElement("button", { onClick: onBookFitting, className: "bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-white font-semibold px-5 py-2.5 rounded-full text-xs uppercase tracking-wider" }, "Book Private Fitting")
        )
      ),
      React.createElement("div", { className: "lg:col-span-2 relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 space-y-5" },
        React.createElement("div", { className: "flex items-center gap-4 border-b border-zinc-800 pb-4" },
          React.createElement("img", { src: "/ex-acd_logo.png", alt: "EX-ACD Crest", className: "w-16 h-16 object-contain exacd-embossed-logo" }),
          React.createElement("div", null,
            React.createElement("p", { className: "text-xs font-bold text-white" }, "The EX-ACD Standard"),
            React.createElement("p", { className: "text-[11px] text-amber-400 font-mono" }, "Accra • London • Paris")
          )
        ),
        React.createElement("div", { className: "grid grid-cols-2 gap-4 text-xs" },
          React.createElement("div", null, React.createElement("p", { className: "text-2xl font-bold text-amber-400" }, "15-Pt"), React.createElement("p", { className: "text-zinc-100 mt-0.5" }, "Anatomical Fit Profiling")),
          React.createElement("div", null, React.createElement("p", { className: "text-2xl font-bold text-white" }, "100%"), React.createElement("p", { className: "text-zinc-100 mt-0.5" }, "Serialized COA Provenance")),
          React.createElement("div", null, React.createElement("p", { className: "text-2xl font-bold text-emerald-400 font-bold" }, "8-Stage"), React.createElement("p", { className: "text-zinc-100 mt-0.5" }, "Master Tailor Inspection")),
          React.createElement("div", null, React.createElement("p", { className: "text-2xl font-bold text-white" }, "Osu"), React.createElement("p", { className: "text-zinc-100 mt-0.5" }, "Flagship Atelier & Academy"))
        )
      )
    ),
    React.createElement("div", { className: "grid md:grid-cols-3 gap-6" },
      React.createElement("div", { className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 space-y-2" },
        React.createElement("span", { className: "text-[10px] font-mono text-amber-400 uppercase" }, "01 • Textile Provenance"),
        React.createElement("h3", { className: "text-base font-bold text-white" }, "Direct Master Weaver Guilds"),
        React.createElement("p", { className: "text-xs text-zinc-100 leading-relaxed" }, "Every Kente bolt is commissioned directly from master strip-weavers in Bonwire and Agotime, preserving ancestral motifs while engineering modern drape.")
      ),
      React.createElement("div", { className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 space-y-2" },
        React.createElement("span", { className: "text-[10px] font-mono text-amber-400 uppercase" }, "02 • Savile-Accra Structure"),
        React.createElement("h3", { className: "text-base font-bold text-white" }, "Hand-Basted Canvas Tailoring"),
        React.createElement("p", { className: "text-xs text-zinc-100 leading-relaxed" }, "Our bespoke jackets, kaftans, and ceremonial Agbadas use breathable horsehair canvas and hand-finished buttonholes built for tropical and global climates.")
      ),
      React.createElement("div", { className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 space-y-2" },
        React.createElement("span", { className: "text-[10px] font-mono text-amber-400 uppercase" }, "03 • Academy & Mentorship"),
        React.createElement("h3", { className: "text-base font-bold text-white" }, "Transferring Couture Mastery"),
        React.createElement("p", { className: "text-xs text-zinc-100 leading-relaxed" }, "Students at our Osu campus train on industrial machines alongside working master tailors, graduating with runway-ready collections.")
      )
    )
  );
}

export function LookbookSection({ onShopCategory, onBookBespoke }: { onShopCategory: (filterCode: string) => void; onBookBespoke: () => void }) {
  const editorials = [
    {
      season: "RUNWAY EDITION 01 • ACCRA 2026/27",
      title: "The Golden Stool & Sovereign Silk Capsule",
      desc: "Architectural double-breasted Kente tuxedos, hand-loomed silk ceremonial Agbadas, and bullion-embroidered evening silhouettes.",
      filter: "LUXURY_SERIALIZED",
      cta: "Shop Serialized Runway Pieces",
      highlights: ["Numbered 1-of-10 Editions", "Bonwire 24-Strip Silk Kente", "Signed Digital COA Included"]
    },
    {
      season: "ATELIER BESPOKE • MADE-TO-ORDER",
      title: "Osu Contemporary Afro-Tailoring",
      desc: "Precision-cut modern kaftans, structured linen-silk safari suits, and asymmetric wrap dresses tailored to your 15-point anatomical profile.",
      filter: "BESPOKE_MTO",
      cta: "Commission Bespoke MTO",
      highlights: ["15-Point Custom Fit Vault", "50% MoMo / Card Deposit Option", "14-21 Day Master Tailor Turnaround"]
    },
    {
      season: "CAPSULE READY-TO-WEAR & FOOTWEAR",
      title: "Cantonments & Mayfair Resort Edit",
      desc: "Ready-to-ship Fugu-accented overshirts, tailored trousers, and Goodyear-welted Osu calfskin loafers & sandals.",
      filter: "ALL",
      cta: "Browse Ready-to-Wear & Footwear",
      highlights: ["Same-Day Accra VIP Dispatch", "DHL Express Worldwide", "Osu Vegetable-Tanned Calfskin"]
    }
  ];

  return React.createElement("div", { className: "space-y-10" },
    React.createElement("div", { className: "border-b border-amber-500/20 pb-6" },
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.35em] text-amber-400" }, "Seasonal Lookbook & Runway Archive"),
      React.createElement("h2", { className: "text-3xl font-bold text-white mt-1" }, "Accra Heritage & Global Runway Collections"),
      React.createElement("p", { className: "text-xs text-zinc-100 mt-1 max-w-2xl" }, "Explore our current couture capsules shown across Accra, London, and Paris, and jump directly to acquire or commission each silhouette.")
    ),
    React.createElement("div", { className: "grid md:grid-cols-3 gap-6" },
      editorials.map((ed, idx) =>
        React.createElement("article", { key: idx, className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 flex flex-col justify-between space-y-6" },
          React.createElement("div", { className: "space-y-3" },
            React.createElement("span", { className: "text-[10px] font-mono text-amber-400 uppercase tracking-widest block" }, ed.season),
            React.createElement("h3", { className: "text-lg font-bold text-white" }, ed.title),
            React.createElement("p", { className: "text-xs text-zinc-100 leading-relaxed" }, ed.desc),
            React.createElement("ul", { className: "pt-2 space-y-1.5 text-xs text-zinc-200" },
              ed.highlights.map((h, i) => React.createElement("li", { key: i, className: "flex items-center gap-2" },
                React.createElement("span", { className: "w-1.5 h-1.5 rounded-full bg-amber-400" }),
                React.createElement("span", null, h)
              ))
            )
          ),
          React.createElement("div", { className: "space-y-2 pt-4 border-t border-zinc-800/80" },
            React.createElement("button", { onClick: () => onShopCategory(ed.filter), className: "w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider" }, ed.cta),
            React.createElement("button", { onClick: onBookBespoke, className: "w-full bg-zinc-950 hover:bg-zinc-900 border border-zinc-800 text-zinc-200 py-2 rounded-xl text-xs" }, "Request Private Lookbook Consultation")
          )
        )
      )
    )
  );
}

export function BespokeProcessSection({ onGoFitVault, onGoCollections }: { onGoFitVault: () => void; onGoCollections: () => void }) {
  const steps = [
    { step: "STAGE 01", title: "Private Consultation & Textile Curation", desc: "Meet with our Creative Director in Osu, Accra or via private video appointment to select handwoven Kente, pure linen, or wool-silk blends." },
    { step: "STAGE 02", title: "15-Point Anatomical Fit Profiling", desc: "Record your exact 15-point measurements in our digital Fit Vault—saved permanently for future bespoke commissions anywhere in the world." },
    { step: "STAGE 03", title: "Pattern Drafting, Cutting & Basted Fitting", desc: "Your garment moves through our 8-stage Accra Atelier Kanban with live status tracking and an in-person or virtual toile fitting." },
    { step: "STAGE 04", title: "Hand-Finishing, QA Seal & COA Delivery", desc: "After passing our 4-point Quality Control inspection, your piece is delivered in a breathable EX-ACD garment bag with a serialized Certificate of Authenticity." }
  ];

  return React.createElement("div", { className: "space-y-10" },
    React.createElement("div", { className: "border-b border-amber-500/20 pb-6 flex flex-wrap justify-between items-end gap-4" },
      React.createElement("div", null,
        React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.35em] text-amber-400" }, "Bespoke Couture Service"),
        React.createElement("h2", { className: "text-3xl font-bold text-white mt-1" }, "How to Commission a Custom EX-ACD Piece"),
        React.createElement("p", { className: "text-xs text-zinc-100 mt-1 max-w-2xl" }, "Start with a 50% deposit via Mobile Money or international card, and settle the balance upon final atelier completion.")
      ),
      React.createElement("div", { className: "flex gap-3" },
        React.createElement("button", { onClick: onGoFitVault, className: "bg-amber-500 hover:bg-amber-400 text-black font-bold px-5 py-2.5 rounded-full text-xs uppercase tracking-wider" }, "Create 15-Pt Fit Profile"),
        React.createElement("button", { onClick: onGoCollections, className: "bg-zinc-900 border border-zinc-700 text-white font-semibold px-5 py-2.5 rounded-full text-xs uppercase tracking-wider" }, "Select Bespoke Style")
      )
    ),
    React.createElement("div", { className: "grid md:grid-cols-2 gap-6" },
      steps.map((s) =>
        React.createElement("div", { key: s.step, className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 space-y-2" },
          React.createElement("span", { className: "text-[10px] font-mono text-amber-400 font-bold" }, s.step),
          React.createElement("h3", { className: "text-base font-bold text-white" }, s.title),
          React.createElement("p", { className: "text-xs text-zinc-100 leading-relaxed" }, s.desc)
        )
      )
    )
  );
}

export function BoutiquesSection() {
  const locations = [
    {
      badge: "GLOBAL HEADQUARTERS • FLAGSHIP ATELIER & ACADEMY",
      city: "Accra, Ghana",
      name: "Osu Oxford Street / Cantonments Flagship Salon",
      address: "GK-085-90375, Kpone-Katamanso Municipal District, PMB 107 MD, Greater Accra Region, GH",
      hours: "Mon – Sat: 9:30 AM – 7:30 PM (Private Sunday fittings by appointment)",
      contact: "0551002645 / 0506355446 • exacd.fashionacademy@gmail.com",
      services: ["15-Point Bespoke Measuring", "Bridal & Ceremonial Couture", "EX-ACD Fashion Academy Campus", "Same-Day Accra VIP Delivery"]
    },
    {
      badge: "EUROPEAN SHOWROOM • BY APPOINTMENT",
      city: "London, United Kingdom",
      name: "Mayfair Private Client Suite",
      address: "28 Mount Street, Mayfair, London W1K 2TH",
      hours: "Tue – Sat: 11:00 AM – 6:30 PM (Trunk Shows & Private Fittings)",
      contact: "+44 20 7946 0192 • london@ex-acd.com",
      services: ["Runway Capsule Previews", "B2B Stockist Appointments", "Bespoke Measurement & Alterations"]
    },
    {
      badge: "PARISIAN SALON • SEASONAL SHOWROOM",
      city: "Paris, France",
      name: "Le Marais Couture Showroom",
      address: "19 Rue des Francs-Bourgeois, 75004 Paris",
      hours: "By Appointment & Paris Fashion Week",
      contact: "+33 1 42 78 90 11 • paris@ex-acd.com",
      services: ["International Press & Stylist Pulls", "Wholesale Buyer Matrix", "Serialized Runway Editions"]
    }
  ];

  return React.createElement("div", { className: "space-y-10" },
    React.createElement("div", { className: "border-b border-amber-500/20 pb-6" },
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.35em] text-amber-400" }, "Flagship Ateliers & Global Stockists"),
      React.createElement("h2", { className: "text-3xl font-bold text-white mt-1" }, "Visit Exotic-Africa in Accra, London & Paris"),
      React.createElement("p", { className: "text-xs text-zinc-100 mt-1 max-w-2xl" }, "Experience our handwoven Kente textiles in person, book a private fitting with our Master Tailors, or tour our Osu Academy studios.")
    ),
    React.createElement("div", { className: "grid md:grid-cols-3 gap-6" },
      locations.map((loc, idx) =>
        React.createElement("div", { key: idx, className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 flex flex-col justify-between space-y-5" },
          React.createElement("div", { className: "space-y-2.5" },
            React.createElement("span", { className: "text-[9px] font-mono text-amber-400 uppercase tracking-wider block" }, loc.badge),
            React.createElement("h3", { className: "text-lg font-bold text-white" }, loc.city),
            React.createElement("p", { className: "text-xs font-semibold text-white" }, loc.name),
            React.createElement("p", { className: "text-xs text-zinc-100" }, loc.address),
            React.createElement("p", { className: "text-[11px] text-zinc-200" }, loc.hours),
            React.createElement("p", { className: "text-[11px] font-mono text-emerald-400 font-bold pt-1" }, loc.contact)
          ),
          React.createElement("div", { className: "pt-4 border-t border-zinc-800/80 space-y-2" },
            React.createElement("ul", { className: "text-[11px] text-zinc-100 space-y-1" },
              loc.services.map((s, i) => React.createElement("li", { key: i }, `• ${s}`))
            ),
            React.createElement("button", {
              onClick: () => window.open("https://wa.me" + encodeURIComponent(`Hello EX-ACD Concierge, I would like to schedule an appointment at your ${loc.city} location.`), "_blank", "noopener,noreferrer"),
              className: "mt-3 w-full bg-emerald-500/15 border border-emerald-500/35 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-bold font-bold py-2.5 rounded-xl text-xs"
            }, "Book Appointment via WhatsApp")
          )
        )
      )
    )
  );
}

export function ClientCareSection() {
  const policies = [
    {
      title: "Accra & Global DHL Express Shipping",
      body: "Ready-to-Wear pieces ship within 24 hours via Accra VIP Chauffeur (same-day within Osu, East Legon, Cantonments & Airport Residential) and 3–5 business days worldwide via DHL Express Air."
    },
    {
      title: "Bespoke MTO & Split-Deposit Terms",
      body: "Made-to-Order garments require a 50% deposit via MTN/Telecel Mobile Money or Card to allocate Bonwire silk Kente bolts and initiate cutting. The remaining 50% balance is settled upon final QA approval prior to dispatch."
    },
    {
      title: "Complimentary Alterations & Returns",
      body: "Unworn Ready-to-Wear items may be exchanged within 14 days. Because Bespoke MTO pieces are drafted to your 15-point anatomical profile, they are final sale and include complimentary precision alterations at our Osu Atelier."
    },
    {
      title: "Handwoven Kente & Calfskin Care",
      body: "Dry clean handwoven silk and cotton Kente garments only—never machine wash or wring. Store structured jackets on wide cedar hangers inside your breathable EX-ACD garment bag."
    }
  ];

  return React.createElement("div", { className: "space-y-10" },
    React.createElement("div", { className: "border-b border-amber-500/20 pb-6" },
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.35em] text-amber-400" }, "Client Concierge & Policies"),
      React.createElement("h2", { className: "text-3xl font-bold text-white mt-1" }, "Shipping, Bespoke Terms & Garment Care"),
      React.createElement("p", { className: "text-xs text-zinc-100 mt-1 max-w-2xl" }, "Everything you need to know about acquiring, caring for, and verifying your Exotic-Africa pieces.")
    ),
    React.createElement("div", { className: "grid md:grid-cols-2 gap-6" },
      policies.map((p, i) =>
        React.createElement("div", { key: i, className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 space-y-2" },
          React.createElement("h3", { className: "text-base font-bold text-amber-300 font-bold" }, p.title),
          React.createElement("p", { className: "text-xs text-zinc-100 leading-relaxed" }, p.body)
        )
      )
    )
  );
}

export function ContactSection({ apiUrl, onNotify }: { apiUrl: string; onNotify: (msg: string) => void }) {
  const [fullName, setFullName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [subject, setSubject] = React.useState("Bespoke Couture Fitting (Osu Atelier)");
  const [message, setMessage] = React.useState("");
  const [sending, setSending] = React.useState(false);

  const submitInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      await fetch(`${apiUrl}/operations/concierge`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientName: fullName.trim(),
          contact: `${email.trim()} ${phone.trim() ? "• " + phone.trim() : ""}`,
          requestType: subject,
          notes: message.trim(),
          channel: "Website Contact Form",
        }),
      }).catch(() => null);
      onNotify(`Thank you, ${fullName.trim()}. Our Osu Flagship Concierge has received your message and will respond shortly.`);
      setFullName("");
      setEmail("");
      setPhone("");
      setMessage("");
    } finally {
      setSending(false);
    }
  };

  return React.createElement("section", { className: "space-y-8" },
    React.createElement("div", { className: "border-b border-amber-500/20 pb-6" },
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.35em] text-amber-400" }, "Direct Maison Concierge"),
      React.createElement("h2", { className: "text-3xl md:text-4xl font-bold text-white mt-2" }, "Contact Exotic Africa Clothing Design & Academy"),
      React.createElement("p", { className: "text-sm text-zinc-200 max-w-2xl mt-2 leading-relaxed" }, "Reach our Osu Flagship Atelier in Accra, schedule a private 15-point fitting in London or Paris, or speak with our Fashion Academy admissions desk.")
    ),
    React.createElement("div", { className: "grid lg:grid-cols-12 gap-6" },
      React.createElement("div", { className: "lg:col-span-5 space-y-4" },
        React.createElement("div", { className: "bg-[#14110E] border border-amber-500/25 rounded-2xl p-6 space-y-4" },
          React.createElement("h3", { className: "text-lg font-bold text-amber-300" }, "Headquarters & Sewing Academy Campus"),
          React.createElement("div", { className: "space-y-2.5 text-xs text-zinc-200" },
            React.createElement("p", null, React.createElement("strong", { className: "text-white block" }, "Atelier Address:"), "GK-085-90375, Kpone-Katamanso Municipal District, PMB 107 MD, Greater Accra Region, GH"),
            React.createElement("p", null, React.createElement("strong", { className: "text-white block" }, "Direct Concierge & WhatsApp:"), "+233 (0) 55 100 2645 / +233 (0) 50 635 5446"),
            React.createElement("p", null, React.createElement("strong", { className: "text-white block" }, "Electronic Mail:"), "exacd.fashionacademy@gmail.com"),
            React.createElement("p", null, React.createElement("strong", { className: "text-white block" }, "Salon & Academy Hours:"), "Monday – Saturday, 9:00 AM – 7:00 PM GMT")
          ),
          React.createElement("button", {
            type: "button",
            onClick: () => window.open(["https://wa.", "me/233551002645?text=", encodeURIComponent("Hello EX-ACD Concierge, I would like to make an inquiry.")].join(""), "_blank", "noopener,noreferrer"),
            className: "w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition"
          }, "Chat on WhatsApp (Instant)")
        ),
        React.createElement("div", { className: "bg-[#14110E] border border-amber-500/20 rounded-2xl p-6 space-y-2 text-xs text-zinc-200" },
          React.createElement("h4", { className: "font-bold text-amber-300 uppercase tracking-wider text-[11px]" }, "International Private Salons"),
          React.createElement("p", null, React.createElement("strong", { className: "text-white" }, "London Trunk Salon:"), "Mount Street, Mayfair, London W1K (By Appointment)"),
          React.createElement("p", null, React.createElement("strong", { className: "text-white" }, "Paris Showroom:"), "Rue des Francs-Bourgeois, Le Marais, Paris 75003")
        )
      ),
      React.createElement("form", { onSubmit: submitInquiry, className: "lg:col-span-7 bg-[#14110E] border border-amber-500/25 rounded-2xl p-6 md:p-8 space-y-4" },
        React.createElement("h3", { className: "text-xl font-bold text-white" }, "Send a Direct Message to the Atelier"),
        React.createElement("div", { className: "grid sm:grid-cols-2 gap-4" },
          React.createElement("div", null,
            React.createElement("label", { className: "block text-[11px] font-semibold uppercase tracking-wider text-amber-200/80 mb-1" }, "Your Full Name"),
            React.createElement("input", { type: "text", required: true, placeholder: "Kwame Mensah", value: fullName, onChange: (e) => setFullName((e.target as HTMLInputElement).value), className: "w-full bg-[#0D0B09] border border-zinc-700 focus:border-amber-400 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white" })
          ),
          React.createElement("div", null,
            React.createElement("label", { className: "block text-[11px] font-semibold uppercase tracking-wider text-amber-200/80 mb-1" }, "Email Address"),
            React.createElement("input", { type: "email", required: true, placeholder: "you@example.com", value: email, onChange: (e) => setEmail((e.target as HTMLInputElement).value), className: "w-full bg-[#0D0B09] border border-zinc-700 focus:border-amber-400 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white" })
          )
        ),
        React.createElement("div", { className: "grid sm:grid-cols-2 gap-4" },
          React.createElement("div", null,
            React.createElement("label", { className: "block text-[11px] font-semibold uppercase tracking-wider text-amber-200/80 mb-1" }, "Phone / WhatsApp Number"),
            React.createElement("input", { type: "tel", placeholder: "+233 ...", value: phone, onChange: (e) => setPhone((e.target as HTMLInputElement).value), className: "w-full bg-[#0D0B09] border border-zinc-700 focus:border-amber-400 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white" })
          ),
          React.createElement("div", null,
            React.createElement("label", { className: "block text-[11px] font-semibold uppercase tracking-wider text-amber-200/80 mb-1" }, "Department / Inquiry Topic"),
            React.createElement("select", { value: subject, onChange: (e) => setSubject((e.target as HTMLSelectElement).value), className: "w-full bg-[#0D0B09] border border-zinc-700 focus:border-amber-400 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white" },
              React.createElement("option", { value: "Wedding Gowns & Bridal Couture" }, "Wedding Gowns & Bridal Couture"),
              React.createElement("option", { value: "Male & Female Bespoke Outfits" }, "Male & Female Bespoke Outfits"),
              React.createElement("option", { value: "Sewing Academy Admissions" }, "Sewing Academy Admissions"),
              React.createElement("option", { value: "Ready-to-Wear (RTW), Jewellery & Fabrics" }, "Ready-to-Wear (RTW), Jewellery & Fabrics"),
              React.createElement("option", { value: "EX-ACD Fashion Academy Admissions" }, "EX-ACD Fashion Academy Admissions"),
              React.createElement("option", { value: "Ghana Artisan Shops & Vendor Onboarding" }, "Ghana Artisan Shops & Vendor Onboarding"),
              React.createElement("option", { value: "Investor Relations & Global Stockists" }, "Investor Relations & Global Stockists"),
              React.createElement("option", { value: "Order Delivery & Client Care" }, "Order Delivery & Client Care")
            )
          )
        ),
        React.createElement("div", null,
          React.createElement("label", { className: "block text-[11px] font-semibold uppercase tracking-wider text-amber-200/80 mb-1" }, "Message"),
          React.createElement("textarea", { rows: 4, required: true, placeholder: "Tell us about your bespoke garment, preferred fitting date, or inquiry...", value: message, onChange: (e) => setMessage((e.target as HTMLTextAreaElement).value), className: "w-full bg-[#0D0B09] border border-zinc-700 focus:border-amber-400 outline-none rounded-xl px-3.5 py-2.5 text-xs text-white" })
        ),
        React.createElement("button", { type: "submit", disabled: sending, className: "w-full bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-black font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition" }, sending ? "Sending Inquiry..." : "Send Message to EX-ACD Concierge")
      )
    )
  );
}



