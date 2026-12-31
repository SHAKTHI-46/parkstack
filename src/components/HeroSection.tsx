import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShieldCheck, Sparkles, Zap } from 'lucide-react';
import type { ActiveTransfer, ParkingSlot } from '../types/parking';
import { ParkingTower3D } from './ParkingTower3D';

interface HeroSectionProps {
  slots: ParkingSlot[];
  selectedLevel: number;
  selectedSlotId: string | null;
  activeTransfer: ActiveTransfer | null;
  onStartParking: () => void;
  onExploreTower: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  slots,
  selectedLevel,
  selectedSlotId,
  activeTransfer,
  onStartParking,
  onExploreTower,
}) => {
  return (
    <section
      id="home"
      className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24"
    >
      {/* Ambient emerald & cyan background glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/4 h-96 w-96 rounded-full bg-emerald-500/12 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-20 right-1/6 h-96 w-96 rounded-full bg-cyan-500/12 blur-[130px]"
      />

      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Left Copy */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="lg:col-span-6 space-y-6"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/50 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            <span>Next-Gen Smart City Vertical Mobility</span>
          </div>

          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
            Parking Reimagined.{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Space Optimized.
            </span>
          </h1>

          <p className="max-w-xl text-base text-slate-300 sm:text-lg leading-relaxed">
            ParkStack replaces sprawling concrete ramps with high-density robotic
            multi-level parking towers. Autonomous shuttles park and retrieve your
            vehicle in seconds with zero emissions inside the vault.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-1">
            <button
              type="button"
              onClick={onStartParking}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_28px_rgba(16,185,129,0.4)] transition hover:brightness-110 active:scale-[0.98]"
            >
              <span>Park or Retrieve Now</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onExploreTower}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-slate-900/60 px-6 py-3.5 text-sm font-semibold text-emerald-200 backdrop-blur-md transition hover:border-cyan-400/50 hover:bg-slate-900/90"
            >
              <span>Inspect 3D Tower</span>
            </button>
          </div>

          {/* Commercial highlights */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t border-emerald-500/15">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold uppercase tracking-wider">
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retrieval</span>
              </div>
              <p className="font-display text-xl font-bold text-white">&lt; 45 sec</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-cyan-400 text-xs font-semibold uppercase tracking-wider">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Density</span>
              </div>
              <p className="font-display text-xl font-bold text-white">3.4x Space</p>
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-teal-400 text-xs font-semibold uppercase tracking-wider">
                <span>EV Ready</span>
              </div>
              <p className="font-display text-xl font-bold text-white">15% Eco Off</p>
            </div>
          </div>
        </motion.div>

        {/* Right 3D Tower Showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="lg:col-span-6"
        >
          <div className="glass-panel relative h-[390px] sm:h-[460px] rounded-3xl p-2 neon-emerald-glow">
            <div className="pointer-events-none absolute top-4 left-4 z-10 rounded-full border border-cyan-400/30 bg-slate-950/75 px-3 py-1 text-[11px] font-mono-tech uppercase tracking-wider text-cyan-300 backdrop-blur-md">
              Live Robotic Tower • 5 Levels
            </div>
            <ParkingTower3D
              slots={slots}
              selectedLevel={selectedLevel}
              selectedSlotId={selectedSlotId}
              activeTransfer={activeTransfer}
              variant="hero"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
