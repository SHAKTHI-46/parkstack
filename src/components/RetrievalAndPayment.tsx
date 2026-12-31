import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  CreditCard,
  Search,
  CheckCircle2,
  ArrowUpFromLine,
  BatteryCharging,
  ShieldCheck,
  User,
  Scale,
  Phone,
  AlertCircle,
} from 'lucide-react';
import type {
  ActiveTransfer,
  BillingConfig,
  ParkedVehicle,
  ParkingSlot,
} from '../types/parking';
import { calculateParkingFee } from '../hooks/useParkingSystem';

interface RetrievalAndPaymentProps {
  parkedList: (ParkingSlot & { vehicle: ParkedVehicle })[];
  searchPlate: string;
  onSearchPlateChange: (plate: string) => void;
  billingConfig: BillingConfig;
  nowTick: number;
  activeTransfer: ActiveTransfer | null;
  emergencyStop: boolean;
  onRetrieveVehicle: (plate: string) => boolean;
}

function formatTime(ms?: number): string {
  if (!ms) return '—';
  return new Date(ms).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export const RetrievalAndPayment: React.FC<RetrievalAndPaymentProps> = ({
  parkedList,
  searchPlate,
  onSearchPlateChange,
  billingConfig,
  nowTick,
  activeTransfer,
  emergencyStop,
  onRetrieveVehicle,
}) => {
  const [lookupMode, setLookupMode] = useState<'mobile' | 'plate'>('mobile');
  const [mobileInput, setMobileInput] = useState<string>(
    () => parkedList[0]?.vehicle.customer.mobile ?? ''
  );
  const [mobileTouched, setMobileTouched] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'wallet' | 'evpass'>('card');

  const mobileDigits = normalizeDigits(mobileInput);
  const isMobileValid = mobileDigits.length >= 10 && mobileDigits.length <= 15;
  const showMobileError = lookupMode === 'mobile' && mobileTouched && !isMobileValid;

  const matchingVehicles = useMemo(() => {
    if (lookupMode === 'mobile') {
      if (mobileDigits.length < 4) return [];
      return parkedList.filter((s) => {
        const storedDigits = normalizeDigits(s.vehicle.customer.mobile);
        return (
          storedDigits.includes(mobileDigits) ||
          mobileDigits.endsWith(storedDigits.slice(-10))
        );
      });
    }

    const q = searchPlate.trim().toUpperCase();
    if (!q) return parkedList.slice(0, 6);
    return parkedList.filter(
      (s) =>
        s.vehicle.plate.toUpperCase().includes(q) ||
        s.vehicle.customer.name.toUpperCase().includes(q) ||
        s.vehicle.brand.toUpperCase().includes(q)
    );
  }, [lookupMode, mobileDigits, parkedList, searchPlate]);

  const selectedVehicleSlot = useMemo(() => {
    if (lookupMode === 'mobile') {
      if (!isMobileValid || matchingVehicles.length === 0) return null;
      const byPlate = matchingVehicles.find(
        (s) => s.vehicle.plate.toUpperCase() === searchPlate.trim().toUpperCase()
      );
      return byPlate ?? matchingVehicles[0];
    }

    const q = searchPlate.trim().toUpperCase();
    if (!q) return parkedList[0] ?? null;
    return (
      parkedList.find((s) => s.vehicle.plate.toUpperCase() === q) ??
      matchingVehicles[0] ??
      null
    );
  }, [isMobileValid, lookupMode, matchingVehicles, parkedList, searchPlate]);

  const fee = useMemo(() => {
    if (!selectedVehicleSlot) return null;
    return calculateParkingFee(selectedVehicleSlot.vehicle, nowTick, billingConfig);
  }, [selectedVehicleSlot, nowTick, billingConfig]);

  const handleRetrieveClick = () => {
    if (lookupMode === 'mobile') {
      setMobileTouched(true);
      if (!isMobileValid) return;
    }
    if (!selectedVehicleSlot) return;
    onRetrieveVehicle(selectedVehicleSlot.vehicle.plate);
  };

  return (
    <section
      id="retrieval"
      className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12"
    >
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="text-xs font-mono-tech uppercase tracking-[0.2em] text-cyan-400">
            Automated Dispatch &amp; Billing
          </span>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Vehicle Retrieval, Time Tracking &amp; Smart Payment
          </h2>
        </div>
        <p className="text-sm text-slate-400">
          Retrieve your vehicle using your registered mobile number or registration plate.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Vehicle Retrieval Search & Associated Vehicles */}
        <div className="glass-panel rounded-3xl p-6 sm:p-7 lg:col-span-7 space-y-5">
          {/* Lookup Mode Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="tablist"
              aria-label="Vehicle lookup method"
              className="inline-flex rounded-xl bg-slate-950/80 p-1 border border-emerald-500/20"
            >
              <button
                type="button"
                role="tab"
                aria-selected={lookupMode === 'mobile'}
                onClick={() => setLookupMode('mobile')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  lookupMode === 'mobile'
                    ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                <span>By Mobile Number</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={lookupMode === 'plate'}
                onClick={() => setLookupMode('plate')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  lookupMode === 'plate'
                    ? 'bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Search className="h-3.5 w-3.5" aria-hidden="true" />
                <span>By Plate / Name</span>
              </button>
            </div>

            <span className="text-xs font-mono-tech text-slate-400">
              {parkedList.length} vehicles in tower
            </span>
          </div>

          <search>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleRetrieveClick();
              }}
              noValidate
              className="space-y-2.5"
            >
              {lookupMode === 'mobile' ? (
                <div>
                  <label
                    htmlFor="retrieval-mobile"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
                  >
                    Registered Mobile Number <span className="text-emerald-400">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <Phone
                      className="pointer-events-none absolute left-4 h-4 w-4 text-cyan-400"
                      aria-hidden="true"
                    />
                    <input
                      id="retrieval-mobile"
                      type="tel"
                      required
                      value={mobileInput}
                      onChange={(e) => setMobileInput(e.target.value)}
                      onBlur={() => setMobileTouched(true)}
                      placeholder="Enter 10–15 digit mobile (e.g. +1 (415) 890-2311)"
                      autoComplete="tel"
                      aria-invalid={showMobileError}
                      aria-describedby="retrieval-mobile-hint"
                      className="w-full rounded-xl border border-cyan-500/30 bg-slate-950/75 pl-11 pr-4 py-3 font-mono-tech text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                  <p
                    id="retrieval-mobile-hint"
                    className={`mt-1.5 text-xs ${
                      showMobileError ? 'text-rose-400 flex items-center gap-1' : 'text-slate-400'
                    }`}
                  >
                    {showMobileError ? (
                      <>
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        Enter a valid registered mobile number (10–15 digits).
                      </>
                    ) : (
                      'Enter your registered mobile number or pick a sample customer below:'
                    )}
                  </p>
                </div>
              ) : (
                <div>
                  <label
                    htmlFor="retrieval-search"
                    className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
                  >
                    Search Parked Vehicle (Plate, Customer, or Brand)
                  </label>
                  <div className="relative flex items-center">
                    <Search
                      className="pointer-events-none absolute left-4 h-4 w-4 text-emerald-400"
                      aria-hidden="true"
                    />
                    <input
                      id="retrieval-search"
                      type="search"
                      value={searchPlate}
                      onChange={(e) => onSearchPlateChange(e.target.value.toUpperCase())}
                      placeholder="Type plate, customer name, or brand..."
                      autoCorrect="off"
                      spellCheck={false}
                      className="w-full rounded-xl border border-emerald-500/25 bg-slate-950/75 pl-11 pr-4 py-3 font-mono-tech text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
                    />
                  </div>
                </div>
              )}
            </form>
          </search>

          {/* Quick Registered Customer / Parked Vehicle Chips */}
          <div>
            <p className="text-xs font-medium text-slate-400 mb-2">
              {lookupMode === 'mobile'
                ? 'Quick-fill Registered Customer Mobile:'
                : `Currently Parked (${parkedList.length} vehicles)`}
            </p>
            <div className="flex flex-wrap gap-2">
              {parkedList.slice(0, 6).map((item) => {
                const isSelected =
                  lookupMode === 'mobile'
                    ? normalizeDigits(item.vehicle.customer.mobile) === mobileDigits
                    : selectedVehicleSlot?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (lookupMode === 'mobile') {
                        setMobileInput(item.vehicle.customer.mobile);
                        setMobileTouched(true);
                      }
                      onSearchPlateChange(item.vehicle.plate);
                    }}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition ${
                      isSelected
                        ? 'border-cyan-400 bg-cyan-500/15 text-white shadow-[0_0_15px_rgba(34,211,238,0.25)]'
                        : 'border-slate-800 bg-slate-950/60 text-slate-300 hover:border-emerald-500/40'
                    }`}
                  >
                    <span className="font-mono-tech font-semibold">
                      {lookupMode === 'mobile'
                        ? item.vehicle.customer.mobile
                        : item.vehicle.plate}
                    </span>
                    <span className="rounded bg-slate-900 px-1.5 py-0.5 font-mono-tech text-[10px] text-emerald-300">
                      {item.vehicle.plate}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vehicles Associated With Mobile Number (Selectable Cards) */}
          {lookupMode === 'mobile' && isMobileValid && (
            <div className="space-y-2">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Vehicles Associated with {mobileInput} ({matchingVehicles.length})
              </div>
              {matchingVehicles.length === 0 ? (
                <div className="rounded-xl border border-amber-500/30 bg-amber-950/25 p-3.5 text-xs text-amber-200">
                  No parked vehicles found for this mobile number.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {matchingVehicles.map((slotItem) => {
                    const itemFee = calculateParkingFee(
                      slotItem.vehicle,
                      nowTick,
                      billingConfig
                    );
                    const isPicked = selectedVehicleSlot?.id === slotItem.id;
                    return (
                      <button
                        key={slotItem.id}
                        type="button"
                        onClick={() => onSearchPlateChange(slotItem.vehicle.plate)}
                        className={`rounded-2xl border p-3.5 text-left transition ${
                          isPicked
                            ? 'neon-slot-selected border-emerald-400 bg-emerald-500/15'
                            : 'border-slate-800 bg-slate-950/60 hover:border-cyan-400/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-mono-tech text-sm font-bold text-white">
                            {slotItem.vehicle.plate}
                          </span>
                          <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 font-mono-tech text-[11px] font-semibold text-emerald-300">
                            {slotItem.id} • L{slotItem.level}
                          </span>
                        </div>
                        <div className="mt-1 text-xs text-slate-300">
                          {slotItem.vehicle.brand} {slotItem.vehicle.model}
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] font-mono-tech text-cyan-300">
                          <span>Duration: {itemFee.formattedDuration}</span>
                          <span>${itemFee.total.toFixed(2)}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Retrieval Status + Customer + Timestamps */}
          <div className="rounded-2xl border border-emerald-500/20 bg-slate-950/65 p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Retrieval &amp; Telemetry Status
              </span>
              {activeTransfer?.mode === 'retrieve' ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-500/15 border border-cyan-400/40 px-3 py-1 text-xs font-semibold text-cyan-300">
                  <span className="h-2 w-2 rounded-full bg-cyan-400 animate-ping" />
                  Retrieving: {activeTransfer.phase.toUpperCase()}
                </span>
              ) : selectedVehicleSlot ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 px-3 py-1 text-xs font-semibold text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  Ready for Dispatch
                </span>
              ) : (
                <span className="text-xs text-slate-500">Awaiting valid match</span>
              )}
            </div>

            {selectedVehicleSlot ? (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/5">
                  <div>
                    <span className="text-[11px] text-slate-400">Vehicle</span>
                    <p className="font-display text-sm font-bold text-white">
                      {selectedVehicleSlot.vehicle.brand} {selectedVehicleSlot.vehicle.model}
                    </p>
                    <p className="font-mono-tech text-[11px] text-emerald-300">
                      {selectedVehicleSlot.vehicle.plate} • {selectedVehicleSlot.vehicle.fuelType}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400">Platform &amp; Level</span>
                    <p className="font-mono-tech text-sm font-bold text-emerald-300">
                      {selectedVehicleSlot.id} (Level {selectedVehicleSlot.level})
                    </p>
                    <p className="font-mono-tech text-[11px] text-slate-400">
                      Limit {selectedVehicleSlot.maxWeightKg} kg
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                      <Scale className="h-3 w-3 text-cyan-400" aria-hidden="true" /> Detected Load
                    </span>
                    <p className="font-mono-tech text-sm font-bold text-white">
                      {selectedVehicleSlot.vehicle.weightKg} kg
                    </p>
                    <p className="font-mono-tech text-[10px] text-slate-400">
                      {selectedVehicleSlot.vehicle.dimensions.length}×{selectedVehicleSlot.vehicle.dimensions.width}×{selectedVehicleSlot.vehicle.dimensions.height}m
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 inline-flex items-center gap-1">
                      <User className="h-3 w-3 text-emerald-400" aria-hidden="true" /> Customer
                    </span>
                    <p className="text-sm font-semibold text-white truncate">
                      {selectedVehicleSlot.vehicle.customer.name}
                    </p>
                    <p className="text-[10px] text-slate-400 truncate">
                      {selectedVehicleSlot.vehicle.customer.mobile}
                    </p>
                  </div>
                </div>

                {/* Parking Time Tracking Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-white/5 text-[11px]">
                  <div className="rounded-lg bg-slate-900/70 px-2.5 py-2">
                    <span className="text-slate-400 block">Parking Start</span>
                    <strong className="font-mono-tech text-slate-200">
                      {formatTime(selectedVehicleSlot.vehicle.timestamps.parkingStartedAt)}
                    </strong>
                  </div>
                  <div className="rounded-lg bg-slate-900/70 px-2.5 py-2">
                    <span className="text-slate-400 block">Parked Time</span>
                    <strong className="font-mono-tech text-emerald-300">
                      {formatTime(selectedVehicleSlot.vehicle.timestamps.parkedAt)}
                    </strong>
                  </div>
                  <div className="rounded-lg bg-slate-900/70 px-2.5 py-2">
                    <span className="text-slate-400 block">Park Op Time</span>
                    <strong className="font-mono-tech text-cyan-300">
                      {(selectedVehicleSlot.vehicle.parkingOperationMs / 1000).toFixed(1)}s
                    </strong>
                  </div>
                  <div className="rounded-lg bg-slate-900/70 px-2.5 py-2">
                    <span className="text-slate-400 block">Retrieval Request</span>
                    <strong className="font-mono-tech text-slate-200">
                      {activeTransfer?.mode === 'retrieve'
                        ? formatTime(activeTransfer.startedAt)
                        : 'On Confirm'}
                    </strong>
                  </div>
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-400">
                Enter a registered mobile number or select a parked vehicle to view bay coordinates, timestamps, and live charges.
              </p>
            )}
          </div>
        </div>

        {/* Payment Summary & Checkout */}
        <motion.div
          layout
          className="glass-panel-cyan rounded-3xl p-6 sm:p-7 lg:col-span-5 flex flex-col justify-between space-y-6"
        >
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <CreditCard className="h-5 w-5 text-cyan-400" aria-hidden="true" />
                <span>Smart Billing</span>
              </h3>
              <div className="flex items-center gap-1.5">
                {fee && (
                  <span className="rounded-full bg-amber-500/15 border border-amber-400/30 px-2.5 py-0.5 text-[10px] font-mono-tech font-semibold text-amber-300">
                    {fee.paymentStatus}
                  </span>
                )}
                {(selectedVehicleSlot?.vehicle.type === 'ev' ||
                  selectedVehicleSlot?.vehicle.fuelType === 'Electric') && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-300">
                    <BatteryCharging className="h-3 w-3" aria-hidden="true" />
                    {billingConfig.evDiscountPercent}% EV Off
                  </span>
                )}
              </div>
            </div>

            {selectedVehicleSlot && fee ? (
              <div className="space-y-2.5 rounded-2xl border border-white/10 bg-slate-950/65 p-4 text-sm">
                <div className="flex items-center justify-between text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-4 w-4 text-cyan-400" aria-hidden="true" />
                    Parking Duration
                  </span>
                  <strong className="font-mono-tech text-white">
                    {fee.formattedDuration}
                  </strong>
                </div>

                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>Base Robotic Handling</span>
                  <span className="font-mono-tech">${fee.baseFee.toFixed(2)}</span>
                </div>

                <div className="flex items-center justify-between text-slate-400 text-xs">
                  <span>
                    Time Charge ({fee.billableHours}h × ${fee.hourlyRate.toFixed(2)}/hr)
                  </span>
                  <span className="font-mono-tech">
                    ${(fee.billableHours * fee.hourlyRate).toFixed(2)}
                  </span>
                </div>

                {fee.heavySurcharge > 0 && (
                  <div className="flex items-center justify-between text-amber-300 text-xs">
                    <span>Heavy Vehicle Surcharge (&gt;2,200 kg)</span>
                    <span className="font-mono-tech">+${fee.heavySurcharge.toFixed(2)}</span>
                  </div>
                )}

                {fee.evDiscount > 0 && (
                  <div className="flex items-center justify-between text-emerald-400 text-xs">
                    <span>EV Eco Incentive ({billingConfig.evDiscountPercent}%)</span>
                    <span className="font-mono-tech">-${fee.evDiscount.toFixed(2)}</span>
                  </div>
                )}

                <div className="border-t border-white/10 pt-3 flex items-center justify-between">
                  <span className="font-semibold text-white">Final Charges</span>
                  <span className="font-display text-2xl font-bold text-emerald-400">
                    ${fee.total.toFixed(2)}
                  </span>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 p-6 text-center text-sm text-slate-400">
                Enter a valid mobile number or select a vehicle to calculate charges.
              </div>
            )}

            {/* Payment Method Selector */}
            <div>
              <span className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Payment Method
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: 'card', label: 'Smart Card' },
                    { id: 'wallet', label: 'Apple / GPay' },
                    { id: 'evpass', label: 'City EV Pass' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id)}
                    aria-pressed={paymentMethod === m.id}
                    className={`rounded-xl border px-2.5 py-2 text-xs font-medium transition ${
                      paymentMethod === m.id
                        ? 'border-cyan-400 bg-cyan-500/15 text-cyan-200'
                        : 'border-slate-800 bg-slate-950/50 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              disabled={!selectedVehicleSlot || Boolean(activeTransfer) || emergencyStop}
              onClick={handleRetrieveClick}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(34,211,238,0.3)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ArrowUpFromLine className="h-4 w-4" aria-hidden="true" />
              <span>
                {emergencyStop
                  ? 'Emergency Stop Active'
                  : selectedVehicleSlot && fee
                    ? `Confirm Retrieval & Pay $${fee.total.toFixed(2)}`
                    : 'Select a Vehicle to Retrieve'}
              </span>
            </button>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              Encrypted contactless gate release
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
