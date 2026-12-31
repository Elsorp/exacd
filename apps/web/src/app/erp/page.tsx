"use client";
import { AcademyPanel } from "../AcademyPanel";
import React, { useEffect, useState } from "react";
import { CertificateVault } from "../CertificateVault";
import { ConciergePanel } from "../ConciergePanel";
import { ErpLoginScreen } from "../ErpLoginScreen";
import { ErpTab } from "../ErpTab";
import { ExecutivePanel } from "../ExecutivePanel";
import { HrPayrollPanel } from "../HrPayrollPanel";
import { KanbanBoard } from "../KanbanBoard";
import { LogisticsPanel } from "../LogisticsPanel";
import { MarketingPrPanel } from "../MarketingPrPanel";
import { MeasurementVault } from "../MeasurementVault";
import { QualityControlPanel } from "../QualityControlPanel";
import { RegistrarPanel, VendorDeskPanel } from "../RegistrarAndVendorPanels";
import { TextileLabPanel } from "../TextileLabPanel";
import { ALL_DEPARTMENTS, SaasShell, type SaasView } from "../SaasShell";
import { ShowroomPos } from "../ShowroomPos";
import type { StaffSession } from "../StaffGateModal";
import { StudioAdmin } from "../StudioAdmin";
import { VisualStudioPanel } from "../VisualStudioPanel";
import { WholesalePortal } from "../WholesalePortal";
import type { Currency, OrderRecord, Product, RawMaterial } from "../types";

const API = (process.env.NEXT_PUBLIC_API_URL || (typeof window !== "undefined" ? `http://${window.location.hostname}:4200` : "http://localhost:4200"));
const DEFAULT_TAB: Record<string, SaasView> = {
  SUPER_ADMIN: "EXECUTIVE",
  MASTER_TAILOR: "KANBAN",
  INVENTORY_MANAGER: "MATERIALS",
  SHOWROOM_STYLIST: "POS",
  WHOLESALE_DIRECTOR: "WHOLESALE",
  FINANCE_OFFICER: "ORDERS",
  ACADEMY_DEAN: "ACADEMY",
  QUALITY_INSPECTOR: "QUALITY",
  LOGISTICS_LEAD: "LOGISTICS",
  CONCIERGE_LEAD: "CONCIERGE",
  HR_MANAGER: "HR",
  MARKETING_DIRECTOR: "MARKETING",
  REGISTRAR: "REGISTRAR",
  TEXTILE_LAB: "TEXTILE_LAB",
  VENDOR_DESK: "VENDOR_DESK",
};

