"use client";
import React, { useEffect, useState } from "react";

export function RegistrarPanel({ apiUrl, accessToken, onNotify }: { apiUrl: string; accessToken?: string; onNotify: (msg: string) => void }) {
  const [courses, setCourses] = useState<Array<any>>([]);
  const [enrollments, setEnrollments] = useState<Array<any>>([]);
  const [scholarships, setScholarships] = useState<Record<string, boolean>>({});

  const loadAcademic = async () => {
    try {
      const res = await fetch(`${apiUrl}/academy`);
      const data = await res.json();
      setCourses(Array.isArray(data?.courses) ? data.courses : []);
      setEnrollments(Array.isArray(data?.enrollments) ? data.enrollments : []);
    } catch {}
  };

  useEffect(() => {
    loadAcademic();
  }, [apiUrl]);

  const settleBalance = async (id: string, name: string) => {
    const res = await fetch(`${apiUrl}/academy/enrollments/${id}/tuition`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${accessToken || ""}` },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      onNotify(`Tuition cleared & Student ID verified for ${name}`);
      loadAcademic();
    }
  };

  return React.createElement("section", { className: "max-w-6xl mx-auto space-y-6" },
    React.createElement("div", null,
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400" }, "Admissions & Student Registrar"),
      React.createElement("h2", { className: "text-xl font-bold text-white mt-0.5" }, "EX-ACD School of Couture & Craft — Student Registry"),
      React.createElement("p", { className: "text-xs text-zinc-400 mt-1" }, `Active Cohorts: ${courses.length} • Registered Students: ${enrollments.length}`)
    ),
    React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-2xl divide-y divide-zinc-800/80" },
      enrollments.map((enr) => {
        const isSch = !!scholarships[enr.id];
        return React.createElement("div", { key: enr.id, className: "p-4 flex flex-wrap justify-between items-center gap-3 text-xs" },
          React.createElement("div", null,
            React.createElement("span", { className: "font-mono text-amber-400 font-bold mr-2" }, enr.studentCode),
            React.createElement("span", { className: "font-bold text-white" }, enr.fullName),
            React.createElement("span", { className: "text-zinc-400 ml-2" }, `• ${enr.courseTitle}`),
            React.createElement("p", { className: "text-[11px] text-zinc-500 mt-0.5" }, `${enr.email} • ${enr.phone || "No phone"}`)
          ),
          React.createElement("div", { className: "flex flex-wrap items-center gap-2" },
            React.createElement("span", { className: `px-2.5 py-1 rounded text-[10px] font-bold ${enr.status === "PAID_IN_FULL" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}` }, `${enr.status} (${enr.currency} ${Number(enr.amountPaid).toLocaleString()}/${Number(enr.tuitionTotal).toLocaleString()})`),
            React.createElement("button", {
              onClick: () => {
                setScholarships({ ...scholarships, [enr.id]: !isSch });
                onNotify(!isSch ? `Endowment Scholarship tag applied to ${enr.fullName}` : `Removed scholarship tag from ${enr.fullName}`);
              },
              className: `px-2.5 py-1 rounded text-[10px] font-semibold border ${isSch ? "border-emerald-400 bg-emerald-500/15 text-emerald-300" : "border-zinc-700 text-zinc-400"}`
            }, isSch ? "Endowment Scholar" : "Grant Scholarship"),
            enr.status !== "PAID_IN_FULL" && React.createElement("button", {
              onClick: () => settleBalance(enr.id, enr.fullName),
              className: "px-3 py-1 rounded bg-amber-500 text-black font-bold text-[10px]"
            }, "Clear Tuition")
          )
        );
      })
    )
  );
}

export function VendorDeskPanel({ apiUrl, onNotify }: { apiUrl: string; onNotify: (msg: string) => void }) {
  const [vendors, setVendors] = useState<Array<any>>([]);
  const [investors, setInvestors] = useState<Array<any>>([]);

  useEffect(() => {
    fetch(`${apiUrl}/operations`)
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d?.vendors)) setVendors(d.vendors);
        if (Array.isArray(d?.investors)) setInvestors(d.investors);
      })
      .catch(() => {});
  }, [apiUrl]);

  const toggleVendor = async (id: string, name: string) => {
    const res = await fetch(`${apiUrl}/operations/vendors/${id}/toggle`, { method: "PATCH" });
    const updated = await res.json();
    if (updated?.id) {
      setVendors((prev) => prev.map((v) => (v.id === id ? updated : v)));
      onNotify(`${name}: ${updated.approved ? "Approved & Live on Website" : "Paused from Public Storefront"}`);
    }
  };

  return React.createElement("section", { className: "max-w-6xl mx-auto space-y-8" },
    React.createElement("div", null,
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400" }, "Ghana Collective Vendor Desk"),
      React.createElement("h2", { className: "text-xl font-bold text-white mt-0.5" }, "Small-Shop Partner Moderation & Investor Leads"),
      React.createElement("p", { className: "text-xs text-zinc-400 mt-1" }, "Approve or pause Ghanaian artisan workshops advertising on EX-ACD and review incoming investor inquiries.")
    ),
    React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-2xl divide-y divide-zinc-800/80" },
      vendors.map((v) =>
        React.createElement("div", { key: v.id, className: "p-4 flex flex-wrap justify-between items-center gap-3 text-xs" },
          React.createElement("div", null,
            React.createElement("span", { className: "font-bold text-white" }, v.shopName),
            React.createElement("span", { className: "text-amber-400 ml-2 font-mono" }, `• ${v.productTitle} (GHS ${Number(v.priceGHS).toLocaleString()})`),
            React.createElement("p", { className: "text-[11px] text-zinc-500 mt-0.5" }, `${v.ownerName} • ${v.location} • ${v.phone}`)
          ),
          React.createElement("button", {
            onClick: () => toggleVendor(v.id, v.shopName),
            className: `px-3 py-1.5 rounded-lg text-[11px] font-bold ${v.approved ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40" : "bg-red-500/20 text-red-300 border border-red-500/40"}`
          }, v.approved ? "Live on Collective" : "Paused / Pending")
        )
      )
    ),
    investors.length > 0 && React.createElement("div", { className: "bg-[#0C0C0F] border border-amber-500/30 rounded-2xl p-5 space-y-3" },
      React.createElement("h3", { className: "text-sm font-bold text-amber-300" }, `Incoming Partner & Investor Inquiries (${investors.length})`),
      investors.map((inv) =>
        React.createElement("div", { key: inv.id, className: "border-t border-zinc-800/80 pt-3 text-xs flex flex-wrap justify-between gap-2" },
          React.createElement("div", null,
            React.createElement("p", { className: "font-bold text-white" }, `${inv.fullName} — ${inv.organization}`),
            React.createElement("p", { className: "text-zinc-400" }, `${inv.tier} • ${inv.amountRange} • ${inv.email}`)
          ),
          React.createElement("span", { className: "font-mono text-amber-400" }, inv.id)
        )
      )
    )
  );
}
