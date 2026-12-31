import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowDownToLine, ArrowUpFromLine, History as HistoryIcon } from 'lucide-react';
import type { ParkingHistoryEntry } from '../types/parking';

interface HistorySectionProps {
  history: ParkingHistoryEntry[];
}

export const HistorySection: React.FC<HistorySectionProps> = ({ history }) => {
  const [filter, setFilter] = useState<'ALL' | 'PARKED' | 'RETRIEVED'>('ALL');

  const filtered = history.filter((item) =>
    filter === 'ALL' ? true : item.action === filter
  );

  return (
    <section
      id="history"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20 pt-4"
    >
      <div className="glass-panel rounded-3xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 border border-emerald-500/30">
              <HistoryIcon className="h-5 w-5 text-emerald-400" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                Tower Activity &amp; Time-Tracking Log
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Audit log of robotic operation times, customer wait times, and billing status.
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl bg-slate-950/80 p-1 border border-emerald-500/20">
            {(['ALL', 'PARKED', 'RETRIEVED'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filter === tab
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <caption className="visually-hidden">
              Automated parking and vehicle retrieval history log
            </caption>
            <thead>
              <tr className="border-b border-emerald-500/15 text-xs uppercase tracking-wider text-slate-400">
                <th scope="col" className="pb-3 pr-4 font-semibold">
                  Operation
                </th>
                <th scope="col" className="pb-3 pr-4 font-semibold">
                  Vehicle &amp; Customer
                </th>
                <th scope="col" className="pb-3 pr-4 font-semibold">
                  Bay / Weight
                </th>
                <th scope="col" className="pb-3 pr-4 font-semibold">
                  Op / Wait Time
                </th>
                <th scope="col" className="pb-3 pr-4 font-semibold">
                  Billing &amp; Status
                </th>
                <th scope="col" className="pb-3 font-semibold text-right">
                  Completed
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filtered.map((entry) => (
                <motion.tr
                  key={entry.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="hover:bg-emerald-500/5 transition"
                >
                  <td className="py-3.5 pr-4">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        entry.action === 'PARKED'
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                      }`}
                    >
                      {entry.action === 'PARKED' ? (
                        <ArrowDownToLine className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <ArrowUpFromLine className="h-3 w-3" aria-hidden="true" />
                      )}
                      {entry.action}
                    </span>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="font-mono-tech font-semibold text-white">
                      {entry.plate}{' '}
                      <span className="font-sans text-xs font-normal text-slate-400">
                        • {entry.brandModel}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400">{entry.customerName}</div>
                  </td>
                  <td className="py-3.5 pr-4 font-mono-tech text-slate-300">
                    <div>{entry.slotId} (L{entry.level})</div>
                    <div className="text-xs text-slate-400">{entry.weightKg} kg</div>
                  </td>
                  <td className="py-3.5 pr-4 font-mono-tech text-xs text-slate-300">
                    <div>
                      Op:{' '}
                      {entry.action === 'PARKED'
                        ? `${entry.parkingOperationSec ?? 3.5}s`
                        : `${entry.retrievalOperationSec ?? 4.3}s`}
                    </div>
                    <div className="text-cyan-300">
                      Wait: {entry.customerWaitingSec ?? 4.5}s
                    </div>
                  </td>
                  <td className="py-3.5 pr-4">
                    <div className="font-mono-tech text-slate-200">
                      {entry.feePaid !== undefined
                        ? `${entry.durationMinutes}m • $${entry.feePaid.toFixed(2)}`
                        : 'Accruing'}
                    </div>
                    <span
                      className={`inline-block mt-0.5 rounded px-1.5 py-0.5 font-mono-tech text-[10px] ${
                        entry.paymentStatus === 'Paid'
                          ? 'bg-emerald-500/15 text-emerald-300'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {entry.paymentStatus}
                    </span>
                  </td>
                  <td className="py-3.5 text-right text-xs text-slate-400">
                    {new Date(entry.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
};
