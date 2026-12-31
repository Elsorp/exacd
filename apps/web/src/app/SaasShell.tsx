import React from "react";
import type { DepartmentRole, StaffSession } from "./StaffGateModal";
import type { Currency } from "./types";

export type SaasView =

  | "EXECUTIVE" | "KANBAN" | "MEASUREMENTS" | "MATERIALS" | "STUDIO"
  | "POS" | "WHOLESALE" | "ORDERS" | "ACADEMY" | "QUALITY"
  | "LOGISTICS" | "CONCIERGE" | "HR" | "MARKETING" | "REGISTRAR" | "TEXTILE_LAB" | "VENDOR_DESK" | "COA" | "VISUAL_STUDIO";

interface ShellProps {
  view: SaasView;
  setView: (v: SaasView) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  stats: { revenueGHS: number; activeJobs: number; lowMaterials: number; totalOrders: number };
  staff: StaffSession;
  onLockStaff: () => void;
  children?: React.ReactNode;
}

export const ALL_DEPARTMENTS: Array<{ id: SaasView; department: string; label: string; tag: string; roles: Array<DepartmentRole> }> = [
  { id: "EXECUTIVE", department: "Executive & Management", label: "Command Overview & Roster", tag: "EXEC", roles: ["SUPER_ADMIN"] },
  { id: "KANBAN", department: "Atelier & Tailoring", label: "Atelier Kanban Board", tag: "MTO", roles: ["SUPER_ADMIN", "MASTER_TAILOR"] },
  { id: "MEASUREMENTS", department: "Bespoke Fitting", label: "15-Pt Measurement Vault", tag: "FIT", roles: ["SUPER_ADMIN", "MASTER_TAILOR", "SHOWROOM_STYLIST"] },
  { id: "MATERIALS", department: "Textiles & Sourcing", label: "Textile & Hide Vault", tag: "BOM", roles: ["SUPER_ADMIN", "MASTER_TAILOR", "INVENTORY_MANAGER"] },
  {id: "STUDIO", department: "Creative & Product", label: "Product & Textile Studio", tag: "ADM", roles: ["SUPER_ADMIN", "INVENTORY_MANAGER"] },
  { id: "VISUAL_STUDIO", department: "Creative & Visual Studio", label: "AI Photography, Try-On & Video Ads", tag: "AI", roles: ["SUPER_ADMIN", "INVENTORY_MANAGER", "MARKETING_DIRECTOR", "WHOLESALE_DIRECTOR"] },
  { id: "POS", department: "Osu Showroom & VIP", label: "Showroom Clienteling POS", tag: "POS", roles: ["SUPER_ADMIN", "SHOWROOM_STYLIST"] },
  { id: "WHOLESALE", department: "Global B2B Wholesale", label: "B2B Wholesale Matrix", tag: "B2B", roles: ["SUPER_ADMIN", "WHOLESALE_DIRECTOR", "SHOWROOM_STYLIST"] },
  { id: "ORDERS", department: "Finance & Treasury", label: "Unified Orders & Finance", tag: "FIN", roles: ["SUPER_ADMIN", "FINANCE_OFFICER", "SHOWROOM_STYLIST", "WHOLESALE_DIRECTOR"] },
  { id: "ACADEMY", department: "Fashion Academy", label: "Academy & Admissions", tag: "EDU", roles: ["SUPER_ADMIN", "ACADEMY_DEAN"] },
  { id: "QUALITY", department: "Quality Control & Finishing", label: "Pre-Delivery QA Sign-Off", tag: "QA", roles: ["SUPER_ADMIN", "MASTER_TAILOR", "QUALITY_INSPECTOR"] },
  { id: "LOGISTICS", department: "Logistics & Dispatch", label: "Accra Courier & DHL", tag: "LOG", roles: ["SUPER_ADMIN", "LOGISTICS_LEAD", "SHOWROOM_STYLIST"] },
  { id: "CONCIERGE", department: "Customer Care & Concierge", label: "Fittings & Alterations", tag: "VIP", roles: ["SUPER_ADMIN", "CONCIERGE_LEAD", "SHOWROOM_STYLIST"] },
  { id: "HR", department: "Human Resources & Payroll", label: "Staff Roster & Payroll", tag: "HR", roles: ["SUPER_ADMIN", "HR_MANAGER", "FINANCE_OFFICER"] },
  { id: "MARKETING", department: "Marketing, PR & Runway", label: "Campaigns & Trunk Shows", tag: "PR", roles: ["SUPER_ADMIN", "MARKETING_DIRECTOR"] },
  { id: "REGISTRAR", department: "Admissions & Registrar", label: "Student Intake & Scholarships", tag: "REG", roles: ["SUPER_ADMIN", "ACADEMY_DEAN", "REGISTRAR"] },
  { id: "TEXTILE_LAB", department: "Textile Mill & Loom Lab", label: "Bonwire Kente & Dye Batches", tag: "LOOM", roles: ["SUPER_ADMIN", "MASTER_TAILOR", "INVENTORY_MANAGER", "TEXTILE_LAB"] },
  { id: "VENDOR_DESK", department: "Ghana Collective Desk", label: "Small Shops & Investor Leads", tag: "GH", roles: ["SUPER_ADMIN", "VENDOR_DESK", "SHOWROOM_STYLIST"] },
  { id: "COA", department: "Brand Protection", label: "Digital Authenticity Vault", tag: "COA", roles: ["SUPER_ADMIN", "INVENTORY_MANAGER", "SHOWROOM_STYLIST"] },
];

