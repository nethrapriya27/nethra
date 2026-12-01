export type PageId =
  | 'dashboard'
  | 'map'
  | 'image-analysis'
  | 'agents'
  | 'rescue-planning'
  | 'reports';

export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type DisasterType = 'Flood' | 'Cyclone' | 'Earthquake';

export interface AffectedLocation {
  id: string;
  name: string;
  sector: string;
  disasterType: DisasterType;
  severity: SeverityLevel;
  priorityScore: number; // 0 - 100
  coordinates: [number, number]; // [lat, lng]
  damagedBuildings: number;
  peopleAffected: number;
  waterDepthMeters?: number;
  roadAccess: 'Open' | 'Restricted' | 'Blocked';
  summary: string;
  detectedAt: string;
  isDemoData: true;
}

export interface Facility {
  id: string;
  name: string;
  type: 'Hospital' | 'Shelter';
  coordinates: [number, number];
  capacity: number;
  availableBeds: number;
  status: 'Operational' | 'Near Capacity' | 'Limited Power';
  contact: string;
  resources: string[];
}

export interface RoadSegment {
  id: string;
  name: string;
  status: 'Clear' | 'Partially Blocked' | 'Impassable';
  coordinates: [number, number][];
  hazardNote: string;
}

export interface BoundingBox {
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  width: number; // percentage 0-100
  height: number; // percentage 0-100
}

export interface DetectionRecord {
  id: string;
  locationId: string;
  locationName: string;
  objectType:
    | 'Collapsed Structure'
    | 'Flooded Residential Block'
    | 'Blocked Roadway'
    | 'Damaged Substation'
    | 'Roof Shearing'
    | 'Submerged Bridge';
  sourceType: 'Satellite' | 'Drone';
  severity: SeverityLevel;
  confidence: number; // 0 - 1
  coordinates: [number, number];
  timestamp: string;
  boundingBox: BoundingBox;
  notes: string;
  isDemoData: true;
}

export interface RescueTeam {
  id: string;
  callsign: string;
  specialty:
    | 'Swift-Water Rescue'
    | 'Urban Search & Rescue'
    | 'Emergency Medical'
    | 'Aerial Recon & Supply'
    | 'Heavy Engineering';
  personnel: number;
  status: 'Available' | 'Deployed' | 'En Route';
  baseCoordinates: [number, number];
  baseName: string;
  assignedLocationId?: string;
  equipment: string[];
  etaMinutes: number;
}

export interface RescueRoutePlan {
  id: string;
  locationId: string;
  locationName: string;
  teamId: string;
  teamCallsign: string;
  facilityId: string;
  facilityName: string;
  priorityRank: number;
  recommendedAction: string;
  distanceKm: number;
  estimatedMinutes: number;
  waypoints: [number, number][];
  rationale: string;
}

export type AgentStatus = 'Idle' | 'Running' | 'Completed' | 'Warning';

export interface AIAgentState {
  id: string;
  order: number;
  name: string;
  shortName: string;
  role: string;
  status: AgentStatus;
  currentTask: string;
  resultSummary: string;
  confidence: number;
  latencyMs: number;
  inputs: string[];
  outputs: string[];
  lastRunAt: string;
  isDemoData: true;
}

export interface ActivityEvent {
  id: string;
  timestamp: string;
  agentOrSource: string;
  title: string;
  severity: SeverityLevel;
  locationName: string;
  isDemoData: true;
}

export interface ImageAnalysisPreset {
  id: string;
  title: string;
  locationId: string;
  locationName: string;
  sourceType: 'Satellite' | 'Drone';
  disasterType: DisasterType;
  captureTimestamp: string;
  beforeLabel: string;
  afterLabel: string;
  overallSeverity: SeverityLevel;
  detections: DetectionRecord[];
}
