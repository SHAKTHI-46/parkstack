export type VehicleType = 'sedan' | 'suv' | 'ev' | 'compact' | 'luxury' | 'pickup';
export type FuelType = 'Electric' | 'Hybrid' | 'Petrol' | 'Diesel';

export interface VehicleDimensions {
  length: number; // meters
  width: number;  // meters
  height: number; // meters
}

export interface CustomerDetails {
  name: string;
  mobile: string;
  email: string;
}

export interface ParkingTimestamps {
  arrivedAt: number;
  parkingStartedAt: number;
  parkedAt: number;
  retrievalRequestedAt?: number;
  retrievedAt?: number;
}

export interface ParkedVehicle {
  plate: string;
  type: VehicleType;
  brand: string;
  model: string;
  weightKg: number;
  dimensions: VehicleDimensions;
  fuelType: FuelType;
  customer: CustomerDetails;
  color: string;
  parkedAt: number; // epoch ms (completion of parking)
  timestamps: ParkingTimestamps;
  parkingOperationMs: number;
}

export type SlotStatus = 'available' | 'occupied' | 'transferring';

export interface ParkingSlot {
  id: string; // e.g., "L1-A1"
  level: number; // 1..5
  wing: 'A' | 'B'; // A = left, B = right
  bay: number; // 1..3
  maxWeightKg: number; // individual platform certified load limit
  maxDimensions: VehicleDimensions;
  status: SlotStatus;
  vehicle: ParkedVehicle | null;
}

export interface LevelWeightMetrics {
  level: number;
  maxCapacityKg: number;
  occupiedWeightKg: number;
  remainingCapacityKg: number;
  utilizationPercent: number;
  status: 'normal' | 'warning' | 'critical';
  occupiedCount: number;
  totalCount: number;
}

export interface BillingConfig {
  baseFee: number;
  hourlyRate: number;
  heavyVehicleSurchargePerHr: number; // applied if > 2200 kg
  evDiscountPercent: number;
}

export interface VehicleRegistrationInput {
  plate: string;
  type: VehicleType;
  brand: string;
  model: string;
  dimensions: VehicleDimensions;
  fuelType: FuelType;
  customer: CustomerDetails;
  sensorWeightHintKg?: number;
}

export interface DetectedLoadReading {
  plate: string;
  weightKg: number;
  status: 'measuring' | 'certified' | 'overload';
  targetSlotId: string;
  reason?: string;
}

export interface WeightValidationResult {
  valid: boolean;
  reason?: string;
  platformLimitOk: boolean;
  levelLimitOk: boolean;
  dimensionsOk: boolean;
  recommendedSlot: ParkingSlot | null;
}

export type TransferMode = 'park' | 'retrieve';

export type TransferPhase =
  | 'entering'
  | 'lifting'
  | 'docking'
  | 'fetching'
  | 'extracting'
  | 'descending'
  | 'exiting';

export interface ActiveTransfer {
  mode: TransferMode;
  phase: TransferPhase;
  plate: string;
  vehicleType: VehicleType;
  vehicleColor: string;
  weightKg: number;
  targetSlotId: string;
  targetLevel: number;
  targetWing: 'A' | 'B';
  targetBay: number;
  startedAt: number;
}

export interface ParkingHistoryEntry {
  id: string;
  action: 'PARKED' | 'RETRIEVED';
  plate: string;
  brandModel: string;
  customerName: string;
  weightKg: number;
  slotId: string;
  level: number;
  vehicleType: VehicleType;
  timestamp: number;
  arrivedAt?: number;
  parkingStartedAt?: number;
  parkedAt?: number;
  retrievalRequestedAt?: number;
  retrievedAt?: number;
  parkingOperationSec?: number;
  retrievalOperationSec?: number;
  customerWaitingSec?: number;
  durationMinutes?: number;
  feePaid?: number;
  paymentStatus: 'Active Accruing' | 'Paid';
}

export interface FeeBreakdown {
  durationMinutes: number;
  formattedDuration: string;
  baseFee: number;
  hourlyRate: number;
  billableHours: number;
  heavySurcharge: number;
  evDiscount: number;
  total: number;
  paymentStatus: 'Active Accruing' | 'Pending Checkout' | 'Paid';
}

export interface SafetyAlert {
  id: string;
  severity: 'warning' | 'critical';
  title: string;
  detail: string;
  timestamp: number;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'error';
  title: string;
  message: string;
}
