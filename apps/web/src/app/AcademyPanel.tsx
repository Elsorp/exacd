"use client";
import React, { useEffect, useState } from "react";

export function AcademyPanel({ apiUrl, accessToken, onNotify }: { apiUrl: string; accessToken?: string; onNotify: (msg: string) => void; }) {
  const [courses, setCourses] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [student, setStudent] = useState({ fullName: "", email: "", phone: "", courseId: "", currency: "GHS", initialDeposit: "" });
  const [courseForm, setCourseForm] = useState({ title: "", level: "BEGINNER", durationWeeks: "12", tuitionGHS: "6000", tuitionUSD: "420", instructor: "Master Tailor Kwame" });

  const loadData = async () => {
    const res = await fetch(apiUrl + "/academy");
    const data = await res.json();
    setCourses(data.courses || []);
    setEnrollments(data.enrollments || []);
    if (!student.courseId && data.courses?.[0]?.id) setStudent((s) => ({ ...s, courseId: data.courses[0].id }));
  };

  useEffect(() => { loadData(); }, []);

  const enroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!student.fullName || !student.courseId) return;
    const res = await fetch(apiUrl + "/academy/enroll", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...student, initialDeposit: student.initialDeposit ? Number(student.initialDeposit) : undefined }),
    });
    const d = await res.json();
    setStudent({ ...student, fullName: "", email: "", phone: "", initialDeposit: "" });
    onNotify("Enrolled " + d.fullName + " (" + d.studentCode + ")");
    loadData();
  };

  const settleTuition = async (id: string) => {
    const res = await fetch(apiUrl + "/academy/enrollments/" + id + "/tuition", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + (accessToken || "") },
      body: JSON.stringify({}),
    });
    const d = await res.json();
    onNotify("Tuition settled for " + d.fullName + " (" + d.status + ")");
    loadData();
  };

  const addCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseForm.title) return;
    await fetch(apiUrl + "/academy/courses", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + (accessToken || "") },
      body: JSON.stringify(courseForm),
    });
    setCourseForm({ ...courseForm, title: "" });
    onNotify("Added new Academy course!");
    loadData();
  };

  return React.createElement("div", { className: "space-y-6" },
    React.createElement("div", { className: "grid md:grid-cols-3 gap-4" },
      courses.map((c) => React.createElement("div", { key: c.id, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-5 space-y-2" },
        React.createElement("div", { className: "flex justify-between text-[10px] font-mono text-amber-400" }, React.createElement("span", null, c.code), React.createElement("span", null, c.durationWeeks + " WKS | " + c.seatsRemaining + " SEATS")),
        React.createElement("h3", { className: "text-sm font-bold text-white" }, c.title),
        React.createElement("p", { className: "text-xs text-zinc-400" }, c.syllabusSummary),
        React.createElement("div", { className: "pt-2 border-t border-zinc-800/80 flex justify-between text-xs font-bold text-emerald-400" }, React.createElement("span", null, "GHS " + Number(c.tuitionGHS).toLocaleString()), React.createElement("span", null, "USD $" + Number(c.tuitionUSD).toLocaleString()))
      ))
    ),
    React.createElement("div", { className: "grid lg:grid-cols-2 gap-6" },
      React.createElement("form", { onSubmit: enroll, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-6 space-y-3" },
        React.createElement("h2", { className: "text-sm font-bold text-white border-b border-zinc-800 pb-2" }, "1. Enroll Academy Student"),
        React.createElement("input", { type: "text", placeholder: "Student Full Name", value: student.fullName, onChange: (e) => setStudent({ ...student, fullName: (e.target as HTMLInputElement).value }), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
        React.createElement("div", { className: "grid grid-cols-2 gap-2.5" },
          React.createElement("input", { type: "email", placeholder: "Email", value: student.email, onChange: (e) => setStudent({ ...student, email: (e.target as HTMLInputElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
          React.createElement("input", { type: "text", placeholder: "WhatsApp Phone", value: student.phone, onChange: (e) => setStudent({ ...student, phone: (e.target as HTMLInputElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" })
        ),
        React.createElement("select", { value: student.courseId, onChange: (e) => setStudent({ ...student, courseId: (e.target as HTMLSelectElement).value }), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-amber-300" },
          courses.map((c) => React.createElement("option", { key: c.id, value: c.id }, c.title + " (GHS " + c.tuitionGHS + ")"))
        ),
        React.createElement("div", { className: "grid grid-cols-2 gap-2.5" },
          React.createElement("select", { value: student.currency, onChange: (e) => setStudent({ ...student, currency: (e.target as HTMLSelectElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" }, React.createElement("option", { value: "GHS" }, "GHS"), React.createElement("option", { value: "USD" }, "USD")),
          React.createElement("input", { type: "number", placeholder: "Initial Deposit (default 50%)", value: student.initialDeposit, onChange: (e) => setStudent({ ...student, initialDeposit: (e.target as HTMLInputElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" })
        ),
        React.createElement("button", { className: "w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider" }, "Confirm Student Enrollment")
      ),
      React.createElement("form", { onSubmit: addCourse, className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-6 space-y-3" },
        React.createElement("h2", { className: "text-sm font-bold text-white border-b border-zinc-800 pb-2" }, "2. Launch New Academy Program"),
        React.createElement("input", { type: "text", placeholder: "Course Title", value: courseForm.title, onChange: (e) => setCourseForm({ ...courseForm, title: (e.target as HTMLInputElement).value }), className: "w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white" }),
        React.createElement("div", { className: "grid grid-cols-3 gap-2.5" },
          React.createElement("input", { type: "number", placeholder: "Weeks", value: courseForm.durationWeeks, onChange: (e) => setCourseForm({ ...courseForm, durationWeeks: (e.target as HTMLInputElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" }),
          React.createElement("input", { type: "number", placeholder: "Tuition GHS", value: courseForm.tuitionGHS, onChange: (e) => setCourseForm({ ...courseForm, tuitionGHS: (e.target as HTMLInputElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" }),
          React.createElement("input", { type: "number", placeholder: "Tuition USD", value: courseForm.tuitionUSD, onChange: (e) => setCourseForm({ ...courseForm, tuitionUSD: (e.target as HTMLInputElement).value }), className: "bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs" })
        ),
        React.createElement("button", { className: "w-full bg-emerald-500 hover:bg-emerald-400 text-black font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider" }, "Publish Course")
      )
    ),
    React.createElement("div", { className: "bg-[#0C0C0F] border border-zinc-800 rounded-xl p-6 space-y-3" },
      React.createElement("h2", { className: "text-sm font-bold text-white border-b border-zinc-800 pb-2" }, "3. Active Student Roster & Tuition Ledger"),
      enrollments.map((enr) => React.createElement("div", { key: enr.id, className: "flex flex-wrap justify-between items-center gap-3 bg-zinc-950 border border-zinc-800/80 rounded-lg p-3 text-xs" },
        React.createElement("div", null, React.createElement("p", { className: "font-bold text-white" }, enr.fullName + " | " + enr.studentCode), React.createElement("p", { className: "text-zinc-400" }, enr.courseTitle)),
        React.createElement("div", { className: "flex items-center gap-3" },
          React.createElement("span", { className: "font-mono text-emerald-400" }, "Paid: " + enr.currency + " " + enr.amountPaid + " / " + enr.tuitionTotal),
          enr.amountPaid < enr.tuitionTotal ? React.createElement("button", { onClick: () => settleTuition(enr.id), className: "px-3 py-1 rounded bg-amber-500 text-black font-bold text-[11px]" }, "Collect Balance") : React.createElement("span", { className: "px-2.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold" }, "PAID IN FULL")
        )
      ))
    )
  );
}