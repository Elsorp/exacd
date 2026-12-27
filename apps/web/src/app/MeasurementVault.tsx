'use client';

import React, { useState } from 'react';

const FIELDS = [
  ['neck', 'Neck'], ['chest', 'Chest'], ['waist', 'Waist'],
  ['hips', 'Hips'], ['shoulderWidth', 'Shoulder'], ['sleeveLength', 'Sleeve'],
  ['bicep', 'Bicep'], ['wrist', 'Wrist'], ['shirtLength', 'Shirt Length'],
  ['jacketLength', 'Jacket Length'], ['inseam', 'Inseam'], ['outseam', 'Outseam'],
  ['thigh', 'Thigh'], ['calf', 'Calf'], ['footLength', 'Foot Length'],
];

export function MeasurementVault({
  profiles,
  customerId,
  apiUrl,
  onSaved,
}: {
  profiles: any[];
  customerId?: string;
  apiUrl: string;
  onSaved: () => void;
}) {
  const [form, setForm] = useState<Record<string, string>>({ profileLabel: 'Royal Bespoke Fit', unit: 'CM' });
  const [saving, setSaving] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerId) return;
    setSaving(true);
    await fetch(`${apiUrl}/measurements`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, userId: customerId }),
    });
    setSaving(false);
    onSaved();
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <form onSubmit={submit} className="lg:col-span-2 bg-[#14110E] border border-zinc-800 rounded-xl p-6 space-y-4">
        <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
          <h2 className="text-base font-bold text-white">New 15-Point Tailoring Profile</h2>
          <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="bg-zinc-900 border border-zinc-700 rounded px-2 py-1 text-xs">
            <option value="CM">CM</option>
            <option value="INCH">INCH</option>
          </select>
        </div>

        <input
          type="text"
          placeholder="Profile Label (e.g., Kente Agbada Fit 2026)"
          value={form.profileLabel || ''}
          onChange={(e) => setForm({ ...form, profileLabel: e.target.value })}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white"
        />

        <div className="grid grid-cols-3 gap-3">
          {FIELDS.map(([key, label]) => (
            <div key={key}>
              <label className="block text-[11px] text-zinc-200 mb-1">{label}</label>
              <input
                type="number"
                step="0.1"
                placeholder="0.0"
                value={form[key] || ''}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full bg-zinc-950 border border-zinc-800 rounded p-2 text-xs text-white"
              />
            </div>
          ))}
        </div>

        <input
          type="text"
          placeholder="Posture & Fit Notes (e.g., Athletic build, relaxed Agbada drape)"
          value={form.postureNotes || ''}
          onChange={(e) => setForm({ ...form, postureNotes: e.target.value })}
          className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white"
        />

        <button disabled={saving} className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider">
          {saving ? 'Saving to Vault...' : 'Save 15-Point Profile'}
        </button>
      </form>

      <div className="bg-[#14110E] border border-zinc-800 rounded-xl p-6 space-y-3">
        <h2 className="text-base font-bold text-white border-b border-zinc-800 pb-3">Saved Vault Profiles ({profiles.length})</h2>
        {profiles.map((p) => (
          <div key={p.id} className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 text-xs space-y-1">
            <p className="font-bold text-amber-400">{p.profileLabel} ({p.unit})</p>
            <p className="text-zinc-200">Chest: {p.chest || '-'} • Waist: {p.waist || '-'} • Shoulder: {p.shoulderWidth || '-'}</p>
            <p className="text-zinc-500 italic">{p.postureNotes || 'Standard posture'}</p>
          </div>
        ))}
      </div>
    </div>
  );
}


