import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useParkingSystem } from './hooks/useParkingSystem';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { LiveStats } from './components/LiveStats';
import { ControlDashboard } from './components/ControlDashboard';
import { ParkingTower3D } from './components/ParkingTower3D';
import { SafetyAndAnalytics } from './components/SafetyAndAnalytics';
import { RetrievalAndPayment } from './components/RetrievalAndPayment';
import { HistorySection } from './components/HistorySection';
import type { ParkingSlot } from './types/parking';

export function App() {
  const {
    slots,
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
    parkVehicle,
    retrieveVehicle,
  } = useParkingSystem();

  const [dashboardMode, setDashboardMode] = useState<'park' | 'retrieve'>('park');
  const [retrievalSearchPlate, setRetrievalSearchPlate] = useState<string>(
    () => parkedList[0]?.vehicle.plate ?? ''
  );

  const handleSelectSlot = (slot: ParkingSlot) => {
    setSelectedLevel(slot.level);
    setSelectedSlotId(slot.id);
    if (slot.status === 'occupied' && slot.vehicle) {
      setRetrievalSearchPlate(slot.vehicle.plate);
    }
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-[#030708] text-slate-100 grid-bg">
      <a
        href="#main-content"
        className="skip-link visually-hidden focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:rounded-lg focus:bg-emerald-400 focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-slate-950"
      >
        Skip to main content
      </a>

      <Navbar
        availableSlots={stats.available}
        totalSlots={stats.total}
        onQuickAction={(mode) => setDashboardMode(mode)}
      />

      {/* Animated Toast / Success Notification */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-5 right-5 z-50 flex max-w-sm flex-col gap-2"
      >
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast.id}
              role="status"
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.95 }}
              className={`pointer-events-auto flex items-start gap-3 rounded-2xl border p-4 shadow-2xl backdrop-blur-xl ${
                toast.type === 'success'
                  ? 'border-emerald-400/50 bg-emerald-950/90 text-emerald-100 shadow-[0_0_30px_rgba(16,185,129,0.3)]'
                  : toast.type === 'error'
                    ? 'border-rose-400/50 bg-rose-950/90 text-rose-100'
                    : 'border-cyan-400/50 bg-cyan-950/90 text-cyan-100'
              }`}
            >
              {toast.type === 'success' ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400 mt-0.5" aria-hidden="true" />
              ) : toast.type === 'error' ? (
                <AlertCircle className="h-5 w-5 shrink-0 text-rose-400 mt-0.5" aria-hidden="true" />
              ) : (
                <Info className="h-5 w-5 shrink-0 text-cyan-400 mt-0.5" aria-hidden="true" />
              )}
              <div className="flex-1 text-sm">
                <p className="font-display font-bold">{toast.title}</p>
                <p className="mt-0.5 text-xs opacity-90">{toast.message}</p>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="rounded-lg p-1 opacity-70 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <main id="main-content" tabIndex={-1}>
        <HeroSection
          slots={slots}
          selectedLevel={selectedLevel}
          selectedSlotId={selectedSlotId}
          activeTransfer={activeTransfer}
          onStartParking={() => {
            setDashboardMode('park');
            scrollToSection('dashboard');
          }}
          onExploreTower={() => scrollToSection('visualization')}
        />

        <LiveStats
          total={stats.total}
          available={stats.available}
          occupied={stats.occupied}
          parkedVehicles={stats.parkedVehicles}
          occupancyRate={stats.occupancyRate}
        />

        {/* Control Dashboard + Interactive 3D Tower */}
        <section
          id="dashboard"
          className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6"
        >
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <ControlDashboard
                mode={dashboardMode}
                onModeChange={setDashboardMode}
                slots={slots}
                levelMetrics={levelMetrics}
                selectedLevel={selectedLevel}
                onSelectLevel={setSelectedLevel}
                selectedSlotId={selectedSlotId}
                onSelectSlot={handleSelectSlot}
                activeTransfer={activeTransfer}
                detectedLoad={detectedLoad}
                emergencyStop={emergencyStop}
                onParkVehicle={parkVehicle}
                onRetrieveVehicle={retrieveVehicle}
                onPlateSelectedForRetrieval={setRetrievalSearchPlate}
              />
            </div>

            <div
              id="visualization"
              className="lg:col-span-7 flex flex-col glass-panel-cyan rounded-3xl p-4 sm:p-5"
            >
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-1">
                <div>
                  <h2 className="font-display text-lg font-bold text-white sm:text-xl">
                    Interactive 3D Parking Tower
                  </h2>
                  <p className="text-xs text-slate-400">
                    Real-time robotic lift telemetry, weight load &amp; multi-level bay occupancy
                  </p>
                </div>
                <span className="rounded-full border border-emerald-500/30 bg-emerald-950/50 px-3 py-1 font-mono-tech text-xs text-emerald-300">
                  LEVEL {selectedLevel} FOCUS
                </span>
              </div>

              <div className="flex-1 min-h-[460px] sm:min-h-[560px] rounded-2xl bg-[#020506] border border-white/5">
                <ParkingTower3D
                  slots={slots}
                  selectedLevel={selectedLevel}
                  selectedSlotId={selectedSlotId}
                  activeTransfer={activeTransfer}
                  emergencyStop={emergencyStop}
                  onSelectSlot={handleSelectSlot}
                  variant="interactive"
                />
              </div>
            </div>
          </div>
        </section>

        <SafetyAndAnalytics
          levelMetrics={levelMetrics}
          slots={slots}
          selectedLevel={selectedLevel}
          selectedSlotId={selectedSlotId}
          onUpdateLevelCapacity={updateLevelCapacity}
          onUpdatePlatformMaxWeight={updatePlatformMaxWeight}
          billingConfig={billingConfig}
          onUpdateBillingConfig={setBillingConfig}
          emergencyStop={emergencyStop}
          onToggleEmergencyStop={toggleEmergencyStop}
          safetyAlerts={safetyAlerts}
          stats={stats}
        />

        <RetrievalAndPayment
          parkedList={parkedList}
          searchPlate={retrievalSearchPlate}
          onSearchPlateChange={setRetrievalSearchPlate}
          billingConfig={billingConfig}
          nowTick={nowTick}
          activeTransfer={activeTransfer}
          emergencyStop={emergencyStop}
          onRetrieveVehicle={retrieveVehicle}
        />

        <HistorySection history={history} />
      </main>

      <footer className="border-t border-emerald-500/15 bg-[#020506] py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8 text-xs text-slate-500">
          <p>
            <strong className="text-slate-300">ParkStack</strong> — Intelligent Automated Parking System
          </p>
          <p className="font-mono-tech">
            Smart-City Robotic Tower • 5 Levels • Load-Validated Automated Bays
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
