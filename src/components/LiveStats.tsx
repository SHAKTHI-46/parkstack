import React from 'react';
import { motion } from 'framer-motion';
import { Car, CheckCircle2, Grid3X3, Lock } from 'lucide-react';
import { AnimatedCounter } from './AnimatedCounter';

interface LiveStatsProps {
  total: number;
  available: number;
  occupied: number;
  parkedVehicles: number;
  occupancyRate: number;
}

export const LiveStats: React.FC<LiveStatsProps> = ({
  total,
  available,
  occupied,
  parkedVehicles,
  occupancyRate,
}) => {
  const cards = [
    {
      label: 'Total Parking Slots',
      value: total,
      icon: Grid3X3,
      accent: 'text-cyan-400',
      border: 'border-cyan-500/25',
      bgGlow: 'from-cyan-500/15 to-transparent',
    },
    {
      label: 'Available Slots',
      value: available,
      icon: CheckCircle2,
      accent: 'text-emerald-400',
      border: 'border-emerald-500/30',
      bgGlow: 'from-emerald-500/15 to-transparent',
    },
    {
      label: 'Occupied Slots',
      value: occupied,
      icon: Lock,
      accent: 'text-rose-400',
      border: 'border-rose-500/25',
      bgGlow: 'from-rose-500/15 to-transparent',
    },
    {
      label: 'Currently Parked Vehicles',
      value: parkedVehicles,
      icon: Car,
      accent: 'text-teal-300',
      border: 'border-teal-500/25',
      bgGlow: 'from-teal-500/15 to-transparent',
    },
  ];

  return (
    <section aria-label="Live Parking Statistics" className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-10">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card, idx) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.label}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: idx * 0.06 }}
              className={`glass-panel relative overflow-hidden rounded-2xl p-5 border ${card.border}`}
            >
              <div
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${card.bgGlow} opacity-60`}
              />
              <div className="relative flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    {card.label}
                  </p>
                  <p className="mt-2 font-display text-3xl font-bold text-white">
                    <AnimatedCounter value={card.value} />
                  </p>
                </div>
                <div className="rounded-xl bg-slate-950/70 p-2.5 border border-white/10">
                  <Icon className={`h-5 w-5 ${card.accent}`} aria-hidden="true" />
                </div>
              </div>
              {card.label === 'Occupied Slots' && (
                <div className="relative mt-4">
                  <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                    <span>Tower Utilization</span>
                    <span className="font-mono-tech text-emerald-300">{occupancyRate}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400"
                      initial={{ width: 0 }}
                      animate={{ width: `${occupancyRate}%` }}
                      transition={{ duration: 0.6 }}
                    />
                  </div>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
};
