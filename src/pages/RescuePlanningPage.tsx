import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Ambulance,
  CheckCircle2,
  Clock,
  Hospital,
  Navigation,
  Route,
  Send,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { MAP_CENTER } from '../data/demoDisasterData';
import { useDisaster } from '../context/DisasterContext';
import { DemoDataBadge, SEVERITY_HEX, SeverityBadge } from '../components/ui/SeverityBadge';

export const RescuePlanningPage: React.FC = () => {
  const {
    affectedLocations,
    facilities,
    rescueTeams,
    routePlans,
    dispatchRescueTeam,
    recallRescueTeam,
  } = useDisaster();

  const [selectedPlanId, setSelectedPlanId] = useState<string>(routePlans[0]?.id ?? 'route-1');

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const highPriorityLocations = useMemo(
    () =>
      [...affectedLocations]
        .filter((l) => l.severity === 'Critical' || l.severity === 'High')
        .sort((a, b) => b.priorityScore - a.priorityScore),
    [affectedLocations],
  );

  const selectedPlan = useMemo(
    () => routePlans.find((r) => r.id === selectedPlanId) ?? routePlans[0],
    [routePlans, selectedPlanId],
  );

  // Initialize Leaflet route map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;
    const map = L.map(mapContainerRef.current, {
      center: MAP_CENTER,
      zoom: 11,
    });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);
    const group = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, []);

  // Draw suggested rescue routes & staging facilities
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // All facilities as subtle markers
    facilities.forEach((fac) => {
      const color = fac.type === 'Hospital' ? '#38bdf8' : '#14b8a6';
      L.circleMarker(fac.coordinates, {
        radius: 6,
        color: '#050b14',
        weight: 1.5,
        fillColor: color,
        fillOpacity: 0.9,
      })
        .bindPopup(
          `<div class="text-xs"><b>${fac.name}</b><br/>${fac.type} · ${fac.availableBeds} beds free</div>`,
        )
        .addTo(group);
    });

    // Draw all route plans; highlight selected one
    routePlans.forEach((plan) => {
      const isSelected = plan.id === selectedPlan?.id;
      const loc = affectedLocations.find((l) => l.id === plan.locationId);
      const color = isSelected ? '#14b8a6' : '#38bdf8';

      const line = L.polyline(plan.waypoints, {
        color,
        weight: isSelected ? 5 : 2.5,
        opacity: isSelected ? 0.95 : 0.4,
        dashArray: isSelected ? undefined : '6, 6',
      });
      line.on('click', () => setSelectedPlanId(plan.id));
      line.addTo(group);

      if (loc) {
        const sevColor = SEVERITY_HEX[loc.severity];
        L.circleMarker(loc.coordinates, {
          radius: isSelected ? 10 : 7,
          color: '#050b14',
          weight: 2,
          fillColor: sevColor,
          fillOpacity: 0.95,
        })
          .bindPopup(
            `<div class="text-xs"><b>#${plan.priorityRank} ${loc.name}</b><br/>Team: ${plan.teamCallsign}<br/>ETA: ${plan.estimatedMinutes} min</div>`,
          )
          .addTo(group);
      }
    });

    if (selectedPlan && selectedPlan.waypoints.length > 0) {
      map.fitBounds(L.latLngBounds(selectedPlan.waypoints), { padding: [45, 45] });
    }
  }, [routePlans, selectedPlan, facilities, affectedLocations]);

  return (
    <div className="space-y-6">
      {/* Priority Triage Banner */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-navy-700/80 bg-navy-900/90 p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/15 text-red-400 ring-1 ring-red-500/30">
            <Navigation className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-white">
                AI-Recommended First-Response Assistance Order
              </h2>
              <DemoDataBadge />
            </div>
            <p className="text-xs text-slate-400">
              Ranked by population exposure, structural severity &amp; road isolation index
            </p>
          </div>
        </div>
        <div className="text-xs text-slate-300">
          High-Priority Zones:{' '}
          <span className="font-mono font-bold text-red-400">
            {highPriorityLocations.length}
          </span>
        </div>
      </div>

      {/* Main Layout: Ranked Route Recommendations + Map */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Ranked Triage Recommendations */}
        <div className="space-y-3">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Recommended Dispatch Queue
          </h3>
          {routePlans.map((plan) => {
            const loc = affectedLocations.find((l) => l.id === plan.locationId);
            const team = rescueTeams.find((t) => t.id === plan.teamId);
            const isSelected = selectedPlan?.id === plan.id;
            const isDispatched = team?.status === 'En Route' || team?.status === 'Deployed';

            return (
              <div
                key={plan.id}
                onClick={() => setSelectedPlanId(plan.id)}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  isSelected
                    ? 'border-teal-500/70 bg-navy-900 shadow-lg shadow-teal-500/10'
                    : 'border-navy-700/80 bg-navy-900/70 hover:border-navy-600'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-teal-500/20 font-mono text-xs font-bold text-teal-300">
                      #{plan.priorityRank}
                    </span>
                    <span className="text-xs font-bold text-white">{plan.locationName}</span>
                  </div>
                  {loc && <SeverityBadge severity={loc.severity} />}
                </div>

                <p className="mt-2 text-xs leading-relaxed text-slate-300">
                  {plan.recommendedAction}
                </p>

                <div className="mt-2 rounded-lg bg-navy-950/70 p-2 text-[11px] text-slate-400">
                  <span className="font-semibold text-sky-300">Why first:</span> {plan.rationale}
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-navy-800 pt-2.5 text-[11px]">
                  <div className="flex items-center gap-3 text-slate-300">
                    <span className="flex items-center gap-1">
                      <Route className="h-3.5 w-3.5 text-teal-400" />
                      {plan.distanceKm} km
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-sky-400" />
                      ETA {plan.estimatedMinutes}m
                    </span>
                  </div>

                  {team && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (isDispatched) {
                          recallRescueTeam(team.id);
                        } else {
                          dispatchRescueTeam(team.id, plan.locationId);
                        }
                      }}
                      className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                        isDispatched
                          ? 'border border-teal-500/40 bg-teal-500/15 text-teal-300 hover:bg-teal-500/25'
                          : 'bg-teal-500 text-navy-950 hover:bg-teal-400'
                      }`}
                    >
                      {isDispatched ? (
                        <>
                          <CheckCircle2 className="h-3 w-3" /> {team.status} (Recall)
                        </>
                      ) : (
                        <>
                          <Send className="h-3 w-3" /> Dispatch {team.callsign}
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Suggested Route Map + Selected Route Summary */}
        <div className="space-y-4 xl:col-span-2">
          <div className="overflow-hidden rounded-2xl border border-navy-700/80 bg-navy-900">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-navy-800 px-4 py-3">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Suggested Rescue Route: {selectedPlan?.teamCallsign} →{' '}
                  {selectedPlan?.locationName}
                </h3>
                <p className="text-[11px] text-slate-400">
                  Evacuation destination: {selectedPlan?.facilityName} ({selectedPlan?.distanceKm}{' '}
                  km · {selectedPlan?.estimatedMinutes} min ETA)
                </p>
              </div>
              <DemoDataBadge label="SIMULATED ROUTE" />
            </div>
            <div ref={mapContainerRef} className="h-[390px] w-full sm:h-[440px]" />
          </div>

          {/* Nearby Hospitals & Shelters + Rescue Fleet Grid */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Nearby Hospitals & Shelters */}
            <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">
                  Nearby Hospitals &amp; Shelters
                </h3>
                <Hospital className="h-4 w-4 text-sky-400" />
              </div>
              <div className="space-y-2.5">
                {facilities.map((fac) => (
                  <div
                    key={fac.id}
                    className="rounded-xl border border-navy-700/70 bg-navy-950/60 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-white">{fac.name}</span>
                      <span
                        className={`rounded px-2 py-0.5 text-[10px] font-semibold ${
                          fac.type === 'Hospital'
                            ? 'bg-sky-500/15 text-sky-300'
                            : 'bg-teal-500/15 text-teal-300'
                        }`}
                      >
                        {fac.type}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Status: {fac.status}</span>
                      <span className="font-mono text-teal-300">
                        {fac.availableBeds}/{fac.capacity} beds open
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Available Rescue Teams & Resources */}
            <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-4">
              <div className="mb-3 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Rescue Teams &amp; Resources</h3>
                <Ambulance className="h-4 w-4 text-teal-400" />
              </div>
              <div className="space-y-2.5">
                {rescueTeams.map((team) => {
                  const isBusy = team.status !== 'Available';
                  return (
                    <div
                      key={team.id}
                      className="rounded-xl border border-navy-700/70 bg-navy-950/60 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="h-4 w-4 text-teal-400" />
                          <span className="text-xs font-bold text-white">{team.callsign}</span>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            isBusy
                              ? 'bg-orange-500/15 text-orange-300'
                              : 'bg-teal-500/15 text-teal-300'
                          }`}
                        >
                          {team.status}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                        <span>{team.specialty}</span>
                        <span className="flex items-center gap-1">
                          <Users className="h-3 w-3" /> {team.personnel} personnel
                        </span>
                      </div>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {team.equipment.map((eq) => (
                          <span
                            key={eq}
                            className="rounded bg-navy-900 px-1.5 py-0.5 text-[10px] text-slate-300"
                          >
                            {eq}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
