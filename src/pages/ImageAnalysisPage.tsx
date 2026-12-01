import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  ImagePlus,
  Loader2,
  ScanSearch,
  SlidersHorizontal,
  Sparkles,
  Upload,
} from 'lucide-react';
import { SAMPLE_IMAGE_PRESETS } from '../data/demoDisasterData';
import { useDisaster } from '../context/DisasterContext';
import { analyzeDisasterImagery } from '../services/aiAssessmentService';
import { DetectionRecord, DisasterType, SeverityLevel } from '../types/disaster';
import { buildSampleAerialPair } from '../utils/sampleImagery';
import { DemoDataBadge, SEVERITY_HEX, SeverityBadge } from '../components/ui/SeverityBadge';

export const ImageAnalysisPage: React.FC = () => {
  const { addDetectionsFromAnalysis, affectedLocations } = useDisaster();

  const [selectedPresetId, setSelectedPresetId] = useState<string>(SAMPLE_IMAGE_PRESETS[0].id);
  const [sourceType, setSourceType] = useState<'Satellite' | 'Drone'>('Satellite');
  const [disasterType, setDisasterType] = useState<DisasterType>('Cyclone');
  const [targetLocationId, setTargetLocationId] = useState<string>(affectedLocations[0].id);

  const [uploadedAfterUrl, setUploadedAfterUrl] = useState<string | null>(null);
  const [uploadedBeforeUrl, setUploadedBeforeUrl] = useState<string | null>(null);
  const [uploadedFileName, setUploadedFileName] = useState<string>('');

  const [customDetections, setCustomDetections] = useState<DetectionRecord[] | null>(null);
  const [customSeverity, setCustomSeverity] = useState<SeverityLevel | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [showBoundingBoxes, setShowBoundingBoxes] = useState(true);
  const [viewMode, setViewMode] = useState<'detections' | 'compare'>('detections');
  const [sliderPercent, setSliderPercent] = useState(52);
  const [selectedDetectionId, setSelectedDetectionId] = useState<string | null>(null);

  const activePreset = useMemo(
    () => SAMPLE_IMAGE_PRESETS.find((p) => p.id === selectedPresetId) ?? SAMPLE_IMAGE_PRESETS[0],
    [selectedPresetId],
  );

  const afterImageSrc = useMemo(() => {
    if (uploadedAfterUrl) return uploadedAfterUrl;
    return buildSampleAerialPair(activePreset.disasterType, 'after');
  }, [uploadedAfterUrl, activePreset.disasterType]);

  const beforeImageSrc = useMemo(() => {
    if (uploadedBeforeUrl) return uploadedBeforeUrl;
    const type = uploadedAfterUrl ? disasterType : activePreset.disasterType;
    return buildSampleAerialPair(type, 'before');
  }, [uploadedBeforeUrl, uploadedAfterUrl, disasterType, activePreset.disasterType]);

  const activeDetections = customDetections ?? activePreset.detections;
  const activeSeverity = customSeverity ?? activePreset.overallSeverity;

  const handleSelectPreset = (presetId: string) => {
    const preset = SAMPLE_IMAGE_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setSelectedPresetId(presetId);
    setUploadedAfterUrl(null);
    setUploadedBeforeUrl(null);
    setUploadedFileName('');
    setCustomDetections(null);
    setCustomSeverity(null);
    setSourceType(preset.sourceType);
    setDisasterType(preset.disasterType);
    setSelectedDetectionId(null);
  };

  const readImageFile = (file: File, slot: 'after' | 'before') => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      if (slot === 'after') {
        setUploadedAfterUrl(reader.result);
        setUploadedFileName(file.name);
        setCustomDetections(null);
        setCustomSeverity(null);
      } else {
        setUploadedBeforeUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleFileUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    slot: 'after' | 'before',
  ) => {
    const file = e.target.files?.[0];
    if (file) readImageFile(file, slot);
  };

  const handleFileDrop = (
    e: React.DragEvent<HTMLLabelElement>,
    slot: 'after' | 'before',
  ) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      readImageFile(file, slot);
    }
  };

  const handleRunAnalysis = async () => {
    setIsAnalyzing(true);
    setSelectedDetectionId(null);

    const loc =
      affectedLocations.find((l) => l.id === targetLocationId) ?? affectedLocations[0];

    const response = await analyzeDisasterImagery({
      fileName: uploadedFileName || `${activePreset.title}.tif`,
      sourceType,
      disasterType,
      locationName: loc.name,
      coordinates: loc.coordinates,
    });

    setCustomDetections(response.detections);
    setCustomSeverity(response.overallSeverity);
    addDetectionsFromAnalysis(
      response.detections,
      `Analyzed ${sourceType} imagery (${uploadedFileName || activePreset.title}) → ${response.detections.length} objects flagged`,
    );
    setIsAnalyzing(false);
    setViewMode('detections');
  };

  return (
    <div className="space-y-6">
      {/* Top Controls & Sample Presets */}
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {/* Upload & Configuration Card */}
        <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Upload Satellite or Drone Imagery
              </h2>
              <p className="text-xs text-slate-400">
                Upload PNG/JPG/WebP aerial captures or pick a built-in demo tile to run CV damage
                assessment
              </p>
            </div>
            <DemoDataBadge label="DEMO CV ENGINE" />
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {/* Post-Disaster / Main Upload */}
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleFileDrop(e, 'after')}
              className="group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-navy-600 bg-navy-950/70 p-4 text-center transition hover:border-teal-400/70 hover:bg-navy-900"
            >
              <Upload className="mb-2 h-6 w-6 text-teal-400 transition group-hover:scale-110" />
              <span className="text-xs font-semibold text-slate-200">
                {uploadedFileName ? `After Image: ${uploadedFileName}` : 'Upload Post-Disaster Image'}
              </span>
              <span className="mt-1 text-[11px] text-slate-400">
                Drop or browse satellite / UAV aerial capture
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'after')}
                className="hidden"
              />
            </label>

            {/* Pre-Disaster Optional Upload */}
            <label
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => handleFileDrop(e, 'before')}
              className="group flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-navy-700 bg-navy-950/50 p-4 text-center transition hover:border-sky-400/70 hover:bg-navy-900"
            >
              <ImagePlus className="mb-2 h-6 w-6 text-sky-400 transition group-hover:scale-110" />
              <span className="text-xs font-semibold text-slate-200">
                {uploadedBeforeUrl
                  ? 'Before Baseline Uploaded'
                  : 'Optional: Upload Before-Event Image'}
              </span>
              <span className="mt-1 text-[11px] text-slate-400">
                Drop or browse for Before / After comparison
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'before')}
                className="hidden"
              />
            </label>
          </div>

          {/* Parameters + Run Detection Button */}
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 rounded-xl border border-navy-700 bg-navy-950 p-1 text-xs">
              {(['Satellite', 'Drone'] as const).map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSourceType(src)}
                  className={`rounded-lg px-3 py-1.5 font-medium transition ${
                    sourceType === src
                      ? 'bg-teal-500 text-navy-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {src}
                </button>
              ))}
            </div>

            <select
              aria-label="Select hazard type"
              value={disasterType}
              onChange={(e) => setDisasterType(e.target.value as DisasterType)}
              className="rounded-xl border border-navy-700 bg-navy-950 px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
            >
              <option value="Flood">Hazard: Flood</option>
              <option value="Cyclone">Hazard: Cyclone</option>
              <option value="Earthquake">Hazard: Earthquake</option>
            </select>

            <select
              aria-label="Select target sector"
              value={targetLocationId}
              onChange={(e) => setTargetLocationId(e.target.value)}
              className="min-w-[180px] flex-1 rounded-xl border border-navy-700 bg-navy-950 px-3 py-2 text-xs text-slate-200 focus:border-teal-500 focus:outline-none"
            >
              {affectedLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  Sector: {loc.name}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-teal-500 to-sky-500 px-4 py-2 text-xs font-bold text-navy-950 shadow-md transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Running Vision AI...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Run Damage Assessment
                </>
              )}
            </button>
          </div>
        </div>

        {/* Sample Imagery Presets */}
        <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-5">
          <h2 className="text-sm font-semibold text-white">Built-In Demo Captures</h2>
          <p className="mb-3 text-xs text-slate-400">
            Select a sample scenario to preview bounding boxes &amp; before/after delta
          </p>
          <div className="space-y-2">
            {SAMPLE_IMAGE_PRESETS.map((preset) => {
              const isSelected = !uploadedAfterUrl && selectedPresetId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-teal-500/60 bg-teal-500/10'
                      : 'border-navy-700/70 bg-navy-950/60 hover:border-navy-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-white">
                      {preset.title}
                    </span>
                    <SeverityBadge severity={preset.overallSeverity} />
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {preset.sourceType} · {preset.disasterType} · {preset.detections.length}{' '}
                    detections
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Viewport: Detections Overlay OR Before/After Split Comparison */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-5 xl:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <ScanSearch className="h-5 w-5 text-teal-400" />
              <div>
                <h3 className="text-sm font-semibold text-white">
                  {uploadedFileName || activePreset.title}
                </h3>
                <p className="text-[11px] text-slate-400">
                  {sourceType} Feed · Overall Damage Severity:{' '}
                  <span className="font-semibold text-slate-200">{activeSeverity}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-xl border border-navy-700 bg-navy-950 p-1 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('detections')}
                  className={`rounded-lg px-3 py-1 font-medium transition ${
                    viewMode === 'detections'
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Bounding Boxes
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('compare')}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1 font-medium transition ${
                    viewMode === 'compare'
                      ? 'bg-teal-500/20 text-teal-300'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Before / After
                </button>
              </div>

              {viewMode === 'detections' && (
                <button
                  type="button"
                  onClick={() => setShowBoundingBoxes((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-navy-700 bg-navy-950 px-3 py-1.5 text-xs text-slate-300 hover:text-white"
                >
                  {showBoundingBoxes ? (
                    <>
                      <EyeOff className="h-3.5 w-3.5 text-teal-400" /> Hide Boxes
                    </>
                  ) : (
                    <>
                      <Eye className="h-3.5 w-3.5 text-teal-400" /> Show Boxes
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Image Stage */}
          <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-navy-700 bg-navy-950">
            {isAnalyzing && (
              <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-navy-950/80 backdrop-blur-sm">
                <Loader2 className="h-8 w-8 animate-spin text-teal-400" />
                <p className="mt-3 text-xs font-semibold text-white">
                  Running simulated Vision CV &amp; Damage Grader...
                </p>
                <p className="mt-1 text-[11px] text-orange-300">DEMO DATA INFERENCE</p>
              </div>
            )}

            {viewMode === 'detections' ? (
              <>
                <img
                  src={afterImageSrc}
                  alt="Disaster aerial assessment preview"
                  className="h-full w-full object-cover"
                />

                {/* Bounding Box Overlays */}
                {showBoundingBoxes &&
                  activeDetections.map((det) => {
                    const color = SEVERITY_HEX[det.severity];
                    const isFocused = selectedDetectionId === det.id;
                    return (
                      <button
                        key={det.id}
                        type="button"
                        onClick={() => setSelectedDetectionId(det.id)}
                        style={{
                          left: `${det.boundingBox.x}%`,
                          top: `${det.boundingBox.y}%`,
                          width: `${det.boundingBox.width}%`,
                          height: `${det.boundingBox.height}%`,
                          borderColor: color,
                          backgroundColor: isFocused ? `${color}30` : `${color}14`,
                          boxShadow: isFocused ? `0 0 0 2px ${color}` : undefined,
                        }}
                        className="absolute rounded border-2 text-left transition hover:brightness-125"
                      >
                        <span
                          style={{ backgroundColor: color }}
                          className="absolute -top-5 left-0 whitespace-nowrap rounded px-1.5 py-0.5 font-mono text-[10px] font-bold text-navy-950 shadow"
                        >
                          {det.objectType} · {Math.round(det.confidence * 100)}%
                        </span>
                      </button>
                    );
                  })}
              </>
            ) : (
              /* Interactive Before & After Split Slider */
              <div className="relative h-full w-full select-none">
                <img
                  src={afterImageSrc}
                  alt="Post-disaster aerial view"
                  className="h-full w-full object-cover"
                />
                <div
                  className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-teal-400"
                  style={{ width: `${sliderPercent}%` }}
                >
                  <img
                    src={beforeImageSrc}
                    alt="Pre-disaster baseline aerial view"
                    className="h-full max-w-none object-cover"
                    style={{ width: `${(100 / Math.max(sliderPercent, 1)) * 100}%` }}
                  />
                </div>

                {/* Labels */}
                <span className="absolute left-3 top-3 rounded-md bg-navy-950/85 px-2.5 py-1 font-mono text-[11px] font-semibold text-sky-300">
                  BEFORE · {uploadedBeforeUrl ? 'Uploaded Baseline' : activePreset.beforeLabel}
                </span>
                <span className="absolute right-3 top-3 rounded-md bg-navy-950/85 px-2.5 py-1 font-mono text-[11px] font-semibold text-orange-300">
                  AFTER · {uploadedFileName || activePreset.afterLabel}
                </span>

                {/* Range Slider Control */}
                <input
                  type="range"
                  min={5}
                  max={95}
                  value={sliderPercent}
                  onChange={(e) => setSliderPercent(Number(e.target.value))}
                  aria-label="Before and after comparison slider"
                  className="absolute inset-x-0 bottom-3 z-20 mx-auto w-3/4 cursor-ew-resize accent-teal-400"
                />
              </div>
            )}
          </div>
        </div>

        {/* Detected Objects & Severity Panel */}
        <div className="rounded-2xl border border-navy-700/80 bg-navy-900/90 p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white">
                Detected Objects ({activeDetections.length})
              </h3>
              <p className="text-[11px] text-slate-400">
                Click an item to highlight its bounding box
              </p>
            </div>
            <SeverityBadge severity={activeSeverity} size="md" />
          </div>

          <div className="space-y-2.5">
            {activeDetections.map((det) => {
              const isSelected = selectedDetectionId === det.id;
              return (
                <button
                  key={det.id}
                  type="button"
                  onClick={() => {
                    setSelectedDetectionId(det.id);
                    setViewMode('detections');
                    setShowBoundingBoxes(true);
                  }}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-teal-500/70 bg-teal-500/10'
                      : 'border-navy-700/70 bg-navy-950/60 hover:border-navy-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-white">{det.objectType}</span>
                    <SeverityBadge severity={det.severity} />
                  </div>
                  <p className="mt-1.5 text-[11px] leading-relaxed text-slate-300">{det.notes}</p>
                  <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-400">
                    <span>Confidence: {Math.round(det.confidence * 100)}%</span>
                    <span>
                      {det.coordinates[0].toFixed(4)}, {det.coordinates[1].toFixed(4)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-start gap-2 rounded-xl border border-navy-700 bg-navy-950/70 p-3 text-[11px] text-slate-400">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
            <span>
              Detections from this analyzer are synced with the{' '}
              <strong className="text-slate-200">Reports</strong> ledger and tagged as{' '}
              <strong className="text-orange-300">DEMO DATA</strong>.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
