import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowDownToLine,
  ArrowUpFromLine,
  Check,
  CheckCircle2,
  Layers,
  Loader2,
  Radio,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import type {
  ActiveTransfer,
  DetectedLoadReading,
  FuelType,
  LevelWeightMetrics,
  ParkingSlot,
  VehicleDimensions,
  VehicleRegistrationInput,
  VehicleType,
} from '../types/parking';

interface ControlDashboardProps {
  mode: 'park' | 'retrieve';
  onModeChange: (mode: 'park' | 'retrieve') => void;
  slots: ParkingSlot[];
  levelMetrics: LevelWeightMetrics[];
  selectedLevel: number;
  onSelectLevel: (level: number) => void;
  selectedSlotId: string | null;
  onSelectSlot: (slot: ParkingSlot) => void;
  activeTransfer: ActiveTransfer | null;
  detectedLoad: DetectedLoadReading | null;
  emergencyStop: boolean;
  onParkVehicle: (input: VehicleRegistrationInput, preferredSlotId?: string | null) => boolean;
  onRetrieveVehicle: (plate: string) => boolean;
  onPlateSelectedForRetrieval: (plate: string) => void;
}

interface VehiclePreset {
  label: string;
  plate: string;
  brand: string;
  model: string;
  type: VehicleType;
  dimensions: VehicleDimensions;
  fuelType: FuelType;
  sensorWeightHintKg?: number;
}

const VEHICLE_PRESETS: VehiclePreset[] = [
  {
    label: 'Tesla Model 3',
    plate: 'EV-5020',
    brand: 'Tesla',
    model: 'Model 3',
    type: 'ev',
    dimensions: { length: 4.72, width: 1.85, height: 1.44 },
    fuelType: 'Electric',
    sensorWeightHintKg: 1847,
  },
  {
    label: 'Rivian R1S',
    plate: 'RIV-884',
    brand: 'Rivian',
    model: 'R1S Dual',
    type: 'suv',
    dimensions: { length: 5.1, width: 2.01, height: 1.87 },
    fuelType: 'Electric',
    sensorWeightHintKg: 2980,
  },
  {
    label: 'Heavy Pickup (Overload Test)',
    plate: 'HD-990X',
    brand: 'GMC',
    model: 'Hummer EV',
    type: 'pickup',
    dimensions: { length: 5.51, width: 2.2, height: 2.01 },
    fuelType: 'Electric',
    sensorWeightHintKg: 4110,
  },
];

