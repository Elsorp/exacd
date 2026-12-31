"use client";
import React, { useEffect, useState } from "react";
import { DEPT_WORKSPACES, type SaasView } from "./SaasShell";

const API = process.env.NEXT_PUBLIC_API_URL || (typeof window !== "undefined" ? `http://${window.location.hostname}:4200` : "http://localhost:4200");

export function DepartmentWorkspaceManager({ view, departmentName }: { view: SaasView; departmentName: string }) {
  const [staff, setStaff] = useState<any[]>([]);
  const [resources, setResources] = useState<any[]>([]);
  const [openManager, setOpenManager] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState("");
  const [targetDept, setTargetDept] = useState(departmentName);
  const [targetShift, setTargetShift] = useState("08:30 - 17:30 GMT");
  const [newEqName, setNewEqName] = useState("");
  const [newEqType, setNewEqType] = useState("SEWING_MACHINE");
  const [newEqRoom, setNewEqRoom] = useState("");
  const [busy, setBusy] = useState(false);

  const ws = DEPT_WORKSPACES[view];

  const loadOps = async () => {
    try {
      const r = await fetch(`${API}/operations`);
      const d = await r.json();
      if (Array.isArray(d.hr)) setStaff(d.hr);
      if (Array.isArray(d.studioResources)) setResources(d.studioResources);
    } catch {}
  };

  useEffect(() => {
    setTargetDept(departmentName);
    if (ws) setNewEqRoom(ws.office);
    loadOps();
  }, [view, departmentName]);

  if (!ws) return null;

  const deptStaff = staff.filter((s) => s.department?.toLowerCase() === departmentName.toLowerCase());

  const handleAssignDesk = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = selectedStaff || staff[0]?.id;
    if (!id) return;
    setBusy(true);
    try {
      await fetch(`${API}/operations/hr/${id}/assign`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ department: targetDept, shift: targetShift }),
      });
      await loadOps();
    } finally {
      setBusy(false);
    }
  };

  const handleAddEquipment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEqName.trim()) return;
    setBusy(true);
    try {
      await fetch(`${API}/operations/resources`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newEqName.trim(), resourceType: newEqType, locationRoom: newEqRoom || ws.office }),
      });
      setNewEqName("");
      await loadOps();
    } finally {
      setBusy(false);
    }
  };

  const toggleEqStatus = async (id: string) => {
    const r = await fetch(`${API}/operations/resources/${id}/toggle`, { method: "PATCH" });
    const updated = await r.json();
    if (updated?.id) setResources((prev) => prev.map((x) => (x.id === id ? updated : x)));
  };

  return React.createElement("div", { className: "max-w-6xl mx-auto bg-[#0C0C0F] border border-amber-500/25 rounded-2xl p-4 space-y-4 text-xs" },
    React.createElement("div", { className: "grid md:grid-cols-3 gap-4" },
      React.createElement("div", null,
        React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-widest text-amber-400 block" }, "Assigned Office & Wing"),
        React.createElement("p", { className: "text-white font-semibold mt-1" }, ws.office),
        React.createElement("button", { type: "button", onClick: () => setOpenManager(!openManager), className: "mt-2 px-3 py-1 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-300 font-bold text-[11px] hover:bg-amber-500/25 transition" }, openManager ? "Close Desk & Equipment Manager" : "Manage Desks & Equipment")
      ),
      React.createElement("div", null,
        React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-widest text-emerald-400 block" }, `Active Department Desks (${deptStaff.length || ws.desks.length})`),
        React.createElement("div", { className: "mt-1 space-y-0.5 text-zinc-300" },
          deptStaff.length > 0
            ? deptStaff.map((s) => React.createElement("p", { key: s.id }, `• ${s.name} (${s.id}) — ${s.shift}`))
            : ws.desks.map((d, i) => React.createElement("p", { key: i }, "• " + d))
        )
      ),
      React.createElement("div", null,
        React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-widest text-sky-400 block" }, "Department Equipment & Tools"),
        React.createElement("div", { className: "mt-1 flex flex-wrap gap-1.5" },
          ws.tools.map((t, i) => React.createElement("span", { key: i, className: "px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-200 text-[11px]" }, t)),
          resources.map((r) => React.createElement("button", {
            key: r.id,
            type: "button",
            onClick: () => toggleEqStatus(r.id),
            title: "Tap to cycle AVAILABLE / IN_USE / MAINTENANCE",
            className: `px-2 py-0.5 rounded border text-[11px] font-mono ${r.status === "AVAILABLE" ? "bg-emerald-500/15 border-emerald-500/40 text-emerald-300" : r.status === "IN_USE" ? "bg-amber-500/15 border-amber-500/40 text-amber-300" : "bg-red-500/15 border-red-500/40 text-red-300"}`
          }, `${r.code}: ${r.status}`))
        )
      )
    ),
    openManager && React.createElement("div", { className: "pt-4 border-t border-zinc-800 grid md:grid-cols-2 gap-4" },
      React.createElement("form", { onSubmit: handleAssignDesk, className: "bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-2.5" },
        React.createElement("p", { className: "text-[11px] font-bold uppercase tracking-wider text-emerald-400" }, "1. Assign Staff Member to Office Desk"),
        React.createElement("select", { value: selectedStaff || staff[0]?.id || "", onChange: (e) => setSelectedStaff(e.target.value), className: "w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-xs text-white" },
          staff.map((s) => React.createElement("option", { key: s.id, value: s.id }, `${s.id} — ${s.name} (${s.department})`))
        ),
        React.createElement("div", { className: "grid grid-cols-2 gap-2" },
          React.createElement("input", { type: "text", value: targetDept, onChange: (e) => setTargetDept(e.target.value), placeholder: "Target Department", className: "bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-xs text-white" }),
          React.createElement("input", { type: "text", value: targetShift, onChange: (e) => setTargetShift(e.target.value), placeholder: "Shift Hours", className: "bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-xs text-white" })
        ),
        React.createElement("button", { type: "submit", disabled: busy, className: "w-full py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs uppercase" }, busy ? "Saving..." : "Assign Staff & Desk")
      ),
      React.createElement("form", { onSubmit: handleAddEquipment, className: "bg-zinc-950 border border-zinc-800 rounded-xl p-3.5 space-y-2.5" },
        React.createElement("p", { className: "text-[11px] font-bold uppercase tracking-wider text-sky-400" }, "2. Register Equipment / Workstation Tool"),
        React.createElement("input", { type: "text", value: newEqName, onChange: (e) => setNewEqName(e.target.value), placeholder: "e.g., Juki Overlock #4 or Pattern Table #3", className: "w-full bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-xs text-white" }),
        React.createElement("div", { className: "grid grid-cols-2 gap-2" },
          React.createElement("select", { value: newEqType, onChange: (e) => setNewEqType(e.target.value), className: "bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-xs text-white" },
            React.createElement("option", { value: "SEWING_MACHINE" }, "Sewing / Overlock Machine"),
            React.createElement("option", { value: "DRAFTING_TABLE" }, "Pattern Drafting Desk"),
            React.createElement("option", { value: "WEAVING_LOOM" }, "Bonwire Kente Loom"),
            React.createElement("option", { value: "PHOTO_STUDIO" }, "AI Studio / Camera Rig"),
            React.createElement("option", { value: "POS_TERMINAL" }, "Showroom MoMo / POS Desk")
          ),
          React.createElement("input", { type: "text", value: newEqRoom, onChange: (e) => setNewEqRoom(e.target.value), placeholder: "Office / Wing Location", className: "bg-zinc-900 border border-zinc-700 rounded-lg p-2 text-xs text-white" })
        ),
        React.createElement("button", { type: "submit", disabled: busy, className: "w-full py-2 rounded-lg bg-sky-500 hover:bg-sky-400 text-black font-bold text-xs uppercase" }, busy ? "Registering..." : "Add Equipment to Office")
      )
    )
  );
}
