export type WasteCategory =
  | 'ORGANIC_WET'
  | 'RECYCLABLE_DRY'
  | 'NON_RECYCLABLE_DRY'
  | 'UNCERTAIN';

export type BinDestination = 'WET_BIN' | 'DRY_BIN' | 'UNCERTAIN';

export type ConfidenceTier = 'HIGH' | 'MODERATE' | 'LOW';

export type AIEngineId =
  | 'hybrid'
  | 'wastewise'
  | 'iany'
  | 'teachable_machine'
  | 'backend_api'
  | 'demo';

export type DetectionSource = 'camera_capture' | 'realtime_stream' | 'image_upload' | 'demo_sample';

export interface RawPrediction {
  label: string;
  normalizedLabel: string;
  confidence: number; // 0..1
  mappedCategory: WasteCategory;
}

export interface WasteClassificationEntry {
  key: string;
  displayName: string;
  category: Exclude<WasteCategory, 'UNCERTAIN'>;
  bin: Exclude<BinDestination, 'UNCERTAIN'>;
  recyclable: boolean;
  hazardous?: boolean;
  examples: string[];
  explanation: string;
  disposalInstruction: string;
  recyclingTip: string;
  aliases: string[];
}

export interface ClassificationResult {
  id: string;
  timestamp: string;
  objectName: string;
  rawLabel: string;
  category: WasteCategory;
  categoryLabel: string;
  bin: BinDestination;
  binLabel: string;
  recyclable: boolean;
  hazardous?: boolean;
  confidence: number; // 0..100
  confidenceTier: ConfidenceTier;
  explanation: string;
  disposalInstruction: string;
  recyclingTip: string;
  topPredictions: RawPrediction[];
  engineUsed: AIEngineId;
  engineDisplayName: string;
  inferenceTimeMs: number;
  source: DetectionSource;
  isDemoMode: boolean;
  imageDataUrl?: string;
}

export interface DetectionRecord {
  id: string;
  serialNumber: number;
  objectName: string;
  rawLabel: string;
  category: Exclude<WasteCategory, 'UNCERTAIN'>;
  categoryLabel: string;
  bin: Exclude<BinDestination, 'UNCERTAIN'>;
  binLabel: string;
  confidence: number; // 0..100
  confidenceTier: ConfidenceTier;
  timestamp: string;
  source: DetectionSource;
  engineUsed: AIEngineId;
  isDemoMode: boolean;
  disposalInstruction: string;
  thumbnailDataUrl?: string;
}

export interface AnalyticsSummary {
  totalDetected: number;
  wetCount: number;
  dryCount: number;
  recyclableCount: number;
  nonRecyclableCount: number;
  segregationPercentage: number;
  recyclableOfDryPercentage: number;
  averageConfidence: number;
}

export interface ToastItem {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message?: string;
}

export type CameraStatus =
  | 'idle'
  | 'requesting'
  | 'active'
  | 'denied'
  | 'unavailable'
  | 'error';
