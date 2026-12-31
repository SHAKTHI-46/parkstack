import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ActiveTransfer,
  BillingConfig,
  CustomerDetails,
  DetectedLoadReading,
  FeeBreakdown,
  FuelType,
  LevelWeightMetrics,
  ParkedVehicle,
  ParkingHistoryEntry,
  ParkingSlot,
  SafetyAlert,
  ToastNotification,
  VehicleDimensions,
  VehicleRegistrationInput,
  VehicleType,
  WeightValidationResult,
} from '../types/parking';

export const TOTAL_LEVELS = 5;
export const BAYS_PER_WING = 3;

export const DEFAULT_LEVEL_CAPACITIES: Record<number, number> = {
  1: 16500,
  2: 15000,
  3: 13500,
  4: 12000,
  5: 10500,
};

export const DEFAULT_BILLING_CONFIG: BillingConfig = {
  baseFee: 2.5,
  hourlyRate: 6.0,
  heavyVehicleSurchargePerHr: 1.5,
  evDiscountPercent: 15,
};

const VEHICLE_COLORS = [
  '#10b981',
  '#06b6d4',
  '#38bdf8',
  '#cbd5e1',
  '#0ea5e9',
  '#2dd4bf',
  '#94a3b8',
];

interface SeedVehicle {
  slotId: string;
  plate: string;
  type: VehicleType;
  brand: string;
  model: string;
  weightKg: number;
  dimensions: VehicleDimensions;
  fuelType: FuelType;
  customer: CustomerDetails;
  color: string;
  minutesAgo: number;
}

