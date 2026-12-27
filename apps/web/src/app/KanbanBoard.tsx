import React from 'react';
import type { OrderRecord } from './types';

const STAGES = ['CONSULTATION', 'PATTERN_DRAFTING', 'CUTTING', 'SEWING_ASSEMBLY', 'FIRST_FITTING', 'EMBROIDERY_FINISHING', 'QUALITY_CONTROL', 'PACKAGING_READY'];

export function KanbanBoard({
  orders,
  onAdvance,
}: {
  orders: OrderRecord[];
  onAdvance: (jobId: string, nextStage: string) => void;
}) {
  const jobs = orders.flatMap((o) =>
    o.items
      .filter((it) => it.productionJob)
      .map((it) => ({
        orderNumber: o.orderNumber,
        archetype: it.archetype,
        job: it.productionJob! as { id?: string; jobTicketCode: string; stage: string },
      })),
  );

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {STAGES.map((stage) => {
        const stageJobs = jobs.filter((j) => j.job.stage === stage);
        const nextIdx = STAGES.indexOf(stage) + 1;
        const nextStage = nextIdx < STAGES.length ? STAGES[nextIdx] : null;

        return (
          <div key={stage} className="bg-zinc-900/70 border border-zinc-800 rounded-xl p-3 flex flex-col">
            <div className="flex justify-between items-center pb-2 mb-3 border-b border-zinc-800">
              <span className="text-[11px] font-bold tracking-wider text-amber-400">{stage.replace('_', ' ')}</span>
              <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded-full text-zinc-300">{stageJobs.length}</span>
            </div>

            <div className="space-y-3">
              {stageJobs.map(({ orderNumber, job }) => (
                <div key={job.jobTicketCode} className="bg-zinc-950 border border-zinc-800 rounded-lg p-3 space-y-2">
                  <p className="font-mono text-xs font-bold text-white">{job.jobTicketCode}</p>
                  <p className="text-[11px] text-zinc-400">Order: {orderNumber}</p>
                  {nextStage && job.id && (
                    <button
                      onClick={() => onAdvance(job.id!, nextStage)}
                      className="w-full mt-2 bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-black border border-amber-500/40 rounded py-1 text-[11px] font-semibold transition"
                    >
                      Move to {nextStage.split('_')[0]} ?
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