export default function ErpPortalPage() {
  const [staff, setStaff] = useState<StaffSession | null>(null);
  const [view, setView] = useState<SaasView>("EXECUTIVE");
  const [currency, setCurrency] = useState<Currency>("GHS");
  const [products, setProducts] = useState<Array<Product>>([]);
  const [materials, setMaterials] = useState<Array<RawMaterial>>([]);
  const [orders, setOrders] = useState<Array<OrderRecord>>([]);
  const [profiles, setProfiles] = useState<Array<any>>([]);
  const [clients, setClients] = useState<Array<any>>([]);
  const [certificates, setCertificates] = useState<Array<any>>([]);
  const [toast, setToast] = useState<string | null>(null);

  const load = async () => {
    const [p, m, o, mp, cl, coa] = await Promise.all([
      fetch(`${API}/catalog/products`).then((r) => r.json()),
      fetch(`${API}/catalog/materials`).then((r) => r.json()),
      fetch(`${API}/orders`).then((r) => r.json()),
      fetch(`${API}/measurements`).then((r) => r.json()),
      fetch(`${API}/pos/clients`).then((r) => r.json()),
      fetch(`${API}/catalog/certificates`).then((r) => r.json()),
    ]);
    setProducts(Array.isArray(p) ? p : []);
    setMaterials(Array.isArray(m) ? m : []);
    setOrders(Array.isArray(o) ? o : []);
    setProfiles(Array.isArray(mp) ? mp : []);
    setClients(Array.isArray(cl) ? cl : []);
    setCertificates(Array.isArray(coa) ? coa : []);
  };

  useEffect(() => {
    const saved = sessionStorage.getItem("exacd_erp_session");
    if (saved) {
      try {
        const s: StaffSession = JSON.parse(saved);
        setStaff(s);
        setView(DEFAULT_TAB[s.role] || "EXECUTIVE");
      } catch {}
    }
    load();
  }, []);

  if (!staff) {
    return React.createElement(ErpLoginScreen, {
      onLogin: (s) => {
        setStaff(s);
        setView(DEFAULT_TAB[s.role] || "EXECUTIVE");
        setToast(`Signed in as ${s.name} (${s.department})`);
      },
    });
  }

  const advanceJob = async (jobId: string, nextStage: string) => {
    await fetch(`${API}/orders/jobs/${jobId}/stage`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${staff.accessToken || ""}` },
      body: JSON.stringify({ stage: nextStage }),
    });
    setToast(`Atelier job advanced to ${nextStage}`);
    await load();
  };

  const stats = {
    revenueGHS: orders.reduce((sum, o) => sum + Number(o.amountPaid ?? o.totalAmount ?? 0), 0),
    activeJobs: orders.flatMap((o) => o.items).filter((i) => i.productionJob).length,
    lowMaterials: materials.filter((m) => Number(m.quantityOnHand) < 15).length,
    totalOrders: orders.length,
  };

  const currentDept = ALL_DEPARTMENTS.find((d) => d.id === view);
  const isAuthorized = !currentDept || currentDept.roles.includes(staff.role);
  const firstClientId = clients.length > 0 ? clients[0].id : undefined;

  return React.createElement(SaasShell, { view, setView, currency, setCurrency, stats, staff, onLockStaff: () => { sessionStorage.removeItem("exacd_erp_session"); setStaff(null); } },
    toast && React.createElement("div", { className: "mb-6 p-3 rounded-lg bg-amber-500/15 border border-amber-500/40 text-amber-200 text-xs flex justify-between" }, React.createElement("span", null, toast), React.createElement("button", { onClick: () => setToast(null) }, "x")),
    !isAuthorized && React.createElement("div", { className: "bg-[#0C0C0F] border border-red-500/30 rounded-2xl p-8 max-w-lg mx-auto mt-10 text-center space-y-3" },
      React.createElement("span", { className: "text-[10px] font-mono uppercase tracking-widest px-2.5 py-1 rounded bg-red-500/15 text-red-400" }, "Department Access Restricted"),
      React.createElement("h2", { className: "text-lg font-bold text-white" }, currentDept?.department),
      React.createElement("p", { className: "text-xs text-zinc-400" }, `Your account (${staff.email || staff.staffId} - ${staff.role}) does not have clearance for this department.`),
      React.createElement("button", { onClick: () => setView(DEFAULT_TAB[staff.role] || "EXECUTIVE"), className: "mt-2 px-4 py-2 rounded-xl bg-amber-500 text-black text-xs font-bold" }, "Return to My Department")
    ),
    isAuthorized && view === "EXECUTIVE" && React.createElement(ExecutivePanel, { orders, products, materials }),
    isAuthorized && view === "POS" && React.createElement(ShowroomPos, { clients, products, currency, apiUrl: API, onSuccess: (msg) => { setToast(msg); load(); } }),
    isAuthorized && view === "WHOLESALE" && React.createElement(WholesalePortal, { products, customerId: firstClientId, apiUrl: API, onOrderPlaced: (msg) => { setToast(msg); load(); } }),
    isAuthorized && view === "MEASUREMENTS" && React.createElement(MeasurementVault, { profiles, customerId: firstClientId, apiUrl: API, onSaved: () => { setToast("15-Point Measurement Profile saved!"); load(); } }),
    isAuthorized && view === "COA" && React.createElement(CertificateVault, { certificates }),
    isAuthorized && view === "KANBAN" && React.createElement(KanbanBoard, { orders, onAdvance: advanceJob }),
    isAuthorized && (view === "MATERIALS" || view === "ORDERS") && React.createElement(ErpTab, { materials, orders, clients, apiUrl: API, accessToken: staff.accessToken, onBalanceCollected: (msg) => { setToast(msg); load(); } }),
    isAuthorized && view === "STUDIO" && React.createElement(StudioAdmin, { apiUrl: API, materials, accessToken: staff.accessToken, onCreated: (msg) => { setToast(msg); load(); } }),
    isAuthorized && view === "ACADEMY" && React.createElement(AcademyPanel, { apiUrl: API, accessToken: staff.accessToken, onNotify: (msg) => { setToast(msg); load(); } }),
    isAuthorized && view === "QUALITY" && React.createElement(QualityControlPanel, { orders, apiUrl: API, onNotify: (msg) => setToast(msg) }),
    isAuthorized && view === "LOGISTICS" && React.createElement(LogisticsPanel, { orders, clients, apiUrl: API, onNotify: (msg) => setToast(msg) }),
    isAuthorized && view === "CONCIERGE" && React.createElement(ConciergePanel, { apiUrl: API, clients, onNotify: (msg) => setToast(msg) }),
    isAuthorized && view === "HR" && React.createElement(HrPayrollPanel, { apiUrl: API, onNotify: (msg) => setToast(msg) }),
    isAuthorized && view === "MARKETING" && React.createElement(MarketingPrPanel, { apiUrl: API, onNotify: (msg) => setToast(msg) }),
    isAuthorized && view === "REGISTRAR" && React.createElement(RegistrarPanel, { apiUrl: API, accessToken: staff.accessToken, onNotify: (msg) => setToast(msg) }),
    isAuthorized && view === "TEXTILE_LAB" && React.createElement(TextileLabPanel, { apiUrl: API, onNotify: (msg) => setToast(msg) }),
    isAuthorized && view === "VENDOR_DESK" && React.createElement(VendorDeskPanel, { apiUrl: API, onNotify: (msg) => setToast(msg) })
  );
}



