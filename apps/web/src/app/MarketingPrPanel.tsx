"use client";
import React, { useEffect, useState } from "react";

export function MarketingPrPanel({ apiUrl, onNotify }: { apiUrl: string; onNotify: (msg: string) => void }) {
  const [campaigns, setCampaigns] = useState<Array<any>>([]);
  const [title, setTitle] = useState("");
  const [city, setCity] = useState("Accra");
  const [date, setDate] = useState("2027-03-15");

  useEffect(() => {
    fetch(`${apiUrl}/operations`)
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d?.marketing)) setCampaigns(d.marketing); })
      .catch(() => {});
  }, [apiUrl]);

  const addCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const res = await fetch(`${apiUrl}/operations/marketing`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: title.trim(), city, date }),
    });
    const created = await res.json();
    setCampaigns([created, ...campaigns]);
    setTitle("");
    onNotify(`Campaign "${created.title}" saved & launched!`);
  };

  const logRsvp = async (id: string, cmpTitle: string) => {
    const res = await fetch(`${apiUrl}/operations/marketing/${id}/rsvp`, { method: "POST" });
    const updated = await res.json();
    if (updated?.id) {
      setCampaigns((prev) => prev.map((x) => (x.id === id ? updated : x)));
      onNotify(`Saved VIP guest RSVP to ${cmpTitle}`);
    }
  };

  return React.createElement("section", { className: "max-w-6xl mx-auto space-y-6" },
    React.createElement("div", null,
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400" }, "Marketing, PR & Runway Events"),
      React.createElement("h2", { className: "text-xl font-bold text-white mt-0.5" }, "Accra • London • Paris Runway Calendar & VIP Press"),
      React.createElement("p", { className: "text-xs text-zinc-400 mt-1" }, "Manage trunk shows, fashion week capsules, VIP guest lists, and press lookbooks.")
    ),
    React.createElement("form", { onSubmit: addCampaign, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-4 flex flex-wrap gap-3 items-center" },
      React.createElement("input", { type: "text", required: true, placeholder: "New campaign or runway showcase title...", value: title, onChange: (e) => setTitle((e.target as HTMLInputElement).value), className: "flex-1 min-w-[240px] bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }),
      React.createElement("input", { type: "text", value: city, onChange: (e) => setCity((e.target as HTMLInputElement).value), className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white w-40" }),
      React.createElement("input", { type: "date", value: date, onChange: (e) => setDate((e.target as HTMLInputElement).value), className: "bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white" }),
      React.createElement("button", { type: "submit", className: "bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-2 rounded-lg text-xs uppercase tracking-wider" }, "Launch Event")
    ),
    React.createElement("div", { className: "grid md:grid-cols-3 gap-4" },
      campaigns.map((c) =>
        React.createElement("div", { key: c.id, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-5 flex flex-col justify-between space-y-4" },
          React.createElement("div", null,
            React.createElement("div", { className: "flex justify-between items-center mb-2" },
              React.createElement("span", { className: "text-[10px] font-mono text-amber-400" }, c.city),
              React.createElement("span", { className: "text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300" }, c.status)
            ),
            React.createElement("h3", { className: "text-sm font-bold text-white" }, c.title),
            React.createElement("p", { className: "text-xs text-zinc-400 mt-1" }, `Date: ${c.date} • Confirmed VIPs: ${c.rsvps}`)
          ),
          React.createElement("button", {
            onClick: () => logRsvp(c.id, c.title),
            className: "w-full py-2 rounded-lg bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 text-xs text-amber-300 font-semibold"
          }, "+ Log VIP Guest RSVP")
        )
      )
    )
  );
}
