import React, { useEffect, useMemo, useRef, useState } from 'react';
import L from 'leaflet';
import {
  Building2,
  Hospital,
  Home,
  Layers,
  MapPin,
  Navigation,
  Route,
  Search,
  AlertOctagon,
} from 'lucide-react';
import { MAP_CENTER } from '../data/demoDisasterData';
import { useDisaster } from '../context/DisasterContext';
import {
  AffectedLocation,
  DisasterType,
  Facility,
  SeverityLevel,
} from '../types/disaster';
import { DemoDataBadge, SEVERITY_HEX, SeverityBadge } from '../components/ui/SeverityBadge';

type SelectedEntity =
  | { kind: 'location'; data: AffectedLocation }
  | { kind: 'facility'; data: Facility }
  | null;

export const DisasterMapPage: React.FC = () => {
  const {
    affectedLocations,
    facilities,
    roadSegments,
    detections,
    selectedMapLocationId,
    setSelectedMapLocationId,
    setActivePage,
  } = useDisaster();

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<'All' | SeverityLevel>('All');
  const [disasterFilter, setDisasterFilter] = useState<'All' | DisasterType>('All');
  const [layers, setLayers] = useState({
    locations: true,
    damagedBuildings: true,
    hospitals: true,
    shelters: true,
    roads: true,
  });
  const [selectedEntity, setSelectedEntity] = useState<SelectedEntity>(null);

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return affectedLocations.filter((loc) => {
      if (severityFilter !== 'All' && loc.severity !== severityFilter) return false;
      if (disasterFilter !== 'All' && loc.disasterType !== disasterFilter) return false;
      if (
        q &&
        !loc.name.toLowerCase().includes(q) &&
        !loc.sector.toLowerCase().includes(q) &&
        !loc.disasterType.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [affectedLocations, severityFilter, disasterFilter, searchQuery]);

  const filteredFacilities = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return facilities.filter((fac) => {
      if (fac.type === 'Hospital' && !layers.hospitals) return false;
      if (fac.type === 'Shelter' && !layers.shelters) return false;
      if (q && !fac.name.toLowerCase().includes(q) && !fac.type.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [facilities, layers.hospitals, layers.shelters, searchQuery]);

  // Sync initial or cross-page selected location
  useEffect(() => {
    if (selectedMapLocationId) {
      const found = affectedLocations.find((l) => l.id === selectedMapLocationId);
      if (found) {
        setSelectedEntity({ kind: 'location', data: found });
      }
    }
  }, [selectedMapLocationId, affectedLocations]);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: MAP_CENTER,
      zoom: 11,
      zoomControl: true,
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

  // Re-render map markers & polylines on filter/layer changes
  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    // 1. Road status polylines
    if (layers.roads) {
      roadSegments.forEach((road) => {
        const color =
          road.status === 'Impassable'
            ? '#ef4444'
            : road.status === 'Partially Blocked'
              ? '#f97316'
              : '#14b8a6';

        const polyline = L.polyline(road.coordinates, {
          color,
          weight: road.status === 'Clear' ? 4 : 5,
          opacity: 0.85,
          dashArray: road.status === 'Clear' ? undefined : '8, 6',
        });

        polyline.bindPopup(
          `<div class="text-xs space-y-1">
            <div class="font-bold text-white">${road.name}</div>
            <div>Status: <span style="color:${color};font-weight:700">${road.status}</span></div>
            <div class="text-slate-300">${road.hazardNote}</div>
          </div>`,
        );
        polyline.addTo(group);
      });
    }

    // 2. Affected locations (priority-colored radius + marker)
    if (layers.locations) {
      filteredLocations.forEach((loc) => {
        const color = SEVERITY_HEX[loc.severity];

        // Impact zone halo
        L.circle(loc.coordinates, {
          radius: loc.severity === 'Critical' ? 1400 : loc.severity === 'High' ? 1050 : 750,
          color,
          fillColor: color,
          fillOpacity: 0.16,
          weight: 1.5,
        }).addTo(group);

        const icon = L.divIcon({
          className: 'custom-resq-marker',
          html: `<div style="
            width: 24px; height: 24px; border-radius: 9999px;
            background: ${color}; border: 2px solid #050b14;
            box-shadow: 0 0 12px ${color};
            display: flex; align-items: center; justify-content: center;
            color: #050b14; font-weight: 800; font-size: 11px;
          ">!</div>`,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const marker = L.marker(loc.coordinates, { icon });
        marker.bindPopup(
          `<div class="text-xs space-y-1 min-w-[200px]">
            <div class="font-bold text-white">${loc.name}</div>
            <div class="text-slate-400">${loc.disasterType} · ${loc.severity} Priority</div>
            <div>Damaged Buildings: <b>${loc.damagedBuildings}</b></div>
            <div>People At Risk: <b>${loc.peopleAffected.toLocaleString()}</b></div>
            <div class="text-[10px] text-orange-300 pt-1">DEMO DATA</div>
          </div>`,
        );

        marker.on('click', () => {
          setSelectedMapLocationId(loc.id);
          setSelectedEntity({ kind: 'location', data: loc });
        });

        marker.addTo(group);
      });
    }

    // 3. Damaged buildings (individual CV detection points)
    if (layers.damagedBuildings) {
      detections
        .filter((d) => severityFilter === 'All' || d.severity === severityFilter)
        .forEach((det) => {
          const color = SEVERITY_HEX[det.severity];
          const dot = L.circleMarker(det.coordinates, {
            radius: 5,
            color: '#050b14',
            weight: 1.5,
            fillColor: color,
            fillOpacity: 0.95,
          });
          dot.bindPopup(
            `<div class="text-xs space-y-1">
              <div class="font-bold text-white">${det.objectType}</div>
              <div>Severity: <b style="color:${color}">${det.severity}</b> (${Math.round(det.confidence * 100)}% conf)</div>
              <div class="text-slate-300">${det.notes}</div>
            </div>`,
          );
          dot.addTo(group);
        });
    }

    // 4. Hospitals & Shelters
    filteredFacilities.forEach((fac) => {
      const isHospital = fac.type === 'Hospital';
      const bg = isHospital ? '#38bdf8' : '#14b8a6';
      const badge = isHospital ? 'H' : 'S';

      const icon = L.divIcon({
        className: 'custom-facility-marker',
        html: `<div style="
          width: 24px; height: 24px; border-radius: 6px;
          background: #0a1220; border: 2px solid ${bg};
          color: ${bg}; font-weight: 800; font-size: 12px;
          display: flex; align-items: center; justify-content: center;
          box-shadow: 0 2px 8px rgba(0,0,0,0.6);
        ">${badge}</div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12],
      });

      const marker = L.marker(fac.coordinates, { icon });
      marker.bindPopup(
        `<div class="text-xs space-y-1 min-w-[190px]">
          <div class="font-bold text-white">${fac.name}</div>
          <div style="color:${bg}">${fac.type} · ${fac.status}</div>
          <div>Available Capacity: <b>${fac.availableBeds} / ${fac.capacity}</b></div>
        </div>`,
      );
      marker.on('click', () => {
        setSelectedEntity({ kind: 'facility', data: fac });
      });
      marker.addTo(group);
    });
  }, [
    filteredLocations,
    filteredFacilities,
    roadSegments,
    detections,
    layers,
    severityFilter,
    setSelectedMapLocationId,
  ]);

  const handleFocusLocation = (loc: AffectedLocation) => {
    setSelectedMapLocationId(loc.id);
    setSelectedEntity({ kind: 'location', data: loc });
    mapRef.current?.setView(loc.coordinates, 13, { animate: true });
  };

  const toggleLayer = (key: keyof typeof layers) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="space-y-4">
      {/* Search & Filter Toolbar */}
      <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search sectors, hospitals, shelters or hazard type..."
              className="w-full rounded-xl border border-navy-700 bg-navy-950 py-2 pl-9 pr-3 text-xs text-slate-100 placeholder-slate-500 focus:border-teal-500 focus:outline-none"
            />
          </div>

          {/* Severity & Hazard Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by severity"
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value as 'All' | SeverityLevel)}
              className="rounded-xl border border-navy-700 bg-navy-950 px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
            >
              <option value="All">All Severities</option>
              <option value="Critical">Critical</option>
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </select>

            <select
              aria-label="Filter by disaster type"
              value={disasterFilter}
              onChange={(e) => setDisasterFilter(e.target.value as 'All' | DisasterType)}
              className="rounded-xl border border-navy-700 bg-navy-950 px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
            >
              <option value="All">All Hazards</option>
              <option value="Flood">Flood</option>
              <option value="Cyclone">Cyclone</option>
              <option value="Earthquake">Earthquake</option>
            </select>

            <DemoDataBadge />
          </div>
        </div>

        {/* Layer Visibility Toggles */}
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-navy-800 pt-3">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-400">
            <Layers className="h-3.5 w-3.5 text-teal-400" />
            Layers:
          </span>
          {[
            { key: 'locations' as const, label: 'Affected Zones', icon: AlertOctagon },
            { key: 'damagedBuildings' as const, label: 'Damaged Buildings', icon: Building2 },
            { key: 'hospitals' as const, label: 'Hospitals', icon: Hospital },
            { key: 'shelters' as const, label: 'Shelters', icon: Home },
            { key: 'roads' as const, label: 'Road Status', icon: Route },
          ].map((item) => {
            const Icon = item.icon;
            const active = layers[item.key];
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => toggleLayer(item.key)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition ${
                  active
                    ? 'border-teal-500/50 bg-teal-500/15 text-teal-300'
                    : 'border-navy-700 bg-navy-950 text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Map + Inspector Grid */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Leaflet Map Canvas */}
        <div className="relative overflow-hidden rounded-2xl border border-navy-700/80 bg-navy-900 xl:col-span-2">
          <div ref={mapContainerRef} className="h-[460px] w-full sm:h-[560px]" />

          {/* Floating Map Legend */}
          <div className="pointer-events-auto absolute bottom-3 left-3 z-[400] rounded-xl border border-navy-700 bg-navy-900/95 p-3 text-[11px] shadow-xl backdrop-blur">
            <div className="mb-1.5 font-semibold text-slate-200">Map Legend</div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-red-500" /> Critical Zone
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-orange-500" /> High Priority
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-400" /> Medium / Hospital (H)
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-teal-400" /> Low / Shelter (S)
              </span>
            </div>
          </div>
        </div>

        {/* Right Side Details & Filtered Sector List */}
        <div className="flex flex-col gap-4">
          {/* Selected Marker Inspector */}
          <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">Selected Marker Details</h2>
              <MapPin className="h-4 w-4 text-teal-400" />
            </div>

            {selectedEntity?.kind === 'location' ? (
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-white">{selectedEntity.data.name}</h3>
                    <p className="text-[11px] text-slate-400">{selectedEntity.data.sector}</p>
                  </div>
                  <SeverityBadge severity={selectedEntity.data.severity} />
                </div>
                <p className="text-xs leading-relaxed text-slate-300">
                  {selectedEntity.data.summary}
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-navy-950 p-2.5">
                    <div className="text-[10px] text-slate-400">Damaged Buildings</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-orange-400">
                      {selectedEntity.data.damagedBuildings}
                    </div>
                  </div>
                  <div className="rounded-lg bg-navy-950 p-2.5">
                    <div className="text-[10px] text-slate-400">People Assisted</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-red-400">
                      {selectedEntity.data.peopleAffected.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-lg bg-navy-950 p-2.5">
                    <div className="text-[10px] text-slate-400">Road Access</div>
                    <div className="mt-0.5 font-semibold text-slate-100">
                      {selectedEntity.data.roadAccess}
                    </div>
                  </div>
                  <div className="rounded-lg bg-navy-950 p-2.5">
                    <div className="text-[10px] text-slate-400">Coordinates</div>
                    <div className="mt-0.5 font-mono text-[11px] text-sky-300">
                      {selectedEntity.data.coordinates[0].toFixed(4)},{' '}
                      {selectedEntity.data.coordinates[1].toFixed(4)}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePage('rescue-planning')}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-teal-500 px-3 py-2 text-xs font-semibold text-navy-950 transition hover:bg-teal-400"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  Plan Rescue Dispatch for This Sector
                </button>
              </div>
            ) : selectedEntity?.kind === 'facility' ? (
              <div className="space-y-3">
                <div>
                  <span className="rounded bg-sky-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase text-sky-300">
                    {selectedEntity.data.type}
                  </span>
                  <h3 className="mt-1.5 text-sm font-bold text-white">
                    {selectedEntity.data.name}
                  </h3>
                  <p className="text-[11px] text-slate-400">{selectedEntity.data.contact}</p>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-lg bg-navy-950 p-2.5">
                    <div className="text-[10px] text-slate-400">Available Capacity</div>
                    <div className="mt-0.5 font-mono text-sm font-bold text-teal-400">
                      {selectedEntity.data.availableBeds} / {selectedEntity.data.capacity}
                    </div>
                  </div>
                  <div className="rounded-lg bg-navy-950 p-2.5">
                    <div className="text-[10px] text-slate-400">Operational Status</div>
                    <div className="mt-0.5 font-semibold text-slate-100">
                      {selectedEntity.data.status}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {selectedEntity.data.resources.map((res) => (
                    <span
                      key={res}
                      className="rounded-md border border-navy-700 bg-navy-950 px-2 py-0.5 text-[11px] text-slate-300"
                    >
                      {res}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-400">
                Click any marker on the map or select a sector below to view detailed GIS telemetry.
              </p>
            )}
          </div>

          {/* Matching Sectors List */}
          <div className="flex-1 rounded-2xl border border-navy-700/80 bg-navy-900/90 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-white">
                Matching Affected Zones ({filteredLocations.length})
              </h2>
            </div>

            {filteredLocations.length === 0 ? (
              <div className="rounded-xl border border-dashed border-navy-700 bg-navy-950/60 p-6 text-center">
                <p className="text-xs font-medium text-slate-300">No zones match your filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSeverityFilter('All');
                    setDisasterFilter('All');
                  }}
                  className="mt-2 text-xs font-semibold text-teal-400 hover:underline"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
                {filteredLocations.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => handleFocusLocation(loc)}
                    className={`w-full rounded-xl border p-2.5 text-left transition ${
                      selectedEntity?.kind === 'location' && selectedEntity.data.id === loc.id
                        ? 'border-teal-500/60 bg-teal-500/10'
                        : 'border-navy-700/70 bg-navy-950/60 hover:border-navy-600'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-xs font-semibold text-white">{loc.name}</span>
                      <SeverityBadge severity={loc.severity} />
                    </div>
                    <div className="mt-1 flex items-center justify-between text-[11px] text-slate-400">
                      <span>
                        {loc.disasterType} · {loc.damagedBuildings} damaged
                      </span>
                      <span className="font-mono text-sky-300">Score {loc.priorityScore}</span>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
