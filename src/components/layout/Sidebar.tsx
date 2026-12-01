import React from 'react';
import {
  Activity,
  Bot,
  FileBarChart2,
  LayoutDashboard,
  Map,
  Navigation,
  ScanSearch,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';
import { PageId } from '../../types/disaster';
import { DemoDataBadge } from '../ui/SeverityBadge';

interface NavItem {
  id: PageId;
  label: string;
  subtitle: string;
  icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', subtitle: 'Command KPIs & Trends', icon: LayoutDashboard },
  { id: 'map', label: 'Disaster Map', subtitle: 'GIS Zones & Facilities', icon: Map },
  { id: 'image-analysis', label: 'Image Analysis', subtitle: 'Satellite & Drone CV', icon: ScanSearch },
  { id: 'agents', label: 'AI Agent Center', subtitle: '5-Agent Orchestration', icon: Bot },
  { id: 'rescue-planning', label: 'Rescue Planning', subtitle: 'Dispatch & Routing', icon: Navigation },
  { id: 'reports', label: 'Reports', subtitle: 'CSV & GeoJSON Export', icon: FileBarChart2 },
];

export const Sidebar: React.FC<{
  mobileOpen: boolean;
  onCloseMobile: () => void;
}> = ({ mobileOpen, onCloseMobile }) => {
  const { activePage, setActivePage, metrics, isPipelineRunning } = useDisaster();

  const handleSelect = (id: PageId) => {
    setActivePage(id);
    onCloseMobile();
  };

  const navContent = (
    <div className="flex h-full flex-col border-r border-navy-700/80 bg-navy-900">
      {/* Brand Header */}
      <div className="flex items-center justify-between border-b border-navy-700/80 px-5 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500/25 to-sky-500/20 ring-1 ring-teal-400/40">
            <ShieldAlert className="h-5 w-5 text-teal-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white">ResQ AI</span>
              <span className="rounded bg-teal-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-teal-300">
                v1.0
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Disaster Command Center</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-navy-800 hover:text-white lg:hidden"
          aria-label="Close navigation menu"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1.5 overflow-y-auto px-3 py-4" aria-label="Primary navigation">
        <div className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          Operations Modules
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelect(item.id)}
              className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all ${
                isActive
                  ? 'bg-gradient-to-r from-teal-500/20 via-sky-500/10 to-transparent text-white ring-1 ring-teal-400/40'
                  : 'text-slate-400 hover:bg-navy-800/80 hover:text-slate-100'
              }`}
            >
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  isActive
                    ? 'bg-teal-500/20 text-teal-300'
                    : 'bg-navy-850 text-slate-400 group-hover:text-sky-300'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="truncate text-sm font-semibold">{item.label}</span>
                  {item.id === 'agents' && isPipelineRunning && (
                    <span className="h-2 w-2 animate-ping rounded-full bg-teal-400" />
                  )}
                  {item.id === 'rescue-planning' && (
                    <span className="rounded-full bg-navy-800 px-1.5 py-0.5 font-mono text-[10px] text-teal-300">
                      {metrics.availableRescueTeams}
                    </span>
                  )}
                </div>
                <p className="truncate text-[11px] text-slate-500 group-hover:text-slate-400">
                  {item.subtitle}
                </p>
              </div>
            </button>
          );
        })}
      </nav>

      {/* Bottom Command Status Card */}
      <div className="border-t border-navy-700/80 p-4">
        <div className="rounded-xl border border-navy-700 bg-navy-950/70 p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Activity className="h-3.5 w-3.5 text-teal-400" />
              Prototype Telemetry
            </span>
            <DemoDataBadge />
          </div>
          <p className="text-[11px] leading-relaxed text-slate-400">
            All maps, detections, and agent scores use simulated{' '}
            <span className="font-semibold text-orange-300">DEMO DATA</span>. Ready for live CV &amp;
            GIS API wiring.
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop fixed sidebar */}
      <aside className="hidden w-72 shrink-0 lg:block">{navContent}</aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw]">{navContent}</aside>
        </div>
      )}
    </>
  );
};
