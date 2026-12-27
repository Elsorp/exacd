"use client";
import React, { useEffect, useState } from "react";

export function HrPayrollPanel({ apiUrl, onNotify }: { apiUrl: string; onNotify: (msg: string) => void }) {
  const [team, setTeam] = useState<Array<any>>([]);

  useEffect(() => {
    fetch(`${apiUrl}/operations`)
      .then((r) => r.json())
      .then((d) => { if (Array.isArray(d?.hr)) setTeam(d.hr); })
      .catch(() => {});
  }, [apiUrl]);

  const totalPayroll = team.reduce((s, m) => s + Number(m.salaryGHS || 0), 0);

  const toggleStatus = async (id: string) => {
    const res = await fetch(`${apiUrl}/operations/hr/${id}/toggle`, { method: "PATCH" });
    const updated = await res.json();
    if (updated?.id) {
      setTeam((prev) => prev.map((m) => (m.id === id ? updated : m)));
      onNotify(`${updated.name} marked as ${updated.status.replace("_", " ")}`);
    }
  };

  return React.createElement("section", { className: "max-w-6xl mx-auto space-y-6" },
    React.createElement("div", { className: "flex flex-wrap justify-between items-end gap-4" },
      React.createElement("div", null,
        React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.25em] text-amber-400" }, "Human Resources & Payroll"),
        React.createElement("h2", { className: "text-xl font-bold text-white mt-0.5" }, "Accra Atelier Staff Roster, Shifts & Monthly Payroll"),
        React.createElement("p", { className: "text-xs text-zinc-400 mt-1" }, `Active Headcount: ${team.length} Staff • Monthly Gross Payroll: GHS ${totalPayroll.toLocaleString()}`)
      ),
      React.createElement("button", {
        onClick: () => onNotify(`Monthly payroll batch (GHS ${totalPayroll.toLocaleString()}) queued for Finance approval!`),
        className: "bg-amber-500 hover:bg-amber-400 text-black font-bold px-4 py-2 rounded-xl text-xs uppercase tracking-wider"
      }, "Run Monthly Payroll Batch")
    ),
    React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-2xl divide-y divide-zinc-800/80" },
      team.map((m) =>
        React.createElement("div", { key: m.id, className: "p-4 flex flex-wrap justify-between items-center gap-3 text-xs" },
          React.createElement("div", null,
            React.createElement("span", { className: "font-mono text-amber-400 mr-2" }, m.id),
            React.createElement("span", { className: "font-bold text-white" }, m.name),
            React.createElement("span", { className: "text-zinc-400 ml-2" }, `• ${m.department} (${m.shift})`)
          ),
          React.createElement("div", { className: "flex items-center gap-3" },
            React.createElement("span", { className: "font-mono text-zinc-300" }, `GHS ${Number(m.salaryGHS).toLocaleString()}/mo`),
            React.createElement("button", {
              onClick: () => toggleStatus(m.id),
              className: `px-2.5 py-1 rounded text-[10px] font-bold ${m.status === "ON_DUTY" ? "bg-emerald-500/20 text-emerald-300" : "bg-amber-500/20 text-amber-300"}`
            }, m.status.replace("_", " "))
          )
        )
      )
    )
  );
}