const INITIAL_SEEDS: SeedVehicle[] = [
  {
    slotId: 'L1-A1',
    plate: 'EV-9024',
    type: 'ev',
    brand: 'Tesla',
    model: 'Model S Plaid',
    weightKg: 2162,
    dimensions: { length: 5.02, width: 1.98, height: 1.43 },
    fuelType: 'Electric',
    customer: { name: 'Elena Vance', mobile: '+1 (415) 890-2311', email: 'elena.vance@metro.io' },
    color: '#10b981',
    minutesAgo: 42,
  },
  {
    slotId: 'L1-A2',
    plate: 'NYC-4821',
    type: 'sedan',
    brand: 'BMW',
    model: '540i xDrive',
    weightKg: 1845,
    dimensions: { length: 4.96, width: 1.87, height: 1.48 },
    fuelType: 'Hybrid',
    customer: { name: 'Marcus Chen', mobile: '+1 (212) 555-0194', email: 'm.chen@nexus.co' },
    color: '#38bdf8',
    minutesAgo: 135,
  },
  {
    slotId: 'L1-B1',
    plate: 'CAL-771A',
    type: 'suv',
    brand: 'Rivian',
    model: 'R1S Dual',
    weightKg: 2980,
    dimensions: { length: 5.1, width: 2.01, height: 1.87 },
    fuelType: 'Electric',
    customer: { name: 'Aria Patel', mobile: '+1 (310) 442-9820', email: 'aria.p@solaris.dev' },
    color: '#cbd5e1',
    minutesAgo: 88,
  },
  {
    slotId: 'L1-B3',
    plate: 'TX-3190',
    type: 'ev',
    brand: 'Porsche',
    model: 'Taycan 4S',
    weightKg: 2220,
    dimensions: { length: 4.96, width: 1.96, height: 1.38 },
    fuelType: 'Electric',
    customer: { name: 'Liam O’Connor', mobile: '+1 (512) 774-1102', email: 'liam@gridline.org' },
    color: '#2dd4bf',
    minutesAgo: 19,
  },
  {
    slotId: 'L2-A2',
    plate: 'WA-882K',
    type: 'sedan',
    brand: 'Lucid',
    model: 'Air Pure',
    weightKg: 2055,
    dimensions: { length: 4.97, width: 1.94, height: 1.41 },
    fuelType: 'Electric',
    customer: { name: 'Nora Lindqvist', mobile: '+1 (206) 334-8821', email: 'nora@nordic.ai' },
    color: '#0ea5e9',
    minutesAgo: 210,
  },
  {
    slotId: 'L2-A3',
    plate: 'MIA-554',
    type: 'suv',
    brand: 'Range Rover',
    model: 'Velar P400',
    weightKg: 2140,
    dimensions: { length: 4.8, width: 1.93, height: 1.68 },
    fuelType: 'Hybrid',
    customer: { name: 'Carlos Ruiz', mobile: '+1 (305) 901-4432', email: 'carlos.r@bayfront.net' },
    color: '#94a3b8',
    minutesAgo: 64,
  },
  {
    slotId: 'L2-B2',
    plate: 'EV-4410',
    type: 'ev',
    brand: 'Polestar',
    model: '2 Long Range',
    weightKg: 1995,
    dimensions: { length: 4.61, width: 1.86, height: 1.48 },
    fuelType: 'Electric',
    customer: { name: 'Sofia Kim', mobile: '+1 (650) 219-7730', email: 'sofia.kim@evhub.io' },
    color: '#06b6d4',
    minutesAgo: 112,
  },
  {
    slotId: 'L3-A1',
    plate: 'BOS-119X',
    type: 'luxury',
    brand: 'Mercedes',
    model: 'EQS 580',
    weightKg: 2585,
    dimensions: { length: 5.21, width: 1.93, height: 1.51 },
    fuelType: 'Electric',
    customer: { name: 'Dr. Julian Ross', mobile: '+1 (617) 889-3310', email: 'j.ross@beacon.edu' },
    color: '#cbd5e1',
    minutesAgo: 165,
  },
  {
    slotId: 'L3-B1',
    plate: 'CHI-603',
    type: 'suv',
    brand: 'Volvo',
    model: 'XC90 Recharge',
    weightKg: 2320,
    dimensions: { length: 4.95, width: 1.96, height: 1.77 },
    fuelType: 'Hybrid',
    customer: { name: 'Hannah Brooks', mobile: '+1 (312) 440-9123', email: 'hbrooks@lakefront.com' },
    color: '#38bdf8',
    minutesAgo: 275,
  },
  {
    slotId: 'L3-B3',
    plate: 'EV-2088',
    type: 'ev',
    brand: 'Hyundai',
    model: 'Ioniq 6',
    weightKg: 1920,
    dimensions: { length: 4.85, width: 1.88, height: 1.49 },
    fuelType: 'Electric',
    customer: { name: 'Devon Taylor', mobile: '+1 (404) 712-5509', email: 'devon@atltech.io' },
    color: '#10b981',
    minutesAgo: 31,
  },
  {
    slotId: 'L4-A2',
    plate: 'SF-9912',
    type: 'compact',
    brand: 'MINI',
    model: 'Cooper SE',
    weightKg: 1440,
    dimensions: { length: 3.85, width: 1.73, height: 1.43 },
    fuelType: 'Electric',
    customer: { name: 'Maya Lin', mobile: '+1 (415) 602-1198', email: 'maya.lin@bayarea.org' },
    color: '#2dd4bf',
    minutesAgo: 95,
  },
  {
    slotId: 'L4-B2',
    plate: 'DEN-740',
    type: 'suv',
    brand: 'Audi',
    model: 'Q8 e-tron',
    weightKg: 2585,
    dimensions: { length: 4.91, width: 1.94, height: 1.63 },
    fuelType: 'Electric',
    customer: { name: 'Ethan Cole', mobile: '+1 (303) 519-8420', email: 'ethan@alpine.co' },
    color: '#0ea5e9',
    minutesAgo: 52,
  },
  {
    slotId: 'L5-A1',
    plate: 'EV-7731',
    type: 'ev',
    brand: 'Tesla',
    model: 'Model 3',
    weightKg: 1847,
    dimensions: { length: 4.72, width: 1.85, height: 1.44 },
    fuelType: 'Electric',
    customer: { name: 'Zoe Mercer', mobile: '+1 (206) 781-3349', email: 'zoe@mercerlab.com' },
    color: '#06b6d4',
    minutesAgo: 148,
  },
  {
    slotId: 'L5-B1',
    plate: 'AUS-330B',
    type: 'sedan',
    brand: 'Toyota',
    model: 'Camry Hybrid',
    weightKg: 1620,
    dimensions: { length: 4.88, width: 1.84, height: 1.45 },
    fuelType: 'Hybrid',
    customer: { name: 'Noah Bennett', mobile: '+1 (512) 904-6621', email: 'noah.b@lonestar.io' },
    color: '#94a3b8',
    minutesAgo: 24,
  },
];

function getDefaultPlatformMaxWeight(level: number, wing: 'A' | 'B'): number {
  const base = wing === 'A' ? 3400 : 2800;
  return base - (level - 1) * 150;
}

