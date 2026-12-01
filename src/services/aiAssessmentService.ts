import { DetectionRecord, DisasterType, SeverityLevel } from '../types/disaster';

export interface AnalyzeImageryRequest {
  fileName: string;
  sourceType: 'Satellite' | 'Drone';
  disasterType: DisasterType;
  locationName: string;
  coordinates: [number, number];
}

export interface AnalyzeImageryResponse {
  mode: 'demo' | 'live-api';
  overallSeverity: SeverityLevel;
  detections: DetectionRecord[];
  processingTimeMs: number;
}

/**
 * Service abstraction layer for future real AI Vision & Multi-Agent backend integration.
 * Replace `analyzeDisasterImagery` body with a `fetch('/api/v1/assess-imagery', ...)` call
 * when connecting live PyTorch/YOLO/VLM inference endpoints.
 */
export async function analyzeDisasterImagery(
  req: AnalyzeImageryRequest,
): Promise<AnalyzeImageryResponse> {
  const start = performance.now();
  // Simulated inference delay to demonstrate realistic loading states
  await new Promise((resolve) => setTimeout(resolve, 1100));

  const seed = req.fileName.length + req.disasterType.length;
  const now = new Date().toISOString();

  const primaryType: DetectionRecord['objectType'] =
    req.disasterType === 'Flood'
      ? 'Flooded Residential Block'
      : req.disasterType === 'Cyclone'
        ? 'Roof Shearing'
        : 'Collapsed Structure';

  const secondaryType: DetectionRecord['objectType'] =
    req.disasterType === 'Flood' ? 'Submerged Bridge' : 'Blocked Roadway';

  const overallSeverity: SeverityLevel =
    seed % 3 === 0 ? 'Critical' : seed % 2 === 0 ? 'High' : 'Medium';

  const detections: DetectionRecord[] = [
    {
      id: `det-upload-${Date.now()}-1`,
      locationId: 'loc-custom',
      locationName: req.locationName,
      objectType: primaryType,
      sourceType: req.sourceType,
      severity: overallSeverity,
      confidence: 0.91,
      coordinates: req.coordinates,
      timestamp: now,
      boundingBox: { x: 16, y: 20, width: 30, height: 28 },
      notes: `Simulated ${req.sourceType.toLowerCase()} vision pass on "${req.fileName}" (DEMO DATA).`,
      isDemoData: true,
    },
    {
      id: `det-upload-${Date.now()}-2`,
      locationId: 'loc-custom',
      locationName: req.locationName,
      objectType: secondaryType,
      sourceType: req.sourceType,
      severity: overallSeverity === 'Critical' ? 'High' : 'Medium',
      confidence: 0.86,
      coordinates: [req.coordinates[0] + 0.0021, req.coordinates[1] - 0.0018],
      timestamp: now,
      boundingBox: { x: 52, y: 54, width: 34, height: 21 },
      notes: 'Simulated access corridor obstruction detected (DEMO DATA).',
      isDemoData: true,
    },
    {
      id: `det-upload-${Date.now()}-3`,
      locationId: 'loc-custom',
      locationName: req.locationName,
      objectType: 'Damaged Substation',
      sourceType: req.sourceType,
      severity: 'Medium',
      confidence: 0.82,
      coordinates: [req.coordinates[0] - 0.0015, req.coordinates[1] + 0.0024],
      timestamp: now,
      boundingBox: { x: 60, y: 18, width: 22, height: 20 },
      notes: 'Simulated utility perimeter anomaly flagged for field check (DEMO DATA).',
      isDemoData: true,
    },
  ];

  return {
    mode: 'demo',
    overallSeverity,
    detections,
    processingTimeMs: Math.round(performance.now() - start),
  };
}
