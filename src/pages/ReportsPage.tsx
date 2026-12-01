import React, { useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileCode2,
  Search,
  Check,
} from 'lucide-react';
import { useDisaster } from '../context/DisasterContext';
import { SeverityLevel } from '../types/disaster';
import { DemoDataBadge, SeverityBadge } from '../components/ui/SeverityBadge';

function escapeCsvCell(value: string | number): string {
  const str = String(value);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function triggerDownload(filename: string, content: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export const ReportsPage: React.FC = () => {
  const { detections } = useDisaster();

  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | SeverityLevel>('All');
  const [sourceFilter, setSourceFilter] = useState<'All' | 'Satellite' | 'Drone'>('All');
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return detections.filter((det) => {
      if (severityFilter !== 'All' && det.severity !== severityFilter) return false;
      if (sourceFilter !== 'All' && det.sourceType !== sourceFilter) return false;
      if (
        q &&
        !det.objectType.toLowerCase().includes(q) &&
        !det.locationName.toLowerCase().includes(q) &&
        !det.notes.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [detections, searchQuery, severityFilter, sourceFilter]);

  const handleExportCsv = () => {
    const headers = [
      'id',
      'object_type',
      'damage_severity',
      'confidence',
      'source_type',
      'location_name',
      'latitude',
      'longitude',
      'timestamp',
      'notes',
      'data_mode',
    ];

    const rows = filteredRecords.map((r) =>
      [
        r.id,
        r.objectType,
        r.severity,
        r.confidence.toFixed(2),
        r.sourceType,
        r.locationName,
        r.coordinates[0].toFixed(6),
        r.coordinates[1].toFixed(6),
        r.timestamp,
        r.notes,
        'DEMO_DATA',
      ]
        .map(escapeCsvCell)
        .join(','),
    );

    const csv = [headers.join(','), ...rows].join('\n');
    triggerDownload('resq-ai-disaster-detections-demo.csv', csv, 'text/csv;charset=utf-8;');
    setExportFeedback(`Exported ${filteredRecords.length} records as CSV`);
    setTimeout(() => setExportFeedback(null), 3000);
  };

  const handleExportGeoJson = () => {
    const featureCollection = {
      type: 'FeatureCollection',
      metadata: {
        generatedBy: 'ResQ AI Prototype',
        mode: 'DEMO_DATA',
        exportedAt: new Date().toISOString(),
        recordCount: filteredRecords.length,
      },
      features: filteredRecords.map((r) => ({
        type: 'Feature',
        id: r.id,
        geometry: {
          type: 'Point',
          // GeoJSON standard order is [longitude, latitude]
          coordinates: [r.coordinates[1], r.coordinates[0]],
        },
        properties: {
          objectType: r.objectType,
          severity: r.severity,
          confidence: r.confidence,
          sourceType: r.sourceType,
          locationName: r.locationName,
          timestamp: r.timestamp,
          notes: r.notes,
          isDemoData: true,
        },
      })),
    };

    triggerDownload(
      'resq-ai-disaster-detections-demo.geojson',
      JSON.stringify(featureCollection, null, 2),
      'application/geo+json;charset=utf-8;',
    );
    setExportFeedback(`Exported ${filteredRecords.length} features as GeoJSON`);
    setTimeout(() => setExportFeedback(null), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Report Controls & Export Header */}
      <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base font-bold text-white">
                Disaster Detection &amp; Assessment Ledger
              </h2>
              <DemoDataBadge />
            </div>
            <p className="mt-1 text-xs text-slate-400">
              Review all AI-detected damaged objects, coordinates &amp; UTC timestamps, and export
              for GIS or command handoff.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {exportFeedback && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-teal-500/40 bg-teal-500/15 px-3 py-1.5 text-xs font-medium text-teal-300">
                <Check className="h-3.5 w-3.5" />
                {exportFeedback}
              </span>
            )}

            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredRecords.length === 0}
              className="inline-flex items-center gap-2 rounded-xl border border-sky-500/40 bg-sky-500/15 px-3.5 py-2 text-xs font-semibold text-sky-300 transition hover:bg-sky-500/25 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Export CSV
              <Download className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={handleExportGeoJson}
              disabled={filteredRecords.length === 0}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-500 px-3.5 py-2 text-xs font-bold text-navy-950 transition hover:bg-teal-400 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <FileCode2 className="h-4 w-4" />
              Export GeoJSON
              <Download className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="mt-4 flex flex-col gap-3 border-t border-navy-800 pt-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by object type, sector name, or notes..."
              className="w-full rounded-xl border border-navy-700 bg-navy-950 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-teal-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <select
              aria-label="Filter report by damage level"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as 'All' | SeverityLevel)}
              className="rounded-xl border border-navy-700 bg-navy-950 px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
            >
              <option value="All">All Damage Levels</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              aria-label="Filter report by imagery source"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value as 'All' | 'Satellite' | 'Drone')}
              className="rounded-xl border border-navy-700 bg-navy-950 px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
            >
              <option value="All">All Sources</option>
              <option value="Satellite">Satellite</option>
              <option value="Drone">Drone</option>
            </select>
          </div>
        </div>
      </div>

      {/* Detection Records Table */}
      <div className="overflow-hidden rounded-2xl border border-navy-700/80 bg-navy-900/90">
        {filteredRecords.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-slate-200">
              No detection records match the active filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSeverityFilter('All');
                setSourceFilter('All');
              }}
              className="mt-2 text-xs font-semibold text-teal-400 hover:underline"
            >
              Reset report filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-navy-700 bg-navy-950/70 text-[11px] uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Record ID</th>
                  <th className="px-4 py-3 font-semibold">Detected Object</th>
                  <th className="px-4 py-3 font-semibold">Sector &amp; Notes</th>
                  <th className="px-4 py-3 font-semibold">Damage Level</th>
                  <th className="px-4 py-3 font-semibold">Source</th>
                  <th className="px-4 py-3 font-semibold">Coordinates (Lat, Lng)</th>
                  <th className="px-4 py-3 font-semibold">Timestamp (UTC)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800">
                {filteredRecords.map((rec) => (
                  <tr key={rec.id} className="transition hover:bg-navy-850/60">
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-400">
                      {rec.id}
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-white">{rec.objectType}</div>
                      <div className="font-mono text-[10px] text-teal-400">
                        Conf: {Math.round(rec.confidence * 100)}%
                      </div>
                    </td>
                    <td className="max-w-xs px-4 py-3">
                      <div className="font-medium text-slate-200">{rec.locationName}</div>
                      <div className="mt-0.5 text-[11px] text-slate-400">{rec.notes}</div>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <SeverityBadge severity={rec.severity} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span className="rounded-md border border-navy-700 bg-navy-950 px-2 py-0.5 text-[11px] text-sky-300">
                        {rec.sourceType}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-200">
                      {rec.coordinates[0].toFixed(4)}, {rec.coordinates[1].toFixed(4)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-400">
                      {rec.timestamp.replace('T', ' ').replace('Z', '')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
