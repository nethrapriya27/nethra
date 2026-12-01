import React, { useMemo } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Building2,
  Clock,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDisaster } from '../context/DisasterContext';
import { SeverityLevel } from '../types/disaster';
import { DemoDataBadge, SEVERITY_HEX, SeverityBadge } from '../components/ui/SeverityBadge';

export const DashboardPage: React.FC = () => {
  const {
    affectedLocations,
    activityFeed,
    metrics,
    setActivePage,
    setSelectedMapLocationId,
    detections,
  } = useDisaster();

  const locationChartData = useMemo(
    () =>
      affectedLocations.map((loc) => ({
        name: loc.name.split(' ')[0],
        fullName: loc.name,
        damagedBuildings: loc.damagedBuildings,
        peopleAffected: loc.peopleAffected,
        priorityScore: loc.priorityScore,
        severity: loc.severity,
      })),
    [affectedLocations],
  );

  const severityDistribution = useMemo(() => {
    const counts: Record<SeverityLevel, number> = {
      Critical: 0,
      High: 0,
      Medium: 0,
      Low: 0,
    };
    affectedLocations.forEach((loc) => {
      counts[loc.severity] += 1;
    });
    return (Object.keys(counts) as SeverityLevel[]).map((level) => ({
      name: level,
      value: counts[level],
      color: SEVERITY_HEX[level],
    }));
  }, [affectedLocations]);

  const kpiCards = [
    {
      label: 'Total Affected Areas',
      value: metrics.totalAffectedAreas,
      sub: 'Across Flood, Cyclone & Quake',
      icon: MapPin,
      accent: 'text-sky-400 bg-sky-500/15 border-sky-500/30',
    },
    {
      label: 'Damaged Buildings',
      value: metrics.damagedBuildings.toLocaleString(),
      sub: `${detections.length} CV detections logged`,
      icon: Building2,
      accent: 'text-orange-400 bg-orange-500/15 border-orange-500/30',
    },
    {
      label: 'People Requiring Assistance',
      value: metrics.peopleRequiringAssistance.toLocaleString(),
      sub: 'Estimated exposed population',
      icon: Users,
      accent: 'text-red-400 bg-red-500/15 border-red-500/30',
    },
    {
      label: 'High Priority Locations',
      value: metrics.highPriorityLocations,
      sub: 'Critical & High severity zones',
      icon: AlertTriangle,
      accent: 'text-red-400 bg-red-500/15 border-red-500/30',
    },
    {
      label: 'Available Rescue Teams',
      value: `${metrics.availableRescueTeams} / ${metrics.totalRescueTeams}`,
      sub: 'Ready for immediate dispatch',
      icon: ShieldCheck,
      accent: 'text-teal-400 bg-teal-500/15 border-teal-500/30',
    },
  ];

  const handleInspectOnMap = (locationId: string) => {
    setSelectedMapLocationId(locationId);
    setActivePage('map');
  };

  return (
    <div className="space-y-6">
      {/* Prototype Transparency Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-500/30 bg-gradient-to-r from-orange-500/10 via-navy-900 to-navy-900 px-4 py-3">
        <div className="flex items-center gap-3">
          <DemoDataBadge label="SIMULATED DEMO DATA" />
          <p className="text-xs text-slate-300">
            Prototype command view displaying realistic sample disaster telemetry for Chennai &amp;
            coastal basins. Connect live satellite feeds &amp; vision APIs via{' '}
            <code className="rounded bg-navy-800 px-1.5 py-0.5 font-mono text-[11px] text-teal-300">
              src/services/aiAssessmentService.ts
            </code>
            .
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActivePage('image-analysis')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-teal-500/40 bg-teal-500/15 px-3 py-1.5 text-xs font-semibold text-teal-300 transition hover:bg-teal-500/25"
        >
          Analyze Satellite / Drone Image
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* 5 KPI Stat Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-4 shadow-lg transition hover:border-navy-600"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="text-xs font-medium text-slate-400">{card.label}</span>
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border ${card.accent}`}
                >
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <div className="mt-3 text-2xl font-bold tracking-tight text-white">{card.value}</div>
              <p className="mt-1 text-[11px] text-slate-400">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Bar Chart: Damaged Buildings & Severity */}
        <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-5 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Damaged Buildings by Affected Sector
              </h2>
              <p className="text-xs text-slate-400">
                Color-coded by AI-assigned zone severity level
              </p>
            </div>
            <DemoDataBadge />
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={locationChartData}
                margin={{ top: 8, right: 12, left: -12, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1c2e4f" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={{ stroke: '#1c2e4f' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(56, 189, 248, 0.08)' }}
                  contentStyle={{
                    backgroundColor: '#0e182a',
                    borderColor: '#1c2e4f',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value) => [`${value ?? 0} buildings`, 'Damaged']}
                  labelFormatter={(_, payload) =>
                    (payload?.[0]?.payload as { fullName?: string } | undefined)?.fullName ??
                    'Affected Sector'
                  }
                />
                <Bar dataKey="damagedBuildings" radius={[6, 6, 0, 0]} maxBarSize={48}>
                  {locationChartData.map((entry, idx) => (
                    <Cell
                      key={`cell-${idx}`}
                      fill={SEVERITY_HEX[entry.severity as SeverityLevel]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie / Donut Chart: Severity Breakdown */}
        <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">Zone Severity Breakdown</h2>
              <p className="text-xs text-slate-400">Distribution of 6 active zones</p>
            </div>
            <DemoDataBadge />
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={severityDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {severityDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="#0a1220" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0e182a',
                    borderColor: '#1c2e4f',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f8fafc',
                  }}
                  formatter={(value, name) => [`${value ?? 0} zones`, String(name ?? '')]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {severityDistribution.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between rounded-lg border border-navy-700/70 bg-navy-950/60 px-2.5 py-1.5 text-xs"
              >
                <span className="flex items-center gap-2 text-slate-300">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.name}
                </span>
                <span className="font-mono font-semibold text-white">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Priority Zones Table + Recent Activity Feed */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Priority Locations Quick Overview */}
        <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">Priority Affected Sectors</h2>
              <p className="text-xs text-slate-400">
                Click any sector to inspect GIS layers &amp; nearby shelters on the Disaster Map
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActivePage('rescue-planning')}
              className="text-xs font-semibold text-teal-400 hover:text-teal-300"
            >
              Open Rescue Planner →
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-navy-700 text-slate-400">
                  <th className="pb-2.5 font-medium">Location</th>
                  <th className="pb-2.5 font-medium">Hazard</th>
                  <th className="pb-2.5 font-medium">Severity</th>
                  <th className="pb-2.5 font-medium text-right">Damaged</th>
                  <th className="pb-2.5 font-medium text-right">At Risk</th>
                  <th className="pb-2.5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-800">
                {affectedLocations.map((loc) => (
                  <tr key={loc.id} className="transition hover:bg-navy-850/60">
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-slate-100">{loc.name}</div>
                      <div className="text-[11px] text-slate-400">{loc.sector}</div>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="rounded-md bg-navy-800 px-2 py-0.5 text-[11px] text-sky-300">
                        {loc.disasterType}
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      <SeverityBadge severity={loc.severity} />
                    </td>
                    <td className="py-3 pr-3 text-right font-mono text-slate-200">
                      {loc.damagedBuildings}
                    </td>
                    <td className="py-3 pr-3 text-right font-mono text-slate-200">
                      {loc.peopleAffected.toLocaleString()}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleInspectOnMap(loc.id)}
                        className="rounded-lg border border-navy-600 bg-navy-800 px-2.5 py-1 text-[11px] font-medium text-sky-300 transition hover:border-teal-500/60 hover:text-teal-300"
                      >
                        Inspect Map
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Disaster Activity */}
        <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">Recent Disaster Activity</h2>
              <p className="text-xs text-slate-400">Live agent &amp; telemetry log</p>
            </div>
            <Clock className="h-4 w-4 text-teal-400" />
          </div>
          <div className="space-y-3">
            {activityFeed.slice(0, 6).map((event) => (
              <div
                key={event.id}
                className="rounded-xl border border-navy-700/70 bg-navy-950/60 p-3"
              >
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-semibold text-sky-400">
                    {event.agentOrSource}
                  </span>
                  <span className="font-mono text-[10px] text-slate-500">{event.timestamp}</span>
                </div>
                <p className="text-xs leading-relaxed text-slate-200">{event.title}</p>
                <div className="mt-2 flex items-center justify-between">
                  <span className="truncate text-[11px] text-slate-400">{event.locationName}</span>
                  <SeverityBadge severity={event.severity} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
