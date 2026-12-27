"use client";
import React, { useEffect, useState } from "react";
import type { Currency } from "./types";

export function PublicAcademy({ apiUrl, currency, onNotify }: { apiUrl: string; currency: Currency; onNotify: (msg: string) => void }) {
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [depositMode, setDepositMode] = useState<"50" | "100">("50");
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<any | null>(null);

  const loadCourses = async () => {
    try {
      const res = await fetch(`${apiUrl}/academy`);
      const data = await res.json();
      const list = Array.isArray(data.courses) ? data.courses : [];
      setCourses(list);
      if (!selectedCourseId && list[0]?.id) setSelectedCourseId(list[0].id);
    } catch {}
  };

  useEffect(() => { loadCourses(); }, []);

  const selectedCourse = courses.find((c) => c.id === selectedCourseId) || courses[0];
  const fullTuition = selectedCourse ? (currency === "USD" ? Number(selectedCourse.tuitionUSD) : Number(selectedCourse.tuitionGHS)) : 0;
  const dueNow = depositMode === "50" ? Math.round(fullTuition * 0.5) : fullTuition;

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !selectedCourse) return;
    setBusy(true);
    try {
      const res = await fetch(`${apiUrl}/academy/enroll`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName: fullName.trim(), email: email.trim(), phone: phone.trim(), courseId: selectedCourse.id, currency, initialDeposit: dueNow }),
      });
      const data = await res.json();
      if (!res.ok) { onNotify(data.message || "Enrollment error"); return; }
      setReceipt(data);
      setFullName(""); setEmail(""); setPhone("");
      onNotify(`Application confirmed! Student ID: ${data.studentCode}`);
      loadCourses();
    } catch {
      onNotify("Could not reach Academy enrollment server.");
    } finally {
      setBusy(false);
    }
  };
  return React.createElement("div", { className: "space-y-8" },
    React.createElement("div", { className: "border-b border-amber-500/20 pb-5" },
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.3em] text-amber-400" }, "Ex-ACD School of Couture & Craft"),
      React.createElement("h2", { className: "text-2xl md:text-3xl font-bold text-white mt-1" }, "2027 Studio Cohorts & Masterclasses"),
      React.createElement("p", { className: "text-xs text-zinc-100 mt-1" }, "Train directly under our Osu Master Tailors, Kente weavers, and Creative Directors.")
    ),
    React.createElement("div", { className: "grid md:grid-cols-3 gap-6" },
      courses.map((c) => {
        const isSel = selectedCourse?.id === c.id;
        const price = currency === "USD" ? `$${Number(c.tuitionUSD).toLocaleString()}` : `GHS ${Number(c.tuitionGHS).toLocaleString()}`;
        return React.createElement("div", { key: c.id, onClick: () => setSelectedCourseId(c.id), className: `cursor-pointer rounded-2xl p-5 border transition flex flex-col justify-between ${isSel ? "bg-amber-500/10 border-amber-400" : "bg-[#14110E] border-zinc-800 hover:border-zinc-700"}` },
          React.createElement("div", null,
            React.createElement("div", { className: "flex justify-between text-[10px] font-mono mb-2" },
              React.createElement("span", { className: "text-amber-400" }, `${c.level} • ${c.durationWeeks} WKS`),
              React.createElement("span", { className: "text-emerald-400 font-bold" }, `${c.seatsRemaining ?? c.seatsTotal} seats`)
            ),
            React.createElement("h3", { className: "text-base font-bold text-white" }, c.title),
            React.createElement("p", { className: "text-xs text-zinc-100 mt-2" }, c.syllabusSummary)
          ),
          React.createElement("div", { className: "mt-4 pt-3 border-t border-zinc-800 flex justify-between items-center" },
            React.createElement("span", { className: "text-base font-bold text-white" }, price),
            React.createElement("span", { className: "text-[11px] font-bold text-amber-300 font-bold" }, isSel ? "Selected" : "Select")
          )
        );
      })
    ),
    React.createElement("form", { onSubmit: handleEnroll, className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 space-y-4 max-w-2xl" },
      React.createElement("h3", { className: "text-lg font-bold text-white" }, "Online Student Enrollment"),
      React.createElement("div", { className: "grid sm:grid-cols-2 gap-3" },
        React.createElement("input", { type: "text", required: true, placeholder: "Applicant Full Name", value: fullName, onChange: (e) => setFullName((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("input", { type: "tel", required: true, placeholder: "Phone / WhatsApp (+233...)", value: phone, onChange: (e) => setPhone((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("input", { type: "email", required: true, placeholder: "Email Address", value: email, onChange: (e) => setEmail((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("select", { value: selectedCourseId, onChange: (e) => setSelectedCourseId((e.target as HTMLSelectElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" },
          courses.map((c) => React.createElement("option", { key: c.id, value: c.id }, `${c.code} - ${c.title}`))
        )
      ),
      React.createElement("div", { className: "grid grid-cols-2 gap-3" },
        React.createElement("button", { type: "button", onClick: () => setDepositMode("50"), className: `p-3 rounded-xl border text-xs font-bold ${depositMode === "50" ? "bg-amber-500/15 border-amber-400 text-amber-300 font-bold" : "bg-zinc-950 border-zinc-800 text-zinc-100"}` }, `50% Deposit (${currency} ${Math.round(fullTuition * 0.5).toLocaleString()})`),
        React.createElement("button", { type: "button", onClick: () => setDepositMode("100"), className: `p-3 rounded-xl border text-xs font-bold ${depositMode === "100" ? "bg-amber-500/15 border-amber-400 text-amber-300 font-bold" : "bg-zinc-950 border-zinc-800 text-zinc-100"}` }, `100% Full (${currency} ${fullTuition.toLocaleString()})`)
      ),
      React.createElement("button", { type: "submit", disabled: busy, className: "w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 rounded-xl text-xs uppercase tracking-wider" }, busy ? "Submitting..." : `Enroll Now (${currency} ${dueNow.toLocaleString()})`),
      receipt && React.createElement("div", { className: "p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 border border-emerald-500/30 text-xs text-emerald-300 font-bold" }, `Enrolled: ${receipt.fullName} • Student ID: ${receipt.studentCode}`)
    )
  );
  return React.createElement("div", { className: "space-y-8" },
    React.createElement("div", { className: "border-b border-amber-500/20 pb-5" },
      React.createElement("span", { className: "text-[10px] font-bold uppercase tracking-[0.3em] text-amber-400" }, "Ex-ACD School of Couture & Craft"),
      React.createElement("h2", { className: "text-2xl md:text-3xl font-bold text-white mt-1" }, "2027 Studio Cohorts & Masterclasses"),
      React.createElement("p", { className: "text-xs text-zinc-100 mt-1" }, "Train directly under our Osu Master Tailors, Kente weavers, and Creative Directors.")
    ),
    React.createElement("div", { className: "grid md:grid-cols-3 gap-6" },
      courses.map((c) => {
        const isSel = selectedCourse?.id === c.id;
        const price = currency === "USD" ? `$${Number(c.tuitionUSD).toLocaleString()}` : `GHS ${Number(c.tuitionGHS).toLocaleString()}`;
        return React.createElement("div", { key: c.id, onClick: () => setSelectedCourseId(c.id), className: `cursor-pointer rounded-2xl p-5 border transition flex flex-col justify-between ${isSel ? "bg-amber-500/10 border-amber-400" : "bg-[#14110E] border-zinc-800 hover:border-zinc-700"}` },
          React.createElement("div", null,
            React.createElement("div", { className: "flex justify-between text-[10px] font-mono mb-2" },
              React.createElement("span", { className: "text-amber-400" }, `${c.level} • ${c.durationWeeks} WKS`),
              React.createElement("span", { className: "text-emerald-400 font-bold" }, `${c.seatsRemaining ?? c.seatsTotal} seats`)
            ),
            React.createElement("h3", { className: "text-base font-bold text-white" }, c.title),
            React.createElement("p", { className: "text-xs text-zinc-100 mt-2" }, c.syllabusSummary)
          ),
          React.createElement("div", { className: "mt-4 pt-3 border-t border-zinc-800 flex justify-between items-center" },
            React.createElement("span", { className: "text-base font-bold text-white" }, price),
            React.createElement("span", { className: "text-[11px] font-bold text-amber-300 font-bold" }, isSel ? "Selected" : "Select")
          )
        );
      })
    ),
    React.createElement("form", { onSubmit: handleEnroll, className: "relative z-10 bg-[#14110E] backdrop-blur-md border border-amber-500/20 shadow-sm rounded-2xl p-6 space-y-4 max-w-2xl" },
      React.createElement("h3", { className: "text-lg font-bold text-white" }, "Online Student Enrollment (MoMo / Card via Paystack)"),
      React.createElement("div", { className: "grid sm:grid-cols-2 gap-3" },
        React.createElement("input", { type: "text", required: true, placeholder: "Applicant Full Name", value: fullName, onChange: (e) => setFullName((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("input", { type: "tel", required: true, placeholder: "Phone / WhatsApp (+233...)", value: phone, onChange: (e) => setPhone((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("input", { type: "email", required: true, placeholder: "Email Address", value: email, onChange: (e) => setEmail((e.target as HTMLInputElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" }),
        React.createElement("select", { value: selectedCourseId, onChange: (e) => setSelectedCourseId((e.target as HTMLSelectElement).value), className: "bg-[#12100E] border border-zinc-700/80 text-[#F5EFE6] rounded-xl p-3 text-xs text-white" },
          courses.map((c) => React.createElement("option", { key: c.id, value: c.id }, `${c.code} - ${c.title}`))
        )
      ),
      React.createElement("div", { className: "grid grid-cols-2 gap-3" },
        React.createElement("button", { type: "button", onClick: () => setDepositMode("50"), className: `p-3 rounded-xl border text-xs font-bold ${depositMode === "50" ? "bg-amber-500/15 border-amber-400 text-amber-300 font-bold" : "bg-zinc-950 border-zinc-800 text-zinc-100"}` }, `50% Seat Deposit (${currency} ${Math.round(fullTuition * 0.5).toLocaleString()})`),
        React.createElement("button", { type: "button", onClick: () => setDepositMode("100"), className: `p-3 rounded-xl border text-xs font-bold ${depositMode === "100" ? "bg-amber-500/15 border-amber-400 text-amber-300 font-bold" : "bg-zinc-950 border-zinc-800 text-zinc-100"}` }, `100% Full Tuition (${currency} ${fullTuition.toLocaleString()})`)
      ),
      React.createElement("button", { type: "submit", disabled: busy, className: "w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-3 rounded-xl text-xs uppercase tracking-wider" }, busy ? "Redirecting to Paystack..." : `Pay & Enroll via Paystack (${currency} ${dueNow.toLocaleString()})`),
      receipt && React.createElement("div", { className: "p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/35 border border-emerald-500/30 text-xs text-emerald-300 font-bold" }, `Tuition Verified: ${receipt.fullName} • Student ID: ${receipt.studentCode} • Paid: ${receipt.currency} ${Number(receipt.amountPaid).toLocaleString()}`)
    )
  );
}