export const DEPT_WORKSPACES: Record<SaasView,{office:string;desks:string[];tools:string[]}>={"EXECUTIVE":{"office":"Executive Suite - Floor 2, Osu Flagship","desks":["Creative Director Desk (EXACD-001)","Boardroom Strategy Console"],"tools":["Executive Cashflow Ledger","Department Clearance Matrix"]},"KANBAN":{"office":"Kpone Bespoke Atelier - Main Sewing Hall","desks":["Master Tailor Cutting Desk #1 (EXACD-002)","Pattern Drafting Station #2"],"tools":["Juki DDL-8700 Lockstitch Fleet","8-Stage Atelier Kanban"]},"MEASUREMENTS":{"office":"Osu VIP Fitting Salon - Private Suite B","desks":["Lead Bespoke Fitter Desk (EXACD-004)","3D Posture Calibration Bay"],"tools":["15-Point Anatomical Vault","Digital Tape Logger"]},"MATERIALS":{"office":"Kpone Climate-Controlled Textile Vault","desks":["Chief Sourcing Officer Desk (EXACD-003)","Roll Inspection Counter"],"tools":["Barcode Roll Scanner","BOM Recipe Allocator"]},"STUDIO":{"office":"Creative & Merchandising Lab - Floor 1","desks":["Collection Merchandiser Desk","BOM Costing Workstation"],"tools":["Catalog SKU Launcher","BOM Margin Calculator"]},"VISUAL_STUDIO":{"office":"Osu Editorial & AI Media Studio","desks":["AI Photography & Retouch Desk","Runway Video Editing Bay"],"tools":["Instant AI Cutout","Virtual Model Try-On","Magic Eraser Canvas","Video Ad Maker"]},"POS":{"office":"Osu Flagship Showroom - Ground Floor","desks":["VIP Clienteling Counter #1 (EXACD-004)","Express MoMo Checkout Desk"],"tools":["MTN/Telecel MoMo Terminal","WhatsApp Receipt Dispatch"]},"WHOLESALE":{"office":"Global B2B & Export Showroom - Accra / London","desks":["Wholesale Director Desk (EXACD-005)","Buyer Allocation Table"],"tools":["MOQ Tier Pricing Matrix","Proforma Export Generator"]},"ORDERS":{"office":"Finance & Treasury Office - Floor 2","desks":["Finance Controller Desk (EXACD-006)","Accounts Receivable Station"],"tools":["Multi-Currency FX Ledger","Balance Settlement Engine"]},"ACADEMY":{"office":"EX-ACD Fashion Academy - Campus Wing B","desks":["Academy Dean Office (EXACD-007)","Faculty Grading Desk"],"tools":["Cohort & Curriculum Builder","Practical Assessment Grader"]},"QUALITY":{"office":"Finishing & Quality Assurance Bay - Hall C","desks":["Chief QA Inspector Desk (EXACD-008)","Final Pressing Station"],"tools":["12-Point Stitch Checklist","QA Release Sign-Off"]},"LOGISTICS":{"office":"Dispatch & Global Courier Hub - Bay 1","desks":["Dispatch Coordinator Desk (EXACD-009)","DHL & Accra Rider Staging"],"tools":["Waybill Generator","Accra Same-Day Rider Dispatch"]},"CONCIERGE":{"office":"VIP Client Care & Alterations Desk - Osu","desks":["VIP Concierge Lead Desk (EXACD-010)","Fitting Booking Counter"],"tools":["Salon Appointment Scheduler","WhatsApp Client Concierge"]},"HR":{"office":"People Operations & Payroll Office - Floor 2","desks":["HR Manager Desk (EXACD-011)","Piece-Rate Attendance Terminal"],"tools":["15-Staff Roster & Shift Toggle","Bespoke Piece-Rate Payroll"]},"MARKETING":{"office":"Brand, PR & Runway War Room - Floor 1","desks":["Runway PR Manager Desk (EXACD-012)","VIP Trunk Show Desk"],"tools":["Runway RSVP Tracker","Global Campaign Scheduler"]},"REGISTRAR":{"office":"Academy Admissions & Student Desk - Wing B","desks":["Admissions Registrar Desk (EXACD-013)","Tuition Verification Counter"],"tools":["Student Intake Portal","Certificate Serial Issuer"]},"TEXTILE_LAB":{"office":"Bonwire & Volta Kente Loom Lab","desks":["Master Weaver Lead Desk (EXACD-014)","Natural Dye Testing Bench"],"tools":["24-Strip Loom Tracker","Organic Dye Batch Logger"]},"VENDOR_DESK":{"office":"Ghana Artisan Collective Hub - Ground Floor","desks":["Collective Vendor Desk (EXACD-015)","Investor Pitch Reception"],"tools":["Artisan Shop Onboarding","Investor Pitch Pipeline"]},"COA":{"office":"Brand Protection & Archive Vault","desks":["Serialization & Provenance Desk","Certificate Registry Terminal"],"tools":["Edition 1-of-N Serial Mint","Anti-Counterfeit Verifier"]}};

