'use client';

import React, { useState } from 'react';

export function CertificateVault({ certificates }: { certificates: any[] }) {
  const [query, setQuery] = useState('');

  const filtered = certificates.filter(
    (c) =>
      c.serialNumber?.toLowerCase().includes(query.toLowerCase()) ||
      c.productTitle?.toLowerCase().includes(query.toLowerCase()) ||
      c.ownerName?.toLowerCase().includes(query.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="bg-[#14110E] border border-zinc-800 rounded-xl p-5 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-white">Ex-ACD Digital Authenticity &amp; Provenance Registry</h2>
          <p className="text-xs text-zinc-200">Verify numbered luxury garments crafted in Accra, Ghana</p>
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Verify serial (e.g., EXACD-LUX-26-001/020)..."
          className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white w-72 font-mono"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-[#14110E] border border-zinc-800 rounded-xl p-8 text-center text-xs text-zinc-500">
          No issued certificates match your search. Purchase a Luxury Serialized piece on the Flagship Storefront to mint a new Certificate of Authenticity.
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-5">
          {filtered.map((cert) => (
            <div key={cert.id} className="bg-[#14110E] border border-amber-500/40 rounded-xl p-6 space-y-3">
              <div className="flex justify-between items-center border-b border-zinc-800 pb-3">
                <span className="text-xs font-mono font-bold text-amber-400">{cert.serialNumber}</span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                  VERIFIED AUTHENTIC
                </span>
              </div>
              <h3 className="text-base font-bold text-white">{cert.productTitle}</h3>
              <p className="text-xs text-zinc-200">{cert.editionLabel} • Registered Owner: <strong className="text-zinc-200">{cert.ownerName}</strong></p>
              <p className="text-xs text-zinc-200 bg-zinc-950 p-3 rounded-lg border border-zinc-800">{cert.provenanceNotes}</p>
              <p className="text-[11px] text-zinc-500 italic">{cert.careInstructions}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}


