'use client';

import React, { useState } from 'react';
import type { OrderRecord, RawMaterial } from './types';

export function ErpTab({
  materials,
  orders,
  clients = [],
  apiUrl = 'http://localhost:4200',
  accessToken,
  onBalanceCollected,
}: {
  materials: RawMaterial[];
  orders: OrderRecord[];
  clients?: any[];
  apiUrl?: string;
  accessToken?: string;
  onBalanceCollected?: (msg: string) => void;
}) {
  const [collectingId, setCollectingId] = useState<string | null>(null);
  const [gateway, setGateway] = useState<'MOMO_DIRECT' | 'CARD_POS' | 'CASH_POS'>('MOMO_DIRECT');

  const settleBalance = async (order: OrderRecord) => {
    setCollectingId(order.id);
    try {
      const res = await fetch(`${apiUrl}/payments/orders/${order.id}/balance`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken || ''}` },
        body: JSON.stringify({ gateway }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Balance settlement failed');
      onBalanceCollected?.(
        `Settled balance of ${order.currency} ${Number(data.collected).toLocaleString()} for ${order.orderNumber} via ${gateway}`,
      );
    } catch (e: unknown) {
      onBalanceCollected?.(`Error: ${e instanceof Error ? e.message : 'Failed'}`);
    } finally {
      setCollectingId(null);
    }
  };

  const openWhatsApp = (order: OrderRecord, paid: number, balanceDue: number) => {
    const client = clients.find((c) => c.id === order.customerId);
    let digits = (client?.phone || '233200000001').replace(/[^0-9]/g, '');
    if (digits.startsWith('0') && digits.length === 10) {
      digits = '233' + digits.slice(1);
    }
    const stageInfo = order.items.find((i) => i.productionJob)?.productionJob?.stage || 'CONFIRMED';
    const receiptUrl = `${apiUrl}/orders/${order.orderNumber}/invoice.pdf`;
    const text = `Hello ${client?.fullName || 'Valued Client'}, greetings from Exotic Africa Clothing Design & Academy (Osu, Accra).\n\nOrder: ${order.orderNumber}\nAtelier Stage: ${stageInfo}\nPaid: ${order.currency} ${paid.toLocaleString()}${balanceDue > 0 ? `\nBalance Due: ${order.currency} ${balanceDue.toLocaleString()}` : ' (Paid in Full)'}\nOfficial Receipt: ${receiptUrl}`;
    window.open(`https://wa.me{digits}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="max-w-6xl mx-auto space-y-8">
      <div>
        <h2 className="text-lg font-bold mb-3">Raw Material &amp; Textile Vault</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {materials.map((m) => (
            <div key={m.id} className="bg-neutral-900 border border-neutral-800 rounded-lg p-4 flex justify-between">
              <div>
                <p className="text-xs text-amber-400 font-mono">{m.code}</p>
                <p className="font-semibold">{m.name}</p>
              </div>
              <p className="text-xl font-bold text-amber-300">
                {Number(m.quantityOnHand).toFixed(1)} {m.unitOfMeasure}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div>
        <div className="flex flex-wrap justify-between items-center gap-3 mb-3">
          <h2 className="text-lg font-bold">Orders, Split Deposits &amp; Atelier Tickets</h2>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-zinc-400">Balance Collection Method:</span>
            <select
              value={gateway}
              onChange={(e) => setGateway(e.target.value as 'MOMO_DIRECT' | 'CARD_POS' | 'CASH_POS')}
              className="bg-zinc-900 border border-zinc-700 rounded px-2.5 py-1.5 text-amber-300 font-semibold"
            >
              <option value="MOMO_DIRECT">MTN / Telecel MoMo</option>
              <option value="CARD_POS">Card Terminal</option>
              <option value="CASH_POS">Showroom Cash</option>
            </select>
          </div>
        </div>

        <div className="space-y-3">
          {orders.map((o) => {
            const total = Number(o.totalAmount || 0);
            const paid = o.amountPaid !== undefined ? Number(o.amountPaid) : total;
            const balanceDue = Math.max(0, total - paid);

            return (
              <div key={o.id} className="bg-neutral-900 border border-neutral-800 rounded-lg p-4">
                <div className="flex flex-wrap justify-between items-center gap-2 border-b border-neutral-800 pb-2 mb-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-amber-400 font-bold">
                      {o.orderNumber} ({o.channel})
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        balanceDue > 0
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-300'
                      }`}
                    >
                      {balanceDue > 0 ? 'PENDING DEPOSIT' : o.status || 'CONFIRMED'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs">
                    <span>
                      Paid: <strong className="text-emerald-400">{o.currency} {paid.toLocaleString()}</strong>
                    </span>
                    {balanceDue > 0 ? (
                      <>
                        <span>
                          Due: <strong className="text-amber-400">{o.currency} {balanceDue.toLocaleString()}</strong>
                        </span>
                        <button
                          onClick={() => settleBalance(o)}
                          disabled={collectingId === o.id}
                          className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-3 py-1 rounded text-[11px] uppercase tracking-wider"
                        >
                          {collectingId === o.id ? 'Settling...' : 'Collect Balance'}
                        </button>
                      </>
                    ) : (
                      <span className="font-bold text-white">
                        {o.currency} {total.toLocaleString()}
                      </span>
                    )}
                    <button
                      onClick={() => openWhatsApp(o, paid, balanceDue)}
                      className="bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 font-semibold px-2.5 py-1 rounded text-[11px]"
                    >
                      WhatsApp Client
                    </button>
                  </div>
                </div>

                {o.items.map((it) => (
                  <div key={it.id} className="flex justify-between text-sm text-neutral-300 py-1">
                    <span>
                      {it.archetype} × {it.quantity}
                    </span>
                    <span className="text-xs font-mono text-amber-300">
                      {it.productionJob ? `${it.productionJob.jobTicketCode} • ${it.productionJob.stage}` : 'Instant Stock'}
                    </span>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

