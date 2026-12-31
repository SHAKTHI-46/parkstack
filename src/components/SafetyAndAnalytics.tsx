import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Clock,
  DollarSign,
  Play,
  Scale,
  Settings2,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import type {
  BillingConfig,
  LevelWeightMetrics,
  ParkingSlot,
  SafetyAlert,
} from '../types/parking';

interface SafetyAndAnalyticsProps {
  levelMetrics: LevelWeightMetrics[];
  slots: ParkingSlot[];
  selectedLevel: number;
  selectedSlotId: string | null;
  onUpdateLevelCapacity: (level: number, maxKg: number) => void;
  onUpdatePlatformMaxWeight: (slotId: string, maxKg: number) => void;
  billingConfig: BillingConfig;
  onUpdateBillingConfig: (config: BillingConfig) => void;
  emergencyStop: boolean;
  onToggleEmergencyStop: () => void;
  safetyAlerts: SafetyAlert[];
  stats: {
    total: number;
    available: number;
    occupied: number;
    totalTowerWeightKg: number;
    totalTowerCapacityKg: number;
    totalRevenue: number;
    collectedRevenue: number;
    activeAccruingRevenue: number;
    avgDurationMinutes: number;
    dailyEntries: number;
    dailyRetrievals: number;
  };
}

export const SafetyAndAnalytics: React.FC<SafetyAndAnalyticsProps> = ({
  levelMetrics,
  slots,
  selectedLevel,
  selectedSlotId,
  onUpdateLevelCapacity,
  onUpdatePlatformMaxWeight,
  billingConfig,
  onUpdateBillingConfig,
  emergencyStop,
  onToggleEmergencyStop,
  safetyAlerts,
  stats,
}) => {
  const [showConfig, setShowConfig] = useState(false);

  const activeLevel = levelMetrics.find((m) => m.level === selectedLevel) ?? levelMetrics[0];
  const selectedSlot = selectedSlotId
    ? slots.find((s) => s.id === selectedSlotId) ?? null
    : slots.find((s) => s.level === selectedLevel) ?? null;

  const warningLevels = levelMetrics.filter((m) => m.status !== 'normal');
  const systemStatus = emergencyStop
    ? 'EMERGENCY STOP'
    : warningLevels.some((w) => w.status === 'critical')
      ? 'LOAD CRITICAL'
      : warningLevels.length > 0
        ? 'LOAD CAUTION'
        : 'OPERATIONAL';

  return (
    <section
      id="analytics"
      aria-label="Smart Weight Management, Analytics and Safety Monitoring"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-8 space-y-6"
    >
      {/* Top Header + Emergency Stop & Config Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-mono-tech uppercase tracking-[0.2em] text-emerald-400">
            Structural Load &amp; Telemetry
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Weight Management, Analytics &amp; Safety
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setShowConfig((prev) => !prev)}
            aria-expanded={showConfig}
            className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/30 bg-slate-900/75 px-4 py-2.5 text-xs font-semibold text-cyan-200 transition hover:border-cyan-400/60"
          >
            <Settings2 className="h-4 w-4 text-cyan-400" aria-hidden="true" />
            <span>{showConfig ? 'Hide Limits & Rates' : 'Configure Limits & Rates'}</span>
          </button>

          <button
            type="button"
            onClick={onToggleEmergencyStop}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition ${
              emergencyStop
                ? 'bg-emerald-500 text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.5)] hover:brightness-110'
                : 'bg-rose-600 text-white shadow-[0_0_24px_rgba(225,29,72,0.45)] hover:bg-rose-500'
            }`}
          >
            {emergencyStop ? (
              <>
                <Play className="h-4 w-4" aria-hidden="true" />
                <span>Resume System</span>
              </>
            ) : (
              <>
                <AlertOctagon className="h-4 w-4" aria-hidden="true" />
                <span>Emergency Stop</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Configurable Limits & Hourly Rates Drawer */}
      {showConfig && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel-cyan rounded-3xl p-5 sm:p-6 grid grid-cols-1 gap-6 md:grid-cols-2"
        >
          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Weight Capacity Configuration
            </h3>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label htmlFor="cfg-level-cap" className="block text-slate-400 mb-1">
                  Level {activeLevel.level} Max Capacity (kg)
                </label>
                <input
                  id="cfg-level-cap"
                  type="number"
                  step={500}
                  min={3000}
                  max={35000}
                  value={activeLevel.maxCapacityKg}
                  onChange={(e) =>
                    onUpdateLevelCapacity(activeLevel.level, Number(e.target.value) || 3000)
                  }
                  className="w-full rounded-xl border border-cyan-500/30 bg-slate-950/80 px-3 py-2 font-mono-tech text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              {selectedSlot && (
                <div>
                  <label htmlFor="cfg-slot-cap" className="block text-slate-400 mb-1">
                    Platform {selectedSlot.id} Limit (kg)
                  </label>
                  <input
                    id="cfg-slot-cap"
                    type="number"
                    step={100}
                    min={1200}
                    max={5000}
                    value={selectedSlot.maxWeightKg}
                    onChange={(e) =>
                      onUpdatePlatformMaxWeight(
                        selectedSlot.id,
                        Number(e.target.value) || 1200
                      )
                    }
                    className="w-full rounded-xl border border-cyan-500/30 bg-slate-950/80 px-3 py-2 font-mono-tech text-white focus:border-cyan-400 focus:outline-none"
                  />
                </div>
              )}
            </div>
          </div>

          <div className="space-y-3">
            <h3 className="font-display text-sm font-bold text-white uppercase tracking-wider">
              Smart Billing Rate Configuration
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <div>
                <label htmlFor="cfg-base" className="block text-slate-400 mb-1">
                  Base ($)
                </label>
                <input
                  id="cfg-base"
                  type="number"
                  step="0.5"
                  min={0}
                  value={billingConfig.baseFee}
                  onChange={(e) =>
                    onUpdateBillingConfig({
                      ...billingConfig,
                      baseFee: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-xl border border-emerald-500/30 bg-slate-950/80 px-2.5 py-2 font-mono-tech text-white"
                />
              </div>
              <div>
                <label htmlFor="cfg-hourly" className="block text-slate-400 mb-1">
                  Hourly ($/hr)
                </label>
                <input
                  id="cfg-hourly"
                  type="number"
                  step="0.5"
                  min={1}
                  value={billingConfig.hourlyRate}
                  onChange={(e) =>
                    onUpdateBillingConfig({
                      ...billingConfig,
                      hourlyRate: Number(e.target.value) || 1,
                    })
                  }
                  className="w-full rounded-xl border border-emerald-500/30 bg-slate-950/80 px-2.5 py-2 font-mono-tech text-white"
                />
              </div>
              <div>
                <label htmlFor="cfg-heavy" className="block text-slate-400 mb-1">
                  Heavy (+$/hr)
                </label>
                <input
                  id="cfg-heavy"
                  type="number"
                  step="0.5"
                  min={0}
                  value={billingConfig.heavyVehicleSurchargePerHr}
                  onChange={(e) =>
                    onUpdateBillingConfig({
                      ...billingConfig,
                      heavyVehicleSurchargePerHr: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-xl border border-emerald-500/30 bg-slate-950/80 px-2.5 py-2 font-mono-tech text-white"
                />
              </div>
              <div>
                <label htmlFor="cfg-ev" className="block text-slate-400 mb-1">
                  EV Off (%)
                </label>
                <input
                  id="cfg-ev"
                  type="number"
                  step="5"
                  min={0}
                  max={50}
                  value={billingConfig.evDiscountPercent}
                  onChange={(e) =>
                    onUpdateBillingConfig({
                      ...billingConfig,
                      evDiscountPercent: Number(e.target.value) || 0,
                    })
                  }
                  className="w-full rounded-xl border border-emerald-500/30 bg-slate-950/80 px-2.5 py-2 font-mono-tech text-white"
                />
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* 3-Column Bento: Level Weight Management | Dashboard Analytics | Safety Monitoring */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 1. Smart Weight Management per Level */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
              <Scale className="h-5 w-5 text-emerald-400" aria-hidden="true" />
              <span>Level Weight Load</span>
            </h3>
            <span className="font-mono-tech text-xs text-slate-400">
              {stats.totalTowerWeightKg.toLocaleString()} /{' '}
              {stats.totalTowerCapacityKg.toLocaleString()} kg
            </span>
          </div>

          <div className="space-y-3">
            {levelMetrics.map((m) => (
              <div
                key={m.level}
                className="rounded-xl border border-white/5 bg-slate-950/60 p-3 space-y-1.5"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-display font-semibold text-white">
                    Level {m.level}{' '}
                    <span className="font-mono-tech text-[11px] text-slate-400">
                      ({m.occupiedCount}/{m.totalCount} bays)
                    </span>
                  </span>
                  <span
                    className={`font-mono-tech font-semibold ${
                      m.status === 'critical'
                        ? 'text-rose-400'
                        : m.status === 'warning'
                          ? 'text-amber-400'
                          : 'text-emerald-300'
                    }`}
                  >
                    {m.utilizationPercent}% • {m.remainingCapacityKg.toLocaleString()} kg left
                  </span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-slate-900">
                  <motion.div
                    className={`h-full rounded-full ${
                      m.status === 'critical'
                        ? 'bg-rose-500'
                        : m.status === 'warning'
                          ? 'bg-amber-400'
                          : 'bg-gradient-to-r from-emerald-400 to-cyan-400'
                    }`}
                    initial={{ width: 0 }}
                    animate={{ width: `${m.utilizationPercent}%` }}
                    transition={{ duration: 0.5 }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono-tech text-slate-500">
                  <span>Occupied: {m.occupiedWeightKg.toLocaleString()} kg</span>
                  <span>Max: {m.maxCapacityKg.toLocaleString()} kg</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Dashboard Analytics */}
        <div className="glass-panel-cyan rounded-3xl p-6 lg:col-span-4 space-y-4">
          <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-cyan-400" aria-hidden="true" />
            <span>Dashboard Analytics</span>
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-slate-950/65 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <DollarSign className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                <span>Total Revenue</span>
              </div>
              <p className="mt-1 font-display text-2xl font-bold text-emerald-400">
                ${stats.totalRevenue.toFixed(2)}
              </p>
              <p className="mt-0.5 text-[10px] font-mono-tech text-slate-400">
                ${stats.collectedRevenue.toFixed(2)} paid • ${stats.activeAccruingRevenue.toFixed(2)} live
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/65 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Clock className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                <span>Avg Duration</span>
              </div>
              <p className="mt-1 font-display text-2xl font-bold text-white">
                {Math.floor(stats.avgDurationMinutes / 60)}h {stats.avgDurationMinutes % 60}m
              </p>
              <p className="mt-0.5 text-[10px] font-mono-tech text-slate-400">
                Across {stats.occupied} active bays
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/65 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Activity className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                <span>Daily Entries</span>
              </div>
              <p className="mt-1 font-display text-2xl font-bold text-white">
                {stats.dailyEntries}
              </p>
              <p className="mt-0.5 text-[10px] font-mono-tech text-emerald-300">
                +14% vs yesterday
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-slate-950/65 p-3.5">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                <Activity className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                <span>Daily Retrievals</span>
              </div>
              <p className="mt-1 font-display text-2xl font-bold text-white">
                {stats.dailyRetrievals}
              </p>
              <p className="mt-0.5 text-[10px] font-mono-tech text-cyan-300">
                Avg 4.3s dispatch
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-slate-950/60 p-3.5 text-xs flex items-center justify-between">
            <span className="text-slate-300">Platform Availability</span>
            <span className="font-mono-tech font-semibold text-emerald-300">
              {stats.available} Open / {stats.occupied} Occupied ({stats.total} Total)
            </span>
          </div>
        </div>

        {/* 3. Safety Monitoring */}
        <div className="glass-panel rounded-3xl p-6 lg:col-span-3 flex flex-col justify-between space-y-4">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                {emergencyStop ? (
                  <AlertOctagon className="h-5 w-5 text-rose-400" aria-hidden="true" />
                ) : (
                  <ShieldCheck className="h-5 w-5 text-emerald-400" aria-hidden="true" />
                )}
                <span>Safety Monitor</span>
              </h3>
            </div>

            <div
              className={`rounded-2xl border p-3.5 ${
                emergencyStop
                  ? 'border-rose-500/50 bg-rose-950/40'
                  : warningLevels.length > 0
                    ? 'border-amber-500/40 bg-amber-950/30'
                    : 'border-emerald-500/30 bg-emerald-950/30'
              }`}
            >
              <div className="text-[11px] uppercase tracking-wider text-slate-400">
                System Status
              </div>
              <div
                className={`mt-1 font-mono-tech text-sm font-bold ${
                  emergencyStop
                    ? 'text-rose-400'
                    : warningLevels.length > 0
                      ? 'text-amber-300'
                      : 'text-emerald-300'
                }`}
              >
                {systemStatus}
              </div>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {warningLevels.map((wl) => (
                <div
                  key={`wl-${wl.level}`}
                  className="rounded-xl border border-amber-500/30 bg-amber-950/25 p-2.5 text-xs flex items-start gap-2"
                >
                  <AlertTriangle className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-amber-200">
                      Level {wl.level} at {wl.utilizationPercent}% load
                    </p>
                    <p className="text-[11px] text-amber-300/80">
                      {wl.remainingCapacityKg.toLocaleString()} kg remaining
                    </p>
                  </div>
                </div>
              ))}

              {safetyAlerts.slice(0, 3).map((alert) => (
                <div
                  key={alert.id}
                  className={`rounded-xl border p-2.5 text-xs ${
                    alert.severity === 'critical'
                      ? 'border-rose-500/40 bg-rose-950/30 text-rose-200'
                      : 'border-amber-500/35 bg-amber-950/25 text-amber-200'
                  }`}
                >
                  <p className="font-semibold">{alert.title}</p>
                  <p className="text-[11px] opacity-85 mt-0.5">{alert.detail}</p>
                </div>
              ))}

              {warningLevels.length === 0 && safetyAlerts.length === 0 && (
                <div className="rounded-xl border border-white/5 bg-slate-950/50 p-3 text-xs text-slate-400">
                  All structural load sensors and robotic interlocks nominal.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
