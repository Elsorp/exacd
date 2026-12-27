"use client";
import React, { useState } from "react";

export function PublicInvestors({ apiUrl, onNotify }: { apiUrl: string; onNotify: (msg: string) => void }) {
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [tier, setTier] = useState("Equity & Atelier Expansion");
  const [amountRange, setAmountRange] = useState("$25,000 - $100,000");
  const [notes, setNotes] = useState("");
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState<any | null>(null);

  const pillars = [
    {
      tag: "PILLAR 01 • ATELIER & LOOM SCALE",
      title: "Accra Couture Production & Bonwire Loom Financing",
      desc: "Expand industrial tailoring lines in Osu, Accra and pre-finance 100+ master hand-weavers in Bonwire and Tamale for global export."
    },
    {
      tag: "PILLAR 02 • INTERNATIONAL FLAGSHIPS",
      title: "London & Paris Showroom Distribution",
      desc: "Scale seasonal trunk shows and B2B stockist fulfillment across Mayfair, Le Marais, and New York luxury boutiques."
    },
    {
      tag: "PILLAR 03 • EX-ACD ACADEMY ENDOWMENT",
      title: "Vocational Fashion & Craft Scholarships",
      desc: "Sponsor full-tuition studio benches for young Ghanaian tailors, pattern drafters, and textile artisans with guaranteed atelier apprenticeships."
    }
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/operations/investors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: fullName.trim(), organization: organization.trim(), email: email.trim(), phone: phone.trim(), tier, amountRange, notes: notes.trim() }),
      });
      const data = await res.json();
      setSubmitted(data);
      setFullName(""); setOrganization(""); setEmail(""); setPhone(""); setNotes("");
      onNotify("Investor & Partnership dossier request registered with EX-ACD Executive Office!");
    } catch {
      onNotify("Could not reach EX-ACD Executive server.");
    } finally {
      setBusy(false);
    }
  };

  return React.createElement("div", { className: "space-y-12" },
    React.createElement("div", { className: "border-b border-amber-500/20 pb-8 grid lg:grid-cols-5 gap-8 items-center" },
      React.createElement("div", { className: "lg:col-span-3 space-y-4" },
        React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.35em] text-amber-400" }, "Investor Relations & Strategic Partnerships"),
        React.createElement("h2", { className: "text-3xl md:text-4xl font-bold text-white leading-tight" }, "Invest in the Future of West African Luxury Craft"),
        React.createElement("p", { className: "text-sm text-zinc-200 leading-relaxed" }, "Exotic Africa Clothing Design & Academy (EX-ACD) combines high-margin bespoke couture, serialized runway editions, and an accredited Accra fashion academy into one vertically integrated luxury house."),
        React.createElement("p", { className: "text-xs text-zinc-100 leading-relaxed" }, "We welcome equity partners, creative economy funds, luxury retail stockists, and corporate sponsors to request our 2027 Investor Deck and Accra Atelier tour.")
      ),
      React.createElement("div", { className: "lg:col-span-2 relative z-10 bg-[#191511] backdrop-blur-md border border-amber-500/35 shadow-md rounded-2xl p-6 space-y-4" },
        React.createElement("span", { className: "text-[10px] font-mono uppercase tracking-widest text-amber-400" }, "2027 Growth Allocation"),
        React.createElement("div", { className: "grid grid-cols-2 gap-4 text-xs" },
          React.createElement("div", null, React.createElement("p", { className: "text-xl font-bold text-white" }, "45%"), React.createElement("p", { className: "text-zinc-100" }, "Accra Atelier & Loom Capacity")),
          React.createElement("div", null, React.createElement("p", { className: "text-xl font-bold text-amber-400" }, "30%"), React.createElement("p", { className: "text-zinc-100" }, "Global Showrooms & Export")),
          React.createElement("div", null, React.createElement("p", { className: "text-xl font-bold text-emerald-400 font-bold" }, "15%"), React.createElement("p", { className: "text-zinc-100" }, "EX-ACD Academy Campus")),
          React.createElement("div", null, React.createElement("p", { className: "text-xl font-bold text-white" }, "10%"), React.createElement("p", { className: "text-zinc-100" }, "Ghana Artisan Collective"))
        )
      )
    ),
    React.createElement("div", { className: "grid md:grid-cols-3 gap-6" },
      pillars.map((p, i) =>
        React.createElement("div", { key: i, className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 space-y-2.5" },
          React.createElement("span", { className: "text-[10px] font-mono text-amber-400" }, p.tag),
          React.createElement("h3", { className: "text-base font-bold text-white" }, p.title),
          React.createElement("p", { className: "text-xs text-zinc-100 leading-relaxed" }, p.desc)
        )
      )
    ),
    React.createElement("form", { onSubmit: handleSubmit, className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 md:p-8 max-w-3xl space-y-4" },
      React.createElement("div", null,
        React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-widest text-amber-400" }, "Executive Briefing & Pitch Deck"),
        React.createElement("h3", { className: "text-lg font-bold text-white mt-0.5" }, "Register Partner or Investor Inquiry")
      ),
      React.createElement("div", { className: "grid sm:grid-cols-2 gap-4" },
        React.createElement("input", { type: "text", required: true, placeholder: "Full Name", value: fullName, onChange: (e) => setFullName((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("input", { type: "text", placeholder: "Fund, Company, or Institution", value: organization, onChange: (e) => setOrganization((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("input", { type: "email", required: true, placeholder: "Official Email Address", value: email, onChange: (e) => setEmail((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("input", { type: "tel", placeholder: "Direct Phone / WhatsApp", value: phone, onChange: (e) => setPhone((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("select", { value: tier, onChange: (e) => setTier((e.target as HTMLSelectElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" },
          React.createElement("option", { value: "Equity & Atelier Expansion" }, "Equity & Atelier Expansion"),
          React.createElement("option", { value: "Global Retail & Stockist Partner" }, "Global Retail & Stockist Partner"),
          React.createElement("option", { value: "Academy Scholarship Sponsor" }, "Academy Scholarship Sponsor"),
          React.createElement("option", { value: "Textile & Loom Supply Partner" }, "Textile & Loom Supply Partner")
        ),
        React.createElement("select", { value: amountRange, onChange: (e) => setAmountRange((e.target as HTMLSelectElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" },
          React.createElement("option", { value: "$10,000 - $25,000" }, "$10,000 - $25,000"),
          React.createElement("option", { value: "$25,000 - $100,000" }, "$25,000 - $100,000"),
          React.createElement("option", { value: "$100,000 - $500,000" }, "$100,000 - $500,000"),
          React.createElement("option", { value: "$500,000+" }, "$500,000+ Institutional")
        )
      ),
      React.createElement("textarea", { rows: 3, placeholder: "Tell us about your investment thesis, partnership goals, or preferred meeting dates in Accra/London...", value: notes, onChange: (e) => setNotes((e.target as HTMLTextAreaElement).value), className: "w-full bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
      React.createElement("button", { type: "submit", disabled: busy, className: "w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3.5 rounded-xl text-xs uppercase tracking-wider" }, busy ? "Submitting..." : "Request 2027 Investor Deck & Private Briefing"),
      submitted && React.createElement("div", { className: "p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/35 border border-emerald-500/30 text-xs text-emerald-300 font-bold" }, `Thank you, ${submitted.fullName}. Reference ID ${submitted.id} logged with EX-ACD Executive Office.`)
    )
  );
}







