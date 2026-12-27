'use client';

import React, { useState } from 'react';
import type { Product } from './types';

export function WholesalePortal({
  products,
  customerId,
  apiUrl,
  onOrderPlaced,
}: {
  products: Product[];
  customerId?: string;
  apiUrl: string;
  onOrderPlaced: (msg: string) => void;
}) {
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [boutiqueName, setBoutiqueName] = useState('Accra / London Concept Stockist');
  const [submitting, setSubmitting] = useState(false);

  const matrixProducts = products.filter(
    (p) => p.archetype === 'RTW_BATCH' || p.archetype === 'ACCESSORY_FOOTWEAR',
  );

  const totalUnits = Object.values(quantities).reduce((sum, q) => sum + (q || 0), 0);
  const estimatedUSD = matrixProducts.reduce((sum, p) => {
    const unitPrice = Number((p as any).wholesalePriceUSD || Number(p.basePriceUSD) * 0.6);
    const prodUnits = p.variants.reduce((s, v) => s + (quantities[v.id] || 0), 0);
    return sum + prodUnits * unitPrice;
  }, 0);

  const submitBulkOrder = async () => {
    if (!customerId || totalUnits === 0) return;
    setSubmitting(true);
    try {
      const items = matrixProducts.flatMap((p) =>
        p.variants
          .filter((v) => (quantities[v.id] || 0) > 0)
          .map((v) => ({
            productId: p.id,
            variantId: v.id,
            quantity: quantities[v.id],
            customSpecs: { boutiqueName, orderType: 'WHOLESALE_MATRIX' },
          })),
      );

      const res = await fetch(`${apiUrl}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId,
          channel: 'B2B_WHOLESALE',
          currency: 'USD',
          items,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Wholesale order failed');

      setQuantities({});
      onOrderPlaced(`B2B Order ${data.order.orderNumber} (${totalUnits} units) confirmed!`);
    } catch (e: unknown) {
      onOrderPlaced(`Error: ${e instanceof Error ? e.message : 'Failed'}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#0C0C0F] border border-zinc-800 rounded-xl p-5 flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-base font-bold text-white">B2B Wholesale Showroom &amp; Size Matrix</h2>
          <p className="text-xs text-zinc-400">Enter bulk quantities per SKU • 50% Deposit terms in USD</p>
        </div>
        <input
          type="text"
          value={boutiqueName}
          onChange={(e) => setBoutiqueName(e.target.value)}
          placeholder="Stockist / Boutique Name"
          className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-xs text-white w-64"
        />
      </div>

      <div className="space-y-4">
        {matrixProducts.map((p) => {
          const wPrice = Number((p as any).wholesalePriceUSD || Number(p.basePriceUSD) * 0.6);
          return (
            <div key={p.id} className="bg-[#0C0C0F] border border-zinc-800 rounded-xl p-5">
              <div className="flex justify-between items-center pb-3 mb-4 border-b border-zinc-800">
                <div>
                  <span className="text-[11px] font-mono text-amber-400">{p.archetype}</span>
                  <h3 className="font-bold text-white">{p.title}</h3>
                </div>
                <div className="text-right text-xs">
                  <span className="text-zinc-400 block">Wholesale Unit</span>
                  <span className="text-base font-bold text-emerald-400">${wPrice.toFixed(2)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {p.variants.map((v) => (
                  <div key={v.id} className="bg-zinc-950 border border-zinc-800 rounded-lg p-3">
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-bold text-white">{v.sizeLabel}</span>
                      <span className="text-zinc-500">Avail: {v.stockOnHand}</span>
                    </div>
                    <input
                      type="number"
                      min={0}
                      max={v.stockOnHand}
                      value={quantities[v.id] || ''}
                      placeholder="0"
                      onChange={(e) =>
                        setQuantities({ ...quantities, [v.id]: Math.max(0, Number(e.target.value)) })
                      }
                      className="w-full bg-zinc-900 border border-zinc-700 rounded p-1.5 text-xs text-center font-bold text-amber-300"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-[#0C0C0F] border border-amber-500/40 rounded-xl p-5 flex flex-wrap justify-between items-center gap-4">
        <div className="flex gap-6 text-xs">
          <div><span className="text-zinc-500 block">Total Bulk Units</span><span className="text-lg font-bold text-white">{totalUnits}</span></div>
          <div><span className="text-zinc-500 block">Wholesale Total</span><span className="text-lg font-bold text-emerald-400">${estimatedUSD.toLocaleString()}</span></div>
          <div><span className="text-zinc-500 block">50% Deposit Due</span><span className="text-lg font-bold text-amber-400">${(estimatedUSD * 0.5).toLocaleString()}</span></div>
        </div>
        <button
          onClick={submitBulkOrder}
          disabled={submitting || totalUnits === 0}
          className="bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-black font-bold px-6 py-2.5 rounded-lg text-xs uppercase tracking-wider"
        >
          {submitting ? 'Submitting Matrix...' : 'Submit B2B Matrix Order'}
        </button>
      </div>
    </div>
  );
}