function createInitialSlots(): ParkingSlot[] {
  const now = Date.now();
  const seedMap = new Map(INITIAL_SEEDS.map((s) => [s.slotId, s]));
  const slots: ParkingSlot[] = [];

  for (let level = 1; level <= TOTAL_LEVELS; level++) {
    for (const wing of ['A', 'B'] as const) {
      for (let bay = 1; bay <= BAYS_PER_WING; bay++) {
        const id = `L${level}-${wing}${bay}`;
        const seed = seedMap.get(id);
        const parkedAt = seed ? now - seed.minutesAgo * 60_000 : 0;

        slots.push({
          id,
          level,
          wing,
          bay,
          maxWeightKg: getDefaultPlatformMaxWeight(level, wing),
          maxDimensions: {
            length: wing === 'A' ? 5.6 : 5.2,
            width: 2.25,
            height: level <= 2 ? 2.1 : 1.9,
          },
          status: seed ? 'occupied' : 'available',
          vehicle: seed
            ? {
                plate: seed.plate,
                type: seed.type,
                brand: seed.brand,
                model: seed.model,
                weightKg: seed.weightKg,
                dimensions: seed.dimensions,
                fuelType: seed.fuelType,
                customer: seed.customer,
                color: seed.color,
                parkedAt,
                parkingOperationMs: 3500,
                timestamps: {
                  arrivedAt: parkedAt - 5500,
                  parkingStartedAt: parkedAt - 3500,
                  parkedAt,
                },
              }
            : null,
        });
      }
    }
  }
  return slots;
}

function createInitialHistory(): ParkingHistoryEntry[] {
  const now = Date.now();
  return [
    {
      id: 'hist-init-1',
      action: 'PARKED',
      plate: 'TX-3190',
      brandModel: 'Porsche Taycan 4S',
      customerName: 'Liam O’Connor',
      weightKg: 2220,
      slotId: 'L1-B3',
      level: 1,
      vehicleType: 'ev',
      timestamp: now - 19 * 60_000,
      arrivedAt: now - 19 * 60_000 - 5200,
      parkingStartedAt: now - 19 * 60_000 - 3500,
      parkedAt: now - 19 * 60_000,
      parkingOperationSec: 3.5,
      customerWaitingSec: 5.2,
      paymentStatus: 'Active Accruing',
    },
    {
      id: 'hist-init-2',
      action: 'PARKED',
      plate: 'AUS-330B',
      brandModel: 'Toyota Camry Hybrid',
      customerName: 'Noah Bennett',
      weightKg: 1620,
      slotId: 'L5-B1',
      level: 5,
      vehicleType: 'sedan',
      timestamp: now - 24 * 60_000,
      arrivedAt: now - 24 * 60_000 - 5000,
      parkingStartedAt: now - 24 * 60_000 - 3500,
      parkedAt: now - 24 * 60_000,
      parkingOperationSec: 3.5,
      customerWaitingSec: 5.0,
      paymentStatus: 'Active Accruing',
    },
    {
      id: 'hist-init-3',
      action: 'RETRIEVED',
      plate: 'SEA-104M',
      brandModel: 'Kia EV6 GT',
      customerName: 'Clara Jensen',
      weightKg: 2090,
      slotId: 'L2-B1',
      level: 2,
      vehicleType: 'ev',
      timestamp: now - 28 * 60_000,
      arrivedAt: now - 122 * 60_000,
      parkingStartedAt: now - 122 * 60_000 + 2000,
      parkedAt: now - 122 * 60_000 + 5500,
      retrievalRequestedAt: now - 28 * 60_000 - 4300,
      retrievedAt: now - 28 * 60_000,
      parkingOperationSec: 3.5,
      retrievalOperationSec: 4.3,
      customerWaitingSec: 4.3,
      durationMinutes: 94,
      feePaid: 10.12,
      paymentStatus: 'Paid',
    },
    {
      id: 'hist-init-4',
      action: 'PARKED',
      plate: 'EV-2088',
      brandModel: 'Hyundai Ioniq 6',
      customerName: 'Devon Taylor',
      weightKg: 1920,
      slotId: 'L3-B3',
      level: 3,
      vehicleType: 'ev',
      timestamp: now - 31 * 60_000,
      arrivedAt: now - 31 * 60_000 - 4800,
      parkingStartedAt: now - 31 * 60_000 - 3500,
      parkedAt: now - 31 * 60_000,
      parkingOperationSec: 3.5,
      customerWaitingSec: 4.8,
      paymentStatus: 'Active Accruing',
    },
  ];
}

