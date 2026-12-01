import React from 'react';
import { Menu, Play, Radio, RotateCcw } from 'lucide-react';
import { useDisaster } from '../../context/DisasterContext';
import { PageId } from '../../types/disaster';
import { DemoDataBadge } from '../ui/SeverityBadge';

const PAGE_TITLES: Record<PageId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Operations Command Dashboard',
    subtitle: 'Multi-hazard situational awareness across coastal, basin & urban sectors',
  },
  map: {
    title: 'Interactive Disaster GIS Map',
    subtitle: 'OpenStreetMap live vector layer with priority zones, hospitals, shelters & road status',
  },
  'image-analysis': {
    title: 'Satellite & Drone Image Analysis',
    subtitle: 'Aerial imagery upload, simulated bounding-box object detection & before/after swipe',
  },
  agents: {
    title: 'Agentic AI Command Center',
    subtitle: 'Five coordinated specialist agents transforming raw imagery into rescue action plans',
  },
  'rescue-planning': {
    title: 'Rescue Dispatch & Route Planning',
    subtitle: 'Prioritized triage queue, nearby medical/shelter capacity & suggested convoy routes',
  },
  reports: {
    title: 'Disaster Assessment Reports',
    subtitle: 'Auditable detection ledger with one-click CSV and GeoJSON export',
  },
};

export const TopNav: React.FC<{ onOpenMobileMenu: () => void }> = ({ onOpenMobileMenu }) => {
  const { activePage, metrics, runAgentPipeline, isPipelineRunning, resetDemoState } =
    useDisaster();
  const meta = PAGE_TITLES[activePage];

  return (
    <header className="sticky top-0 z-30 border-b border-navy-700/80 bg-navy-900/90 backdrop-blur-md">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-lg border border-navy-700 bg-navy-850 p-2 text-slate-300 hover:border-teal-500/50 hover:text-white lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-bold tracking-tight text-white sm:text-lg">
                {meta.title}
              </h1>
              <DemoDataBadge />
            </div>
            <p className="hidden text-xs text-slate-400 sm:block">{meta.subtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Active Incident Pill */}
          <div className="hidden items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-1.5 xl:flex">
            <Radio className="h-3.5 w-3.5 animate-pulse text-red-400" />
            <span className="text-xs font-medium text-red-200">
              {metrics.highPriorityLocations} High/Critical Zones ·{' '}
              {metrics.peopleRequiringAssistance.toLocaleString()} At Risk
            </span>
          </div>

          <button
            type="button"
            onClick={runAgentPipeline}
            disabled={isPipelineRunning}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-500 px-3 py-1.5 text-xs font-semibold text-navy-950 shadow-sm shadow-teal-500/20 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Play className="h-3.5 w-3.5" />
            {isPipelineRunning ? 'Agents Running...' : 'Run AI Pipeline'}
          </button>

          <button
            type="button"
            onClick={resetDemoState}
            title="Reset sample demo state"
            className="inline-flex items-center gap-1.5 rounded-lg border border-navy-700 bg-navy-850 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-sky-500/50 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
};
