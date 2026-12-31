import React, { useState } from 'react';
import { Layers, Menu, X, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface NavbarProps {
  availableSlots: number;
  totalSlots: number;
  onQuickAction: (mode: 'park' | 'retrieve') => void;
}

const NAV_LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Park Vehicle', href: '#dashboard' },
  { label: 'Retrieve Vehicle', href: '#retrieval' },
  { label: 'Parking Slots', href: '#visualization' },
  { label: 'History', href: '#history' },
];

export const Navbar: React.FC<NavbarProps> = ({
  availableSlots,
  totalSlots,
  onQuickAction,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-emerald-500/15 bg-[#030708]/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <a
          href="#home"
          className="flex items-center gap-2.5 text-slate-100 transition hover:opacity-90"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/25 via-teal-500/20 to-cyan-500/25 border border-emerald-400/40 shadow-[0_0_20px_rgba(16,185,129,0.28)]">
            <Layers className="h-5 w-5 text-emerald-400" aria-hidden="true" />
          </div>
          <div>
            <span className="font-display text-lg font-bold tracking-tight text-white">
              Park<span className="text-emerald-400">Stack</span>
            </span>
            <span className="hidden sm:block text-[10px] font-mono-tech uppercase tracking-[0.2em] text-cyan-400/80">
              Automated Tower OS
            </span>
          </div>
        </a>

        {/* Desktop Nav */}
        <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => {
                if (link.href === '#dashboard') onQuickAction('park');
                if (link.href === '#retrieval') onQuickAction('retrieve');
              }}
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-slate-300 transition hover:bg-emerald-500/10 hover:text-emerald-300"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Live Telemetry Pill + Mobile Menu Toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-950/40 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
            <Cpu className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            <span className="font-mono-tech">
              {availableSlots}/{totalSlots} FREE
            </span>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-emerald-500/25 bg-slate-900/70 text-slate-200 hover:border-emerald-400/50"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            id="mobile-nav"
            aria-label="Mobile"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden border-t border-emerald-500/15 bg-[#040a0d] md:hidden"
          >
            <ul className="space-y-1 px-4 py-3">
              {NAV_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={() => {
                      setMobileOpen(false);
                      if (link.href === '#dashboard') onQuickAction('park');
                      if (link.href === '#retrieval') onQuickAction('retrieve');
                    }}
                    className="block rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-200 hover:bg-emerald-500/15 hover:text-emerald-300"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