export function calculateParkingFee(
  vehicle: ParkedVehicle,
  nowMs: number = Date.now(),
  config: BillingConfig = DEFAULT_BILLING_CONFIG,
  isPaid = false
): FeeBreakdown {
  const elapsedMs = Math.max(60_000, nowMs - vehicle.parkedAt);
  const durationMinutes = Math.ceil(elapsedMs / 60_000);
  const hours = Math.floor(durationMinutes / 60);
  const mins = durationMinutes % 60;
  const formattedDuration = hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;

  const billableHours = Math.max(0.25, Number((durationMinutes / 60).toFixed(2)));
  const heavySurcharge =
    vehicle.weightKg > 2200
      ? Number((billableHours * config.heavyVehicleSurchargePerHr).toFixed(2))
      : 0;
  const subtotal = config.baseFee + billableHours * config.hourlyRate + heavySurcharge;
  const isEv = vehicle.type === 'ev' || vehicle.fuelType === 'Electric';
  const evDiscount = isEv
    ? Number((subtotal * (config.evDiscountPercent / 100)).toFixed(2))
    : 0;
  const total = Number(Math.max(config.baseFee, subtotal - evDiscount).toFixed(2));

  return {
    durationMinutes,
    formattedDuration,
    baseFee: config.baseFee,
    hourlyRate: config.hourlyRate,
    billableHours,
    heavySurcharge,
    evDiscount,
    total,
    paymentStatus: isPaid ? 'Paid' : 'Active Accruing',
  };
}

