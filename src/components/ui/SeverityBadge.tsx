import React from 'react';
import { SeverityLevel } from '../../types/disaster';

const SEVERITY_STYLES: Record<SeverityLevel, string> = {
  Critical: 'bg-red-500/15 text-red-400 border-red-500/40',
  High: 'bg-orange-500/15 text-orange-400 border-orange-500/40',
  Medium: 'bg-sky-500/15 text-sky-400 border-sky-500/40',
  Low: 'bg-teal-500/15 text-teal-400 border-teal-500/40',
};

export const SEVERITY_HEX: Record<SeverityLevel, string> = {
  Critical: '#ef4444',
  High: '#f97316',
  Medium: '#38bdf8',
  Low: '#14b8a6',
};

export const SeverityBadge: React.FC<{
  severity: SeverityLevel;
  size?: 'sm' | 'md';
}> = ({ severity, size = 'sm' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border font-semibold tracking-wide ${
      SEVERITY_STYLES[severity]
    } ${size === 'sm' ? 'px-2.5 py-0.5 text-[11px]' : 'px-3 py-1 text-xs'}`}
  >
    <span
      className="h-1.5 w-1.5 rounded-full"
      style={{ backgroundColor: SEVERITY_HEX[severity] }}
    />
    {severity.toUpperCase()}
  </span>
);

export const DemoDataBadge: React.FC<{ label?: string }> = ({ label = 'DEMO DATA' }) => (
  <span
    title="Prototype simulated output — not live satellite or emergency feed"
    className="inline-flex items-center gap-1 rounded border border-orange-500/35 bg-orange-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-orange-300"
  >
    <span className="h-1.5 w-1.5 rounded-full bg-orange-400" />
    {label}
  </span>
);