export function SaasShell({ view, setView, currency, setCurrency, stats, staff, onLockStaff, children }: ShellProps) {
  return React.createElement("div", { className: "min-h-screen bg-[#09090B] text-zinc-100 flex" },
    React.createElement("aside", { className: "w-72 border-r border-zinc-800/80 bg-[#0C0C0F] p-5 flex flex-col justify-between shrink-0 max-h-screen overflow-y-auto" },
      React.createElement("div", null,
        React.createElement("div", { className: "pb-4 border-b border-zinc-800/80" },
          React.createElement("div", { className: "exacd-logo-ring-wrap h-20 mb-3" },
        React.createElement("span", { className: "w-20 h-20 rounded-full bg-amber-400/25 blur-lg absolute animate-pulse pointer-events-none" }),
        React.createElement("span", { className: "w-14 h-14 rounded-full bg-amber-300/20 blur-sm absolute pointer-events-none" }),
        React.createElement("img", { src: "/ex-acd_logo.png", alt: "Exotic Africa Clothing Design & Academy", className: "relative z-10 w-full h-full object-contain brightness-125 contrast-125 drop-shadow-[0_0_16px_rgba(250,204,21,0.85)]" }),
        React.createElement("span", { className: "exacd-star-sparkle" }),
        React.createElement("span", { className: "exacd-star-sparkle exacd-star-sparkle-trail" })
      ),
          React.createElement("span", { className: "text-[10px] font-bold tracking-[0.28em] uppercase text-amber-400" }, "Accra • Ex-ACD OS"),
          React.createElement("h1", { className: "text-sm font-bold tracking-tight text-white mt-0.5" }, staff.department),
          React.createElement("p", { className: "text-[10px] font-mono text-zinc-500 mt-0.5" }, `${staff.staffId} • ${staff.role}`)
        ),
        React.createElement("div", { className: "mt-3" },
          React.createElement("p", { className: "px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500 mb-1.5" }, "All Company Departments (19)"),
          React.createElement("nav", { className: "space-y-1" },
            ALL_DEPARTMENTS.map((item) => {
              const allowed = item.roles.includes(staff.role);
              return React.createElement("button", {
                key: item.id,
                onClick: () => setView(item.id),
                className: `w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg text-left transition ${view === item.id ? "bg-amber-500/15 text-amber-300 border border-amber-500/30" : allowed ? "text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200" : "text-zinc-600 hover:bg-zinc-900/50"}`
              },
                React.createElement("div", null,
                  React.createElement("span", { className: "block text-[11px] font-semibold" }, item.department),
                  React.createElement("span", { className: "block text-[9px] text-zinc-500" }, item.label)
                ),
                React.createElement("span", { className: `text-[9px] font-mono px-1.5 py-0.5 rounded ${allowed ? "bg-zinc-900 text-zinc-400" : "bg-red-950/50 text-red-400 border border-red-500/20"}` }, allowed ? item.tag : "LOCK")
              );
            })
          )
        ),
        React.createElement("a", { href: "/", className: "mt-4 block text-center px-3 py-2 rounded-lg border border-zinc-800 text-xs text-zinc-400 hover:text-amber-300 hover:border-amber-500/40" }, "Public Flagship Storefront")
      ),
      React.createElement("div", { className: "pt-3 mt-3 border-t border-zinc-800/80 text-xs text-zinc-500" },
        React.createElement("p", { className: "text-zinc-200 font-semibold text-xs" }, staff.name),
        React.createElement("p", { className: "text-[10px] text-zinc-400" }, staff.email || "Osu / Ayawaso • Accra")
      )
    ),
    React.createElement("div", { className: "flex-1 flex flex-col min-w-0" },
      React.createElement("header", { className: "border-b border-zinc-800/80 bg-[#0C0C0F]/80 backdrop-blur px-8 py-4 flex flex-wrap justify-between items-center gap-4" },
        React.createElement("div", { className: "flex gap-6 text-xs" },
          React.createElement("div", null, React.createElement("span", { className: "text-zinc-500 block" }, "Collected Revenue"), React.createElement("span", { className: "font-bold text-white text-sm" }, `GHS ${stats.revenueGHS.toLocaleString()}`)),
          React.createElement("div", null, React.createElement("span", { className: "text-zinc-500 block" }, "Atelier Jobs"), React.createElement("span", { className: "font-bold text-amber-400 text-sm" }, `${stats.activeJobs} Active`)),
          React.createElement("div", null, React.createElement("span", { className: "text-zinc-500 block" }, "Total Orders"), React.createElement("span", { className: "font-bold text-emerald-400 text-sm" }, stats.totalOrders))
        ),
        React.createElement("div", { className: "flex items-center gap-3" },
          React.createElement("div", { className: "flex rounded-lg bg-zinc-900 p-1 border border-zinc-800" },
            (["GHS", "USD"] as Array<Currency>).map((c) =>
              React.createElement("button", { key: c, onClick: () => setCurrency(c), className: `px-3 py-1 rounded text-xs font-semibold ${currency === c ? "bg-amber-500 text-black" : "text-zinc-400"}` }, c)
            )
          ),
          React.createElement("button", { onClick: onLockStaff, className: "px-3.5 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 border border-red-500/40 text-red-300 text-xs font-bold" }, "Sign Out")
        )
      ),
      React.createElement("div",{className:"p-8 flex-1 overflow-y-auto space-y-6"},DEPT_WORKSPACES[view]&&React.createElement("div",{className:"max-w-6xl mx-auto bg-[#0C0C0F] border border-amber-500/25 rounded-2xl p-4 grid md:grid-cols-3 gap-4 text-xs"},React.createElement("div",null,React.createElement("span",{className:"text-[10px] font-bold uppercase tracking-widest text-amber-400 block"},"Assigned Office & Wing"),React.createElement("p",{className:"text-white font-semibold mt-1"},DEPT_WORKSPACES[view].office)),React.createElement("div",null,React.createElement("span",{className:"text-[10px] font-bold uppercase tracking-widest text-emerald-400 block"},"Active Department Desks"),React.createElement("div",{className:"mt-1 space-y-0.5 text-zinc-300"},DEPT_WORKSPACES[view].desks.map((d,i)=>React.createElement("p",{key:i},"- "+d)))),React.createElement("div",null,React.createElement("span",{className:"text-[10px] font-bold uppercase tracking-widest text-sky-400 block"},"Department Equipment & Tools"),React.createElement("div",{className:"mt-1 flex flex-wrap gap-1.5"},DEPT_WORKSPACES[view].tools.map((t,i)=>React.createElement("span",{key:i,className:"px-2 py-0.5 rounded bg-zinc-900 border border-zinc-800 text-zinc-200 text-[11px]"},t))))),children)
    )
  );
}