export function useParkingSystem() {
  const [slots, setSlots] = useState<ParkingSlot[]>(createInitialSlots);
  const [levelCapacities, setLevelCapacities] = useState<Record<number, number>>(
    DEFAULT_LEVEL_CAPACITIES
  );
  const [billingConfig, setBillingConfig] = useState<BillingConfig>(DEFAULT_BILLING_CONFIG);
  const [history, setHistory] = useState<ParkingHistoryEntry[]>(createInitialHistory);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [selectedSlotId, setSelectedSlotId] = useState<string | null>(null);
  const [activeTransfer, setActiveTransfer] = useState<ActiveTransfer | null>(null);
  const [detectedLoad, setDetectedLoad] = useState<DetectedLoadReading | null>(null);
  const [emergencyStop, setEmergencyStop] = useState<boolean>(false);
  const [safetyAlerts, setSafetyAlerts] = useState<SafetyAlert[]>([]);
  const [toast, setToast] = useState<ToastNotification | null>(null);
  const [nowTick, setNowTick] = useState<number>(() => Date.now());

  const timersRef = useRef<number[]>([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setNowTick(Date.now());
    }, 10_000);
    return () => {
      window.clearInterval(interval);
      clearTimers();
    };
  }, [clearTimers]);

  const showToast = useCallback(
    (type: ToastNotification['type'], title: string, message: string) => {
      const id = `toast-${Date.now()}`;
      setToast({ id, type, title, message });
      const t = window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 5500);
      timersRef.current.push(t);
    },
    []
  );

  const dismissToast = useCallback(() => setToast(null), []);

  const pushSafetyAlert = useCallback(
    (severity: SafetyAlert['severity'], title: string, detail: string) => {
      setSafetyAlerts((prev) => [
        {
          id: `alert-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          severity,
          title,
          detail,
          timestamp: Date.now(),
        },
        ...prev.slice(0, 9),
      ]);
    },
    []
  );

  const levelMetrics = useMemo<LevelWeightMetrics[]>(() => {
    return Array.from({ length: TOTAL_LEVELS }, (_, idx) => {
      const level = idx + 1;
      const levelSlots = slots.filter((s) => s.level === level);
      const maxCapacityKg = levelCapacities[level] ?? 12000;
      const occupiedWeightKg = levelSlots.reduce(
        (sum, s) => sum + (s.vehicle ? s.vehicle.weightKg : 0),
        0
      );
      const remainingCapacityKg = Math.max(0, maxCapacityKg - occupiedWeightKg);
      const utilizationPercent = Math.min(
        100,
        Math.round((occupiedWeightKg / Math.max(1, maxCapacityKg)) * 100)
      );
      const status: LevelWeightMetrics['status'] =
        utilizationPercent >= 95
          ? 'critical'
          : utilizationPercent >= 78
            ? 'warning'
            : 'normal';

      return {
        level,
        maxCapacityKg,
        occupiedWeightKg,
        remainingCapacityKg,
        utilizationPercent,
        status,
        occupiedCount: levelSlots.filter((s) => s.status === 'occupied').length,
        totalCount: levelSlots.length,
      };
    });
  }, [slots, levelCapacities]);

  const stats = useMemo(() => {
    const total = slots.length;
    const occupied = slots.filter((s) => s.status === 'occupied').length;
    const transferring = slots.filter((s) => s.status === 'transferring').length;
    const available = total - occupied - transferring;
    const occupancyRate = Math.round((occupied / total) * 100);
    const totalTowerWeightKg = levelMetrics.reduce((s, l) => s + l.occupiedWeightKg, 0);
    const totalTowerCapacityKg = levelMetrics.reduce((s, l) => s + l.maxCapacityKg, 0);

    const collectedRevenue = history.reduce((sum, h) => sum + (h.feePaid ?? 0), 0);
    const activeAccruingRevenue = slots.reduce((sum, s) => {
      if (!s.vehicle) return sum;
      return sum + calculateParkingFee(s.vehicle, nowTick, billingConfig).total;
    }, 0);

    const activeDurations = slots
      .filter((s) => s.vehicle !== null)
      .map((s) => Math.max(1, Math.ceil((nowTick - s.vehicle!.parkedAt) / 60_000)));
    const avgDurationMinutes =
      activeDurations.length > 0
        ? Math.round(activeDurations.reduce((a, b) => a + b, 0) / activeDurations.length)
        : 0;

    return {
      total,
      available,
      occupied,
      transferring,
      occupancyRate,
      parkedVehicles: occupied,
      totalTowerWeightKg,
      totalTowerCapacityKg,
      collectedRevenue: Number(collectedRevenue.toFixed(2)),
      activeAccruingRevenue: Number(activeAccruingRevenue.toFixed(2)),
      totalRevenue: Number((collectedRevenue + activeAccruingRevenue).toFixed(2)),
      avgDurationMinutes,
      dailyEntries: history.filter((h) => h.action === 'PARKED').length + 10,
      dailyRetrievals: history.filter((h) => h.action === 'RETRIEVED').length + 6,
    };
  }, [billingConfig, history, levelMetrics, nowTick, slots]);

  const parkedList = useMemo(
    () =>
      slots
        .filter((s): s is ParkingSlot & { vehicle: ParkedVehicle } => s.vehicle !== null)
        .sort((a, b) => b.vehicle.parkedAt - a.vehicle.parkedAt),
    [slots]
  );

  const updateLevelCapacity = useCallback((level: number, maxKg: number) => {
    setLevelCapacities((prev) => ({
      ...prev,
      [level]: Math.max(3000, Math.min(35000, maxKg)),
    }));
  }, []);

  const updatePlatformMaxWeight = useCallback((slotId: string, maxKg: number) => {
    setSlots((prev) =>
      prev.map((s) =>
        s.id === slotId
          ? { ...s, maxWeightKg: Math.max(1200, Math.min(5000, maxKg)) }
          : s
      )
    );
  }, []);

  const validateVehicleForSlot = useCallback(
    (
      weightKg: number,
      dimensions: VehicleDimensions,
      targetSlotId?: string | null
    ): WeightValidationResult => {
      const availableSlots = slots.filter((s) => s.status === 'available');

      const fitsSlot = (slot: ParkingSlot) => {
        const lvl = levelMetrics.find((m) => m.level === slot.level);
        const platformOk = weightKg <= slot.maxWeightKg;
        const levelOk = lvl ? weightKg <= lvl.remainingCapacityKg : true;
        const dimOk =
          dimensions.length <= slot.maxDimensions.length &&
          dimensions.width <= slot.maxDimensions.width &&
          dimensions.height <= slot.maxDimensions.height;
        return { platformOk, levelOk, dimOk, ok: platformOk && levelOk && dimOk };
      };

      const recommendedSlot =
        availableSlots
          .filter((s) => fitsSlot(s).ok)
          .sort((a, b) => {
            if (a.level !== b.level) return a.level - b.level;
            return b.maxWeightKg - a.maxWeightKg;
          })[0] ?? null;

      const candidate =
        (targetSlotId
          ? slots.find((s) => s.id === targetSlotId && s.status === 'available')
          : null) ?? recommendedSlot;

      if (!candidate) {
        return {
          valid: false,
          reason:
            availableSlots.length === 0
              ? 'No available platforms remaining in tower.'
              : `No available platform can safely support ${weightKg} kg & ${dimensions.length}×${dimensions.width}×${dimensions.height}m.`,
          platformLimitOk: false,
          levelLimitOk: false,
          dimensionsOk: false,
          recommendedSlot: null,
        };
      }

      const check = fitsSlot(candidate);
      let reason: string | undefined;
      if (!check.platformOk) {
        reason = `Platform ${candidate.id} certified limit is ${candidate.maxWeightKg} kg (vehicle is ${weightKg} kg).`;
      } else if (!check.levelOk) {
        const lvl = levelMetrics.find((m) => m.level === candidate.level);
        reason = `Level ${candidate.level} remaining load capacity is ${lvl?.remainingCapacityKg ?? 0} kg.`;
      } else if (!check.dimOk) {
        reason = `Vehicle dimensions exceed ${candidate.id} bay envelope (${candidate.maxDimensions.length}×${candidate.maxDimensions.width}×${candidate.maxDimensions.height}m).`;
      }

      return {
        valid: check.ok,
        reason,
        platformLimitOk: check.platformOk,
        levelLimitOk: check.levelOk,
        dimensionsOk: check.dimOk,
        recommendedSlot,
      };
    },
    [levelMetrics, slots]
  );

  const toggleEmergencyStop = useCallback(() => {
    setEmergencyStop((prev) => {
      const next = !prev;
      if (next) {
        clearTimers();
        if (activeTransfer) {
          setSlots((curr) =>
            curr.map((s) => {
              if (s.id !== activeTransfer.targetSlotId) return s;
              return { ...s, status: s.vehicle ? 'occupied' : 'available' };
            })
          );
          setActiveTransfer(null);
        }
        pushSafetyAlert(
          'critical',
          'EMERGENCY STOP ENGAGED',
          'All robotic lift and shuttle actuators have been halted by operator.'
        );
        showToast(
          'error',
          'Emergency Stop Engaged',
          'Robotic tower actuators locked. Release Emergency Stop to resume operations.'
        );
      } else {
        showToast(
          'success',
          'System Resumed',
          'Safety interlocks cleared. Automated tower is operational.'
        );
      }
      return next;
    });
  }, [activeTransfer, clearTimers, pushSafetyAlert, showToast]);

  const parkVehicle = useCallback(
    (input: VehicleRegistrationInput, preferredSlotId?: string | null) => {
      if (emergencyStop) {
        showToast(
          'error',
          'Emergency Stop Active',
          'Release the Emergency Stop before initiating parking operations.'
        );
        return false;
      }

      if (activeTransfer) {
        showToast('info', 'Lift Busy', 'Robotic lift is currently completing a transfer.');
        return false;
      }

      const plate = input.plate.trim().toUpperCase();
      if (plate.length < 3) {
        showToast('error', 'Invalid Registration', 'Enter a valid vehicle plate (at least 3 characters).');
        return false;
      }

      const customerName = input.customer.name.trim();
      const mobileDigits = input.customer.mobile.replace(/\D/g, '');
      if (customerName.length < 2) {
        showToast('error', 'Customer Name Required', 'Please enter the customer full name before parking.');
        return false;
      }
      if (mobileDigits.length < 10 || mobileDigits.length > 15) {
        showToast('error', 'Invalid Mobile Number', 'Please enter a valid 10–15 digit mobile number.');
        return false;
      }

      const duplicate = slots.find((s) => s.vehicle?.plate.toUpperCase() === plate);
      if (duplicate) {
        showToast(
          'error',
          'Already Parked',
          `Vehicle ${plate} is already parked in slot ${duplicate.id}.`
        );
        return false;
      }

      // Automatic lift load-sensor measurement on platform entry
      const categoryBaseWeights: Record<VehicleType, number> = {
        compact: 1420,
        sedan: 1780,
        ev: 2040,
        luxury: 2350,
        suv: 2480,
        pickup: 2890,
      };
      const plateHash = plate.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
      const sensorMeasuredWeightKg =
        input.sensorWeightHintKg ??
        categoryBaseWeights[input.type] + ((plateHash % 9) - 4) * 45;

      const targetSlot =
        (preferredSlotId
          ? slots.find((s) => s.id === preferredSlotId && s.status === 'available')
          : null) ??
        slots
          .filter((s) => s.status === 'available')
          .sort((a, b) => (a.level !== b.level ? a.level - b.level : b.maxWeightKg - a.maxWeightKg))[0] ??
        null;

      if (!targetSlot) {
        showToast('error', 'Tower Full', 'No available automated parking slots remaining.');
        return false;
      }

      const arrivedAt = Date.now();
      const parkingStartedAt = Date.now();
      const vehicleColor =
        VEHICLE_COLORS[Math.floor(Math.random() * VEHICLE_COLORS.length)];

      setSelectedLevel(targetSlot.level);
      setSelectedSlotId(targetSlot.id);
      setDetectedLoad({
        plate,
        weightKg: sensorMeasuredWeightKg,
        status: 'measuring',
        targetSlotId: targetSlot.id,
      });

      setSlots((prev) =>
        prev.map((s) => (s.id === targetSlot.id ? { ...s, status: 'transferring' } : s))
      );

      setActiveTransfer({
        mode: 'park',
        phase: 'entering',
        plate,
        vehicleType: input.type,
        vehicleColor,
        weightKg: sensorMeasuredWeightKg,
        targetSlotId: targetSlot.id,
        targetLevel: targetSlot.level,
        targetWing: targetSlot.wing,
        targetBay: targetSlot.bay,
        startedAt: parkingStartedAt,
      });

      // Phase 1 -> Load sensor completes weight check before lifting
      const t1 = window.setTimeout(() => {
        const validation = validateVehicleForSlot(
          sensorMeasuredWeightKg,
          input.dimensions,
          targetSlot.id
        );

        if (!validation.valid) {
          setDetectedLoad({
            plate,
            weightKg: sensorMeasuredWeightKg,
            status: 'overload',
            targetSlotId: targetSlot.id,
            reason: validation.reason,
          });
          setSlots((prev) =>
            prev.map((s) => (s.id === targetSlot.id ? { ...s, status: 'available' } : s))
          );
          setActiveTransfer(null);
          pushSafetyAlert(
            'warning',
            `Load Sensor Blocked (${plate})`,
            `Detected ${sensorMeasuredWeightKg} kg. ${validation.reason ?? 'Certified load limit exceeded.'}`
          );
          showToast(
            'error',
            `Overload Detected: ${sensorMeasuredWeightKg} kg`,
            validation.reason ?? 'Platform or level safety capacity exceeded. Parking prevented.'
          );
          return;
        }

        setDetectedLoad({
          plate,
          weightKg: sensorMeasuredWeightKg,
          status: 'certified',
          targetSlotId: targetSlot.id,
        });
        setActiveTransfer((prev) => (prev ? { ...prev, phase: 'lifting' } : null));

        const t2 = window.setTimeout(() => {
          setActiveTransfer((prev) => (prev ? { ...prev, phase: 'docking' } : null));
        }, 1200);

        const t3 = window.setTimeout(() => {
          const parkedAt = Date.now();
          const opMs = parkedAt - parkingStartedAt;
          const waitSec = Number(((parkedAt - arrivedAt) / 1000).toFixed(1));
          const opSec = Number((opMs / 1000).toFixed(1));

          setSlots((prev) =>
            prev.map((s) =>
              s.id === targetSlot.id
                ? {
                    ...s,
                    status: 'occupied',
                    vehicle: {
                      plate,
                      type: input.type,
                      brand: input.brand.trim() || 'SmartEV',
                      model: input.model.trim() || 'Sedan',
                      weightKg: sensorMeasuredWeightKg,
                      dimensions: input.dimensions,
                      fuelType: input.fuelType,
                      customer: {
                        name: customerName,
                        mobile: input.customer.mobile.trim(),
                        email: input.customer.email.trim(),
                      },
                      color: vehicleColor,
                      parkedAt,
                      parkingOperationMs: opMs,
                      timestamps: {
                        arrivedAt,
                        parkingStartedAt,
                        parkedAt,
                      },
                    },
                  }
                : s
            )
          );

          setHistory((prev) => [
            {
              id: `hist-${parkedAt}`,
              action: 'PARKED',
              plate,
              brandModel: `${input.brand.trim() || 'SmartEV'} ${input.model.trim() || 'Sedan'}`,
              customerName,
              weightKg: sensorMeasuredWeightKg,
              slotId: targetSlot.id,
              level: targetSlot.level,
              vehicleType: input.type,
              timestamp: parkedAt,
              arrivedAt,
              parkingStartedAt,
              parkedAt,
              parkingOperationSec: opSec,
              customerWaitingSec: waitSec,
              paymentStatus: 'Active Accruing',
            },
            ...prev,
          ]);

          setActiveTransfer(null);
          showToast(
            'success',
            'Vehicle Parked Successfully',
            `${plate} (sensor: ${sensorMeasuredWeightKg} kg) secured in ${targetSlot.id} in ${opSec}s.`
          );
        }, 2300);

        timersRef.current.push(t2, t3);
      }, 1100);

      timersRef.current.push(t1);
      return true;
    },
    [
      activeTransfer,
      emergencyStop,
      pushSafetyAlert,
      showToast,
      slots,
      validateVehicleForSlot,
    ]
  );

  const retrieveVehicle = useCallback(
    (rawPlate: string) => {
      if (emergencyStop) {
        showToast(
          'error',
          'Emergency Stop Active',
          'Release the Emergency Stop before retrieving vehicles.'
        );
        return false;
      }

      if (activeTransfer) {
        showToast('info', 'Lift Busy', 'Robotic lift is currently completing a transfer.');
        return false;
      }

      const plate = rawPlate.trim().toUpperCase();
      const targetSlot = slots.find((s) => s.vehicle?.plate.toUpperCase() === plate);

      if (!targetSlot || !targetSlot.vehicle) {
        showToast(
          'error',
          'Vehicle Not Found',
          `No vehicle matching "${plate || 'empty'}" is currently parked.`
        );
        return false;
      }

      const vehicle = targetSlot.vehicle;
      const retrievalRequestedAt = Date.now();
      const fee = calculateParkingFee(vehicle, retrievalRequestedAt, billingConfig, true);

      setSelectedLevel(targetSlot.level);
      setSelectedSlotId(targetSlot.id);

      setSlots((prev) =>
        prev.map((s) => (s.id === targetSlot.id ? { ...s, status: 'transferring' } : s))
      );

      setActiveTransfer({
        mode: 'retrieve',
        phase: 'fetching',
        plate: vehicle.plate,
        vehicleType: vehicle.type,
        vehicleColor: vehicle.color,
        weightKg: vehicle.weightKg,
        targetSlotId: targetSlot.id,
        targetLevel: targetSlot.level,
        targetWing: targetSlot.wing,
        targetBay: targetSlot.bay,
        startedAt: retrievalRequestedAt,
      });

      const t1 = window.setTimeout(() => {
        setActiveTransfer((prev) => (prev ? { ...prev, phase: 'extracting' } : null));
        setSlots((prev) =>
          prev.map((s) =>
            s.id === targetSlot.id ? { ...s, status: 'available', vehicle: null } : s
          )
        );
      }, 1100);

      const t2 = window.setTimeout(() => {
        setActiveTransfer((prev) => (prev ? { ...prev, phase: 'descending' } : null));
      }, 2100);

      const t3 = window.setTimeout(() => {
        setActiveTransfer((prev) => (prev ? { ...prev, phase: 'exiting' } : null));
      }, 3300);

      const t4 = window.setTimeout(() => {
        const retrievedAt = Date.now();
        const retrievalOpSec = Number(
          ((retrievedAt - retrievalRequestedAt) / 1000).toFixed(1)
        );

        setHistory((prev) => [
          {
            id: `hist-${retrievedAt}`,
            action: 'RETRIEVED',
            plate: vehicle.plate,
            brandModel: `${vehicle.brand} ${vehicle.model}`,
            customerName: vehicle.customer.name,
            weightKg: vehicle.weightKg,
            slotId: targetSlot.id,
            level: targetSlot.level,
            vehicleType: vehicle.type,
            timestamp: retrievedAt,
            arrivedAt: vehicle.timestamps.arrivedAt,
            parkingStartedAt: vehicle.timestamps.parkingStartedAt,
            parkedAt: vehicle.timestamps.parkedAt,
            retrievalRequestedAt,
            retrievedAt,
            parkingOperationSec: Number((vehicle.parkingOperationMs / 1000).toFixed(1)),
            retrievalOperationSec: retrievalOpSec,
            customerWaitingSec: retrievalOpSec,
            durationMinutes: fee.durationMinutes,
            feePaid: fee.total,
            paymentStatus: 'Paid',
          },
          ...prev,
        ]);

        setActiveTransfer(null);
        setSelectedSlotId(null);
        showToast(
          'success',
          'Vehicle Delivered to Exit Bay',
          `${vehicle.plate} retrieved in ${retrievalOpSec}s. Paid $${fee.total.toFixed(2)}.`
        );
      }, 4300);

      timersRef.current.push(t1, t2, t3, t4);
      return true;
    },
    [activeTransfer, billingConfig, emergencyStop, showToast, slots]
  );

  return {
    slots,
    levelCapacities,
    updateLevelCapacity,
    updatePlatformMaxWeight,
    levelMetrics,
    billingConfig,
    setBillingConfig,
    history,
    stats,
    parkedList,
    selectedLevel,
    setSelectedLevel,
    selectedSlotId,
    setSelectedSlotId,
    activeTransfer,
    detectedLoad,
    emergencyStop,
    toggleEmergencyStop,
    safetyAlerts,
    toast,
    dismissToast,
    nowTick,
    validateVehicleForSlot,
    parkVehicle,
    retrieveVehicle,
  };
}
