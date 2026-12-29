"use client";
import React, { useEffect, useState } from "react";
export function HrPayrollPanel({ apiUrl, onNotify }: { apiUrl: string; onNotify: (msg: string) => void }) {
  const [team, setTeam] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  useEffect(() => {
    Promise.all([fetch(apiUrl + "/operations").then((r) => r.json()), fetch(apiUrl + "/orders").then((r) => r.json()).catch(() => [])])
      .then(([ops, ords]) => { if (Array.isArray(ops?.hr)) setTeam(ops.hr); if (Array.isArray(ords)) setJobs(ords.flatMap((o: any) => (o.items || []).map((i: any) => i.productionJob).filter(Boolean))); });
  }, [apiUrl]);
  const totalPayroll = team.reduce((s, m) => s + Number(m.salaryGHS || 0), 0);
  const totalPieceRate = jobs.reduce((s, j) => s + Number(j.laborPayoutGHS || 0), 0);
  const toggleStatus = async (id: string) => {
    const res = await fetch(apiUrl + "/operations/hr/" + id + "/toggle", { method: "PATCH" });
    const u = await res.json();
    if (u?.id) { setTeam((p) => p.map((m) => (m.id === id ? u : m))); onNotify(u.name + " marked " + u.status); }
  };
  const settlePieceRate = async (job: any) => {
    const payout = Number(job.laborPayoutGHS || 350);
    const res = await fetch(apiUrl + "/operations/jobs/" + job.id + "/labor", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ laborPayoutGHS: payout, isLaborPaid: true, materialWastageQty: Number(job.materialWastageQty || 0.25) }) });
    if (res.ok) { setJobs((p) => p.map((j) => (j.id === job.id ? { ...j, laborPayoutGHS: payout, isLaborPaid: true } : j))); onNotify("Approved piece-rate GHS " + payout + " for " + job.jobTicketCode); }
  };
  return React.createElement("section", { className: "max-w-6xl mx-auto space-y-6" },
    React.createElement("div", { className: "flex flex-wrap justify-between items-end gap-4" },
      React.createElement("div", null, React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400" }, "Human Resources & Payroll"), React.createElement("h2", { className: "text-xl font-bold text-white mt-0.5" }, "Accra Atelier Staff Roster & Piece-Rate Payroll"), React.createElement("p", { className: "text-xs text-zinc-400 mt-1" }, "Staff: " + team.length + " | Base Salaries: GHS " + totalPayroll.toLocaleString() + " | Piece-Rate: GHS " + totalPieceRate.toLocaleString())),
      React.createElement("button", { onClick: () => onNotify("Payroll batch GHS " + (totalPayroll + totalPieceRate).toLocaleString() + " queued!"), className: "bg-amber-500 text-black font-bold px-4 py-2 rounded-xl text-xs uppercase" }, "Run Monthly Payroll")
    ),
    React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-2xl divide-y divide-zinc-800/80" }, team.map((m) => React.createElement("div", { key: m.id, className: "p-4 flex justify-between items-center text-xs" }, React.createElement("div", null, React.createElement("span", { className: "font-mono text-amber-400 mr-2" }, m.id), React.createElement("span", { className: "font-bold text-white" }, m.name), React.createElement("span", { className: "text-zinc-400 ml-2" }, m.department + " (" + m.shift + ")")), React.createElement("div", { className: "flex items-center gap-3" }, React.createElement("span", { className: "font-mono text-zinc-300" }, "GHS " + Number(m.salaryGHS).toLocaleString()), React.createElement("button", { onClick: () => toggleStatus(m.id), className: "px-2.5 py-1 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300" }, m.status))))),
    jobs.length > 0 && React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-2xl p-5 space-y-3" }, React.createElement("h3", { className: "text-sm font-bold text-white border-b border-zinc-800 pb-2" }, "Atelier Bespoke Piece-Rate & Wastage Ledger"), jobs.map((j) => React.createElement("div", { key: j.id, className: "flex justify-between items-center bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs" }, React.createElement("span", { className: "font-mono text-amber-400" }, j.jobTicketCode + " (" + j.stage + " | Wastage: " + (j.materialWastageQty || 0) + " yds)"), React.createElement("div", { className: "flex items-center gap-3" }, React.createElement("span", { className: "font-mono text-emerald-400" }, "GHS " + Number(j.laborPayoutGHS || 350)), j.isLaborPaid ? React.createElement("span", { className: "text-emerald-400 font-bold" }, "PAID") : React.createElement("button", { onClick: () => settlePieceRate(j), className: "px-3 py-1 rounded bg-amber-500 text-black font-bold" }, "Approve Payout")))))
  );
}