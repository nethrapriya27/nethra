import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import {
  INITIAL_ACTIVITY_FEED,
  INITIAL_AFFECTED_LOCATIONS,
  INITIAL_AGENTS,
  INITIAL_DETECTION_RECORDS,
  INITIAL_FACILITIES,
  INITIAL_RESCUE_TEAMS,
  INITIAL_ROAD_SEGMENTS,
  INITIAL_ROUTE_PLANS,
} from '../data/demoDisasterData';
import {
  ActivityEvent,
  AffectedLocation,
  AIAgentState,
  DetectionRecord,
  Facility,
  PageId,
  RescueRoutePlan,
  RescueTeam,
  RoadSegment,
} from '../types/disaster';

interface DisasterContextValue {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  selectedMapLocationId: string | null;
  setSelectedMapLocationId: (id: string | null) => void;
  affectedLocations: AffectedLocation[];
  facilities: Facility[];
  roadSegments: RoadSegment[];
  detections: DetectionRecord[];
  rescueTeams: RescueTeam[];
  routePlans: RescueRoutePlan[];
  agents: AIAgentState[];
  activityFeed: ActivityEvent[];
  isPipelineRunning: boolean;
  addDetectionsFromAnalysis: (newDetections: DetectionRecord[], summaryTitle: string) => void;
  dispatchRescueTeam: (teamId: string, locationId: string) => void;
  recallRescueTeam: (teamId: string) => void;
  runAgentPipeline: () => Promise<void>;
  resetDemoState: () => void;
  metrics: {
    totalAffectedAreas: number;
    damagedBuildings: number;
    peopleRequiringAssistance: number;
    highPriorityLocations: number;
    availableRescueTeams: number;
    totalRescueTeams: number;
  };
}

const DisasterContext = createContext<DisasterContextValue | null>(null);

