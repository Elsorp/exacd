'use client';

import React, { useState } from 'react';
import type { Currency, Product } from './types';

export function ShowroomPos({
  clients,
  products,
  currency,
  apiUrl,
  onSuccess,
}: {
  clients: any[];
  products: Product[];
  currency: Currency;
  apiUrl: string;
  onSuccess: (msg: string) => void;
}) {
  const [selectedClient, setSelectedClient] = useState(clients[0]?.id || '');
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [selectedProduct, setSelectedProduct] = useState(products[0]?.id || '');
  const [gateway, setGateway] = useState<'MOMO_DIRECT' | 'CARD_POS' | 'CASH_POS'>('MOMO_DIRECT');
  const [depositPct, setDepositPct] = useState(60);
  const [busy, setBusy] = useState(false);

  const activeProd = products.find((p) => p.id === selectedProduct) || products[0];
  const fullPrice = activeProd
    ? Number(currency === 'GHS' ? activeProd.basePriceGHS : activeProd.basePriceUSD)
    : 0;
  const amountNow = Math.round((fullPrice * depositPct) / 100);

  const registerClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName || !newPhone) return;
    const res = await fetch(`${apiUrl}/pos/clients`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: newName, phone: newPhone }),
    });
    const created = await res.json();
    setSelectedClient(created.id);
    setNewName('');
    setNewPhone('');
    onSuccess(`Walk-in client ${created.fullName} registered!`);
  };

  const checkout = async () => {
    if (!selectedClient || !activeProd) return;
    setBusy(true);
    try {
      const item: Record<string, unknown> = { productId: activeProd.id, quantity: 1 };
      if (activeProd.variants?.[0]) item.variantId = activeProd.variants[0].id;
      const openUnit = activeProd.serializedUnits?.find((u) => !u.isSold);
      if (openUnit) item.serializedUnitId = openUnit.id;

      const res = await fetch(`${apiUrl}/pos/checkout`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: selectedClient,
          currency,
          gateway,
          depositAmount: amountNow,
          items: [item],
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'POS Checkout failed');
      onSuccess(`POS Receipt ${data.order.orderNumber} • Paid ${currency} ${amountNow.toLocaleString()} via ${gateway}`);
    } catch (e: unknown) {
      onSuccess(`Error: ${e instanceof Error ? e.message : 'Failed'}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-2 gap-6">
      <div className="bg-[#0C0C0F] border border-zinc-800 rounded-xl p-6 space-y-5">
        <h2 className="text-base font-bold text-white border-b border-zinc-800 pb-3">1. Walk-In Clienteling Profile</h2>
        <select value={selectedClient} onChange={(e) => setSelectedClient(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white">
          {clients.map((c) => <option key={c.id} value={c.id}>{c.fullName} ({c.phone || c.email})</option>)}
        </select>

        <form onSubmit={registerClient} className="pt-3 border-t border-zinc-800/80 space-y-2.5">
          <p className="text-xs text-zinc-400 font-semibold">Or Quick-Register New Showroom Client</p>
          <input type="text" placeholder="Client Full Name" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs" />
          <input type="text" placeholder="Phone (+233...)" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2 text-xs" />
          <button className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-semibold py-2 rounded-lg text-xs">+ Add Walk-In Client</button>
        </form>
      </div>

      <div className="bg-[#0C0C0F] border border-zinc-800 rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-white border-b border-zinc-800 pb-3">2. Split Deposit &amp; POS Terminal</h2>
        <select value={selectedProduct} onChange={(e) => setSelectedProduct(e.target.value)} className="w-full bg-zinc-950 border border-zinc-800 rounded-lg p-2.5 text-xs text-white">
          {products.map((p) => <option key={p.id} value={p.id}>{p.title} ({p.archetype})</option>)}
        </select>

        <div className="grid grid-cols-3 gap-2">
          {(['MOMO_DIRECT', 'CARD_POS', 'CASH_POS'] as const).map((g) => (
            <button key={g} onClick={() => setGateway(g)} className={`py-2 rounded-lg text-xs font-bold border ${gateway === g ? 'bg-amber-500 text-black border-amber-400' : 'bg-zinc-950 border-zinc-800 text-zinc-400'}`}>
              {g === 'MOMO_DIRECT' ? 'MTN / Telecel MoMo' : g === 'CARD_POS' ? 'Card Terminal' : 'Cash'}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          {[60, 100].map((pct) => (
            <button key={pct} onClick={() => setDepositPct(pct)} className={`py-2 rounded-lg text-xs font-semibold border ${depositPct === pct ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300' : 'bg-zinc-950 border-zinc-800 text-zinc-400'}`}>
              {pct === 60 ? '60% Bespoke Deposit' : '100% Full Payment'}
            </button>
          ))}
        </div>

        <div className="bg-zinc-950 border border-zinc-800 rounded-lg p-4 flex justify-between items-center">
          <span className="text-xs text-zinc-400">Collect Now ({depositPct}%)</span>
          <span className="text-xl font-bold text-amber-400">{currency === 'GHS' ? '₵' : '$'}{amountNow.toLocaleString()}</span>
        </div>

        <button onClick={checkout} disabled={busy} className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-2.5 rounded-lg text-xs uppercase tracking-wider">
          {busy ? 'Recording Payment...' : 'Complete Showroom Sale'}
        </button>
      </div>
    </div>
  );
}