export const ControlDashboard: React.FC<ControlDashboardProps> = ({
  mode,
  onModeChange,
  slots,
  levelMetrics,
  selectedLevel,
  onSelectLevel,
  selectedSlotId,
  onSelectSlot,
  activeTransfer,
  detectedLoad,
  emergencyStop,
  onParkVehicle,
  onRetrieveVehicle,
  onPlateSelectedForRetrieval,
}) => {
  const [plateInput, setPlateInput] = useState('');
  const [customerName, setCustomerName] = useState('Alex Mercer');
  const [customerMobile, setCustomerMobile] = useState('+1 (415) 555-0148');
  const [customerEmail, setCustomerEmail] = useState('alex.mercer@smartcity.io');

  const [brand, setBrand] = useState('Tesla');
  const [model, setModel] = useState('Model 3');
  const [vehicleType, setVehicleType] = useState<VehicleType>('ev');
  const [fuelType, setFuelType] = useState<FuelType>('Electric');
  const [dimLength, setDimLength] = useState<number>(4.72);
  const [dimWidth, setDimWidth] = useState<number>(1.85);
  const [dimHeight, setDimHeight] = useState<number>(1.44);
  const [sensorHintKg, setSensorHintKg] = useState<number | undefined>(undefined);
  const [touched, setTouched] = useState(false);

  const levelSlots = useMemo(
    () => slots.filter((s) => s.level === selectedLevel),
    [slots, selectedLevel]
  );

  const activeLevelMetric = useMemo(
    () => levelMetrics.find((m) => m.level === selectedLevel) ?? levelMetrics[0],
    [levelMetrics, selectedLevel]
  );

  const selectedSlot = useMemo(
    () => (selectedSlotId ? slots.find((s) => s.id === selectedSlotId) ?? null : null),
    [slots, selectedSlotId]
  );

  const normalizedPlate = plateInput.trim().toUpperCase();
  const isPlateValid = normalizedPlate.length >= 3;
  const isNameValid = customerName.trim().length >= 2;
  const mobileDigits = customerMobile.replace(/\D/g, '');
  const isMobileValid = mobileDigits.length >= 10 && mobileDigits.length <= 15;

  const showPlateError = touched && !isPlateValid;
  const showNameError = touched && mode === 'park' && !isNameValid;
  const showMobileError = touched && mode === 'park' && !isMobileValid;

  const applyPreset = (p: VehiclePreset) => {
    setPlateInput(p.plate);
    setBrand(p.brand);
    setModel(p.model);
    setVehicleType(p.type);
    setFuelType(p.fuelType);
    setDimLength(p.dimensions.length);
    setDimWidth(p.dimensions.width);
    setDimHeight(p.dimensions.height);
    setSensorHintKg(p.sensorWeightHintKg);
    setTouched(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);

    if (mode === 'park') {
      if (!isPlateValid || !isNameValid || !isMobileValid) return;

      const ok = onParkVehicle(
        {
          plate: normalizedPlate,
          type: vehicleType,
          brand,
          model,
          dimensions: { length: dimLength, width: dimWidth, height: dimHeight },
          fuelType,
          customer: {
            name: customerName,
            mobile: customerMobile,
            email: customerEmail,
          },
          sensorWeightHintKg: sensorHintKg,
        },
        selectedSlotId
      );
      if (ok) {
        setPlateInput('');
        setSensorHintKg(undefined);
        setTouched(false);
      }
    } else {
      if (!isPlateValid) return;
      // Allow retrieval by either plate OR registered mobile digits in ControlDashboard Retrieve mode
      const inputDigits = plateInput.replace(/\D/g, '');
      const matchedByMobile =
        inputDigits.length >= 10
          ? slots.find(
              (s) =>
                s.vehicle &&
                s.vehicle.customer.mobile.replace(/\D/g, '').includes(inputDigits)
            )
          : undefined;
      const plateToRetrieve = matchedByMobile?.vehicle?.plate ?? normalizedPlate;
      onPlateSelectedForRetrieval(plateToRetrieve);
      const ok = onRetrieveVehicle(plateToRetrieve);
      if (ok) {
        setPlateInput('');
        setTouched(false);
      }
    }
  };

  return (
    <div className="glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
            Parking Control Dashboard
          </h2>
          <p className="text-xs sm:text-sm text-slate-400">
            Customer registration &amp; automatic lift load-sensor dispatch.
          </p>
        </div>

        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Operation mode"
          className="inline-flex rounded-xl bg-slate-950/80 p-1 border border-emerald-500/20"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'park'}
            onClick={() => onModeChange('park')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              mode === 'park'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-[0_0_15px_rgba(16,185,129,0.4)]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <ArrowDownToLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Park</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'retrieve'}
            onClick={() => onModeChange('retrieve')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
              mode === 'retrieve'
                ? 'bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 shadow-[0_0_15px_rgba(34,211,238,0.4)]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <ArrowUpFromLine className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Retrieve</span>
          </button>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {/* Registration Plate */}
        <div>
          <label
            htmlFor="vehicle-plate-input"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5"
          >
            Vehicle Registration Number <span className="text-emerald-400">*</span>
          </label>
          <input
            id="vehicle-plate-input"
            name="plate"
            type="text"
            required
            value={plateInput}
            onChange={(e) => {
              setPlateInput(e.target.value.toUpperCase());
              setSensorHintKg(undefined);
            }}
            onBlur={() => setTouched(true)}
            placeholder={mode === 'park' ? 'e.g. EV-5020' : 'e.g. NYC-4821'}
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            aria-invalid={showPlateError}
            aria-describedby="plate-hint"
            className="w-full rounded-xl border border-emerald-500/25 bg-slate-950/75 px-4 py-2.5 font-mono-tech text-base font-semibold tracking-wider text-white placeholder:text-slate-500 transition focus:border-emerald-400 focus:outline-none"
          />
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <p
              id="plate-hint"
              className={`text-[11px] ${showPlateError ? 'text-rose-400' : 'text-slate-400'}`}
            >
              {showPlateError
                ? 'Enter at least 3 characters for registration.'
                : mode === 'park'
                  ? 'Quick-fill test vehicle:'
                  : 'Enter a parked plate or click an occupied slot:'}
            </p>
            {mode === 'park' && (
              <div className="flex flex-wrap gap-1">
                {VEHICLE_PRESETS.map((preset) => (
                  <button
                    key={preset.plate}
                    type="button"
                    onClick={() => applyPreset(preset)}
                    className="rounded-md border border-emerald-500/25 bg-emerald-950/40 px-2 py-0.5 text-[10px] font-medium text-emerald-300 hover:border-emerald-400/60"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Park Mode: Required Customer Details + Vehicle Specs + Automatic Load Sensor */}
        {mode === 'park' && (
          <div className="space-y-3">
            {/* Required Customer Registration */}
            <div className="rounded-2xl border border-cyan-500/25 bg-slate-950/60 p-3.5 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-cyan-300">
                Customer Registration (Required)
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div>
                  <label htmlFor="cust-name" className="block text-[11px] text-slate-300 mb-1">
                    Full Name <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    id="cust-name"
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    onBlur={() => setTouched(true)}
                    autoComplete="name"
                    aria-invalid={showNameError}
                    placeholder="Enter full name"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  />
                  {showNameError && (
                    <p className="mt-1 text-[10px] text-rose-400">
                      Customer full name is required.
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor="cust-mobile" className="block text-[11px] text-slate-300 mb-1">
                    Mobile Number <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    id="cust-mobile"
                    type="tel"
                    required
                    value={customerMobile}
                    onChange={(e) => setCustomerMobile(e.target.value)}
                    onBlur={() => setTouched(true)}
                    autoComplete="tel"
                    aria-invalid={showMobileError}
                    placeholder="+1 (415) 555-0148"
                    className="w-full rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-2 text-white focus:border-cyan-400 focus:outline-none"
                  />
                  {showMobileError && (
                    <p className="mt-1 text-[10px] text-rose-400">
                      Enter a valid 10–15 digit mobile number.
                    </p>
                  )}
                </div>
              </div>
              <div className="text-xs">
                <label htmlFor="cust-email" className="block text-[11px] text-slate-400 mb-1">
                  Email (for digital receipt)
                </label>
                <input
                  id="cust-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  autoComplete="email"
                  className="w-full rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            {/* Vehicle Specs (No manual weight input!) */}
            <div className="rounded-2xl border border-emerald-500/20 bg-slate-950/55 p-3.5 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                Vehicle Details
              </div>
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div>
                  <label htmlFor="veh-brand" className="block text-[11px] text-slate-400 mb-1">
                    Brand
                  </label>
                  <input
                    id="veh-brand"
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="veh-model" className="block text-[11px] text-slate-400 mb-1">
                    Model
                  </label>
                  <input
                    id="veh-model"
                    type="text"
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-white focus:border-emerald-400 focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="veh-category" className="block text-[11px] text-slate-400 mb-1">
                    Category
                  </label>
                  <select
                    id="veh-category"
                    value={vehicleType}
                    onChange={(e) => {
                      setVehicleType(e.target.value as VehicleType);
                      setSensorHintKg(undefined);
                    }}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-white focus:border-emerald-400 focus:outline-none"
                  >
                    <option value="ev">EV (15% Eco Off)</option>
                    <option value="sedan">Sedan</option>
                    <option value="suv">SUV</option>
                    <option value="compact">Compact</option>
                    <option value="luxury">Luxury</option>
                    <option value="pickup">Pickup</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="veh-fuel" className="block text-[11px] text-slate-400 mb-1">
                    Fuel Type
                  </label>
                  <select
                    id="veh-fuel"
                    value={fuelType}
                    onChange={(e) => setFuelType(e.target.value as FuelType)}
                    className="w-full rounded-lg border border-slate-800 bg-slate-900/80 px-2.5 py-1.5 text-white focus:border-emerald-400 focus:outline-none"
                  >
                    <option value="Electric">Electric</option>
                    <option value="Hybrid">Hybrid</option>
                    <option value="Petrol">Petrol</option>
                    <option value="Diesel">Diesel</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Automatic Lift Load Sensor Status */}
            <div
              className={`rounded-xl border px-3 py-2.5 text-xs flex items-start gap-2.5 ${
                detectedLoad?.status === 'overload'
                  ? 'border-rose-500/50 bg-rose-950/45 text-rose-200'
                  : detectedLoad?.status === 'certified'
                    ? 'border-emerald-500/40 bg-emerald-950/40 text-emerald-200'
                    : 'border-cyan-500/30 bg-cyan-950/30 text-cyan-200'
              }`}
            >
              {detectedLoad?.status === 'overload' ? (
                <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
              ) : detectedLoad?.status === 'certified' ? (
                <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <Radio className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                {detectedLoad ? (
                  <>
                    <div className="font-semibold">
                      Load Sensor ({detectedLoad.plate}):{' '}
                      <span className="font-mono-tech">{detectedLoad.weightKg} kg</span>{' '}
                      —{' '}
                      {detectedLoad.status === 'measuring'
                        ? 'Weighing on entry platform...'
                        : detectedLoad.status === 'certified'
                          ? `Certified for ${detectedLoad.targetSlotId}`
                          : 'OVERLOAD BLOCKED'}
                    </div>
                    {detectedLoad.reason && (
                      <p className="text-[11px] opacity-90 mt-0.5">{detectedLoad.reason}</p>
                    )}
                  </>
                ) : (
                  <span>
                    <strong>Auto Load Sensor Ready:</strong> Robotic lift automatically measures vehicle weight on entry and blocks overloaded bays.
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Level Selector with Weight Utilization */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Layers className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              Parking Levels &amp; Load
            </span>
            <span className="text-[11px] font-mono-tech text-slate-400">
              L{selectedLevel}: {activeLevelMetric.occupiedWeightKg.toLocaleString()} /{' '}
              {activeLevelMetric.maxCapacityKg.toLocaleString()} kg ({activeLevelMetric.utilizationPercent}%)
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {levelMetrics.map((m) => {
              const active = selectedLevel === m.level;
              const free = m.totalCount - m.occupiedCount;
              return (
                <button
                  key={m.level}
                  type="button"
                  onClick={() => onSelectLevel(m.level)}
                  className={`rounded-xl border px-2 py-2 text-center transition ${
                    active
                      ? 'border-cyan-400 bg-cyan-500/15 text-white shadow-[0_0_16px_rgba(34,211,238,0.25)]'
                      : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-emerald-500/35'
                  }`}
                >
                  <div className="font-display text-sm font-bold">L{m.level}</div>
                  <div className="font-mono-tech text-[10px] text-emerald-300">
                    {free}/{m.totalCount} free
                  </div>
                  <div
                    className={`font-mono-tech text-[9px] mt-0.5 ${
                      m.status === 'critical'
                        ? 'text-rose-400'
                        : m.status === 'warning'
                          ? 'text-amber-400'
                          : 'text-slate-400'
                    }`}
                  >
                    {m.utilizationPercent}% wt
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Slot Grid for Selected Level */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Level {selectedLevel} Platforms
            </span>
            {selectedSlot && (
              <span className="text-[11px] font-mono-tech text-cyan-300">
                {selectedSlot.id} Limit: {selectedSlot.maxWeightKg} kg
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2">
            {levelSlots.map((slot) => {
              const isSelected = slot.id === selectedSlotId;
              const isAvailable = slot.status === 'available';
              const isOccupied = slot.status === 'occupied';
              const isTransferring = slot.status === 'transferring';

              return (
                <motion.button
                  key={slot.id}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    onSelectSlot(slot);
                    if (isOccupied && slot.vehicle) {
                      onPlateSelectedForRetrieval(slot.vehicle.plate);
                      if (mode === 'retrieve') {
                        setPlateInput(slot.vehicle.plate);
                      }
                    }
                  }}
                  className={`relative rounded-xl border p-2.5 text-left transition ${
                    isSelected
                      ? 'neon-slot-selected border-emerald-400 bg-emerald-500/15'
                      : isAvailable
                        ? 'border-emerald-500/30 bg-emerald-950/25 hover:border-emerald-400/70'
                        : isOccupied
                          ? 'border-rose-500/35 bg-rose-950/25 hover:border-rose-400/70'
                          : 'border-cyan-400/60 bg-cyan-950/35 animate-pulse'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs font-semibold text-white">
                      {slot.id}
                    </span>
                    <span
                      className={`h-2 w-2 rounded-full ${
                        isTransferring
                          ? 'bg-cyan-400'
                          : isAvailable
                            ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                            : 'bg-rose-500 shadow-[0_0_8px_#f43f5e]'
                      }`}
                    />
                  </div>
                  <div className="mt-1 truncate font-mono-tech text-[10px] text-slate-300">
                    {isTransferring
                      ? 'Weighing/Moving...'
                      : slot.vehicle
                        ? `${slot.vehicle.plate} • ${slot.vehicle.weightKg}kg`
                        : `Max ${slot.maxWeightKg}kg`}
                  </div>
                </motion.button>
              );
            })}
          </div>
        </div>

        {/* Confirm Button */}
        <button
          type="submit"
          disabled={Boolean(activeTransfer) || emergencyStop}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 px-5 py-3.5 text-sm font-bold text-slate-950 shadow-[0_0_24px_rgba(16,185,129,0.35)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {emergencyStop ? (
            <>
              <ShieldAlert className="h-4 w-4" aria-hidden="true" />
              <span>Emergency Stop Active — Controls Locked</span>
            </>
          ) : activeTransfer ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>
                {activeTransfer.phase === 'entering'
                  ? `Load Sensor Measuring ${activeTransfer.plate}...`
                  : `Robotic Lift Active (${activeTransfer.phase.toUpperCase()})...`}
              </span>
            </>
          ) : mode === 'park' ? (
            <>
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Confirm Parking &amp; Auto-Weigh</span>
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Confirm Vehicle Retrieval</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