export const DisasterProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePage, setActivePage] = useState<PageId>('dashboard');
  const [selectedMapLocationId, setSelectedMapLocationId] = useState<string | null>(
    INITIAL_AFFECTED_LOCATIONS[0].id,
  );
  const [affectedLocations] = useState<AffectedLocation[]>(INITIAL_AFFECTED_LOCATIONS);
  const [facilities] = useState<Facility[]>(INITIAL_FACILITIES);
  const [roadSegments] = useState<RoadSegment[]>(INITIAL_ROAD_SEGMENTS);
  const [detections, setDetections] = useState<DetectionRecord[]>(INITIAL_DETECTION_RECORDS);
  const [rescueTeams, setRescueTeams] = useState<RescueTeam[]>(INITIAL_RESCUE_TEAMS);
  const [routePlans] = useState<RescueRoutePlan[]>(INITIAL_ROUTE_PLANS);
  const [agents, setAgents] = useState<AIAgentState[]>(INITIAL_AGENTS);
  const [activityFeed, setActivityFeed] = useState<ActivityEvent[]>(INITIAL_ACTIVITY_FEED);
  const [isPipelineRunning, setIsPipelineRunning] = useState(false);

  const addDetectionsFromAnalysis = useCallback(
    (newDetections: DetectionRecord[], summaryTitle: string) => {
      setDetections((prev) => [...newDetections, ...prev]);
      const highestSeverity = newDetections.some((d) => d.severity === 'Critical')
        ? 'Critical'
        : newDetections.some((d) => d.severity === 'High')
          ? 'High'
          : 'Medium';

      setActivityFeed((prev) => [
        {
          id: `act-${Date.now()}`,
          timestamp: new Date().toISOString().slice(11, 16) + ' UTC',
          agentOrSource: 'Vision CV Agent',
          title: summaryTitle,
          severity: highestSeverity,
          locationName: newDetections[0]?.locationName ?? 'Uploaded Sector',
          isDemoData: true,
        },
        ...prev,
      ]);
    },
    [],
  );

  const dispatchRescueTeam = useCallback(
    (teamId: string, locationId: string) => {
      const targetLoc = affectedLocations.find((l) => l.id === locationId);
      const targetTeam = rescueTeams.find((t) => t.id === teamId);
      if (!targetLoc || !targetTeam) return;

      setRescueTeams((prev) =>
        prev.map((team) =>
          team.id === teamId
            ? { ...team, status: 'En Route', assignedLocationId: locationId }
            : team,
        ),
      );

      setActivityFeed((prev) => [
        {
          id: `act-dispatch-${Date.now()}`,
          timestamp: new Date().toISOString().slice(11, 16) + ' UTC',
          agentOrSource: 'Dispatch Planner',
          title: `Dispatched ${targetTeam.callsign} (${targetTeam.specialty}) to ${targetLoc.name}`,
          severity: targetLoc.severity,
          locationName: targetLoc.name,
          isDemoData: true,
        },
        ...prev,
      ]);
    },
    [affectedLocations, rescueTeams],
  );

  const recallRescueTeam = useCallback((teamId: string) => {
    setRescueTeams((prev) =>
      prev.map((team) =>
        team.id === teamId
          ? { ...team, status: 'Available', assignedLocationId: undefined }
          : team,
      ),
    );
  }, []);

  const runAgentPipeline = useCallback(async () => {
    if (isPipelineRunning) return;
    setIsPipelineRunning(true);

    // Reset all agents to Idle before sequential execution
    setAgents((prev) =>
      prev.map((a) => ({
        ...a,
        status: 'Idle',
        currentTask: 'Queued for coordinated multi-agent assessment cycle...',
      })),
    );

    for (let idx = 0; idx < INITIAL_AGENTS.length; idx++) {
      const template = INITIAL_AGENTS[idx];
      setAgents((prev) =>
        prev.map((a, i) =>
          i === idx
            ? {
                ...a,
                status: 'Running',
                currentTask: `Executing: ${template.currentTask}`,
              }
            : a,
        ),
      );

      await new Promise((resolve) => setTimeout(resolve, 650));

      const now = new Date().toISOString();
      setAgents((prev) =>
        prev.map((a, i) =>
          i === idx
            ? {
                ...template,
                status: 'Completed',
                lastRunAt: now,
              }
            : a,
        ),
      );
    }

    setActivityFeed((prev) => [
      {
        id: `act-pipe-${Date.now()}`,
        timestamp: new Date().toISOString().slice(11, 16) + ' UTC',
        agentOrSource: 'Agentic Orchestrator',
        title: 'Completed 5-agent disaster assessment & route optimization cycle',
        severity: 'Medium',
        locationName: 'All Active Sectors',
        isDemoData: true,
      },
      ...prev,
    ]);

    setIsPipelineRunning(false);
  }, [isPipelineRunning]);

  const resetDemoState = useCallback(() => {
    setDetections(INITIAL_DETECTION_RECORDS);
    setRescueTeams(INITIAL_RESCUE_TEAMS);
    setAgents(INITIAL_AGENTS);
    setActivityFeed(INITIAL_ACTIVITY_FEED);
    setSelectedMapLocationId(INITIAL_AFFECTED_LOCATIONS[0].id);
  }, []);

  const metrics = useMemo(() => {
    const damagedBuildings = affectedLocations.reduce((acc, loc) => acc + loc.damagedBuildings, 0);
    const peopleRequiringAssistance = affectedLocations.reduce(
      (acc, loc) => acc + loc.peopleAffected,
      0,
    );
    const highPriorityLocations = affectedLocations.filter(
      (loc) => loc.severity === 'Critical' || loc.severity === 'High',
    ).length;
    const availableRescueTeams = rescueTeams.filter((t) => t.status === 'Available').length;

    return {
      totalAffectedAreas: affectedLocations.length,
      damagedBuildings,
      peopleRequiringAssistance,
      highPriorityLocations,
      availableRescueTeams,
      totalRescueTeams: rescueTeams.length,
    };
  }, [affectedLocations, rescueTeams]);

  const value: DisasterContextValue = {
    activePage,
    setActivePage,
    selectedMapLocationId,
    setSelectedMapLocationId,
    affectedLocations,
    facilities,
    roadSegments,
    detections,
    rescueTeams,
    routePlans,
    agents,
    activityFeed,
    isPipelineRunning,
    addDetectionsFromAnalysis,
    dispatchRescueTeam,
    recallRescueTeam,
    runAgentPipeline,
    resetDemoState,
    metrics,
  };

  return <DisasterContext.Provider value={value}>{children}</DisasterContext.Provider>;
};

export function useDisaster(): DisasterContextValue {
  const ctx = useContext(DisasterContext);
  if (!ctx) throw new Error('useDisaster must be used within DisasterProvider');
  return ctx;
}
