import {
  CATEGORY_META,
  UNCERTAIN_MESSAGE,
  evaluateConfidenceTier,
  resolveWasteEntry,
} from '../config/wasteMapping';
import type {
  AIEngineId,
  ClassificationResult,
  DetectionSource,
  RawPrediction,
} from '../types/waste';
import {
  type ModelScore,
  runHybridOnnxEnsemble,
  runOnnxModel,
} from './onnxEngine';
import { preprocessImageSource } from './preprocessing';
import {
  type TeachableMachineModel,
  runTeachableMachineInference,
} from './teachableMachineEngine';

export const ENGINE_METADATA: Record<
  AIEngineId,
  { name: string; badge: string; description: string }
> = {
  hybrid: {
    name: 'Hybrid Waste Ensemble (WasteWise + iAny)',
    badge: 'ONNX Dual-Net',
    description:
      'Combines WasteWise YOLOv8n-cls (8 classes) and iAny MobileNetV2 (7 classes) in-browser to separate organic, recyclable dry, and non-recyclable dry film/trash.',
  },
  wastewise: {
    name: 'WasteWise YOLOv8n-cls',
    badge: '8-Class ONNX',
    description:
      'Apache-2.0 YOLOv8n-cls model trained on 15k waste images (battery, biological, cardboard, glass, metal, paper, plastic, trash).',
  },
  iany: {
    name: 'iAny MobileNetV2 Waste-v1',
    badge: '7-Class ONNX',
    description:
      'CC-BY-4.0 MobileNetV2 model distinguishing plastic_bottle vs plastic_other, plus can, glass, organic, paper, and other.',
  },
  teachable_machine: {
    name: 'Custom Teachable Machine (TF.js)',
    badge: 'Custom TF.js',
    description:
      'Runs your exported Google Teachable Machine image classification model directly in the browser.',
  },
  backend_api: {
    name: 'Python FastAPI ONNX Service',
    badge: 'REST API',
    description:
      'Delegates classification to the local/remote FastAPI /api/classify endpoint powered by onnxruntime.',
  },
  demo: {
    name: 'Demo / Test Sample Mode',
    badge: 'Test Mode',
    description:
      'Curated test samples for verifying bin routing and confidence thresholds when no physical waste item or camera is available.',
  },
};

function buildClassificationResult(
  scores: ModelScore[],
  engineUsed: AIEngineId,
  inferenceTimeMs: number,
  source: DetectionSource,
  imageDataUrl?: string,
  isDemoMode = false
): ClassificationResult {
  const top = scores[0] ?? { label: 'trash', probability: 0 };
  const confidencePercent = Math.round(top.probability * 1000) / 10;
  const confidenceTier = evaluateConfidenceTier(confidencePercent);

  const topPredictions: RawPrediction[] = scores.slice(0, 4).map((s) => {
    const mapped = resolveWasteEntry(s.label);
    return {
      label: s.label,
      normalizedLabel: mapped.displayName,
      confidence: s.probability,
      mappedCategory: mapped.category,
    };
  });

  if (confidenceTier === 'LOW') {
    return {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      objectName: 'Unidentified Waste Item',
      rawLabel: top.label,
      category: 'UNCERTAIN',
      categoryLabel: CATEGORY_META.UNCERTAIN.label,
      bin: 'UNCERTAIN',
      binLabel: CATEGORY_META.UNCERTAIN.binLabel,
      recyclable: false,
      hazardous: false,
      confidence: confidencePercent,
      confidenceTier: 'LOW',
      explanation: `Top candidate "${top.label}" scored ${confidencePercent.toFixed(1)}%, which is below the 60% minimum confidence gate.`,
      disposalInstruction: UNCERTAIN_MESSAGE,
      recyclingTip:
        'Center a single item under even lighting, avoid busy backgrounds, and capture again.',
      topPredictions,
      engineUsed,
      engineDisplayName: ENGINE_METADATA[engineUsed].name,
      inferenceTimeMs,
      source,
      isDemoMode,
      imageDataUrl,
    };
  }

  const entry = resolveWasteEntry(top.label);
  const meta = CATEGORY_META[entry.category];

  return {
    id: crypto.randomUUID(),
    timestamp: new Date().toISOString(),
    objectName: entry.displayName,
    rawLabel: top.label,
    category: entry.category,
    categoryLabel: meta.label,
    bin: entry.bin,
    binLabel: meta.binLabel,
    recyclable: entry.recyclable,
    hazardous: entry.hazardous,
    confidence: confidencePercent,
    confidenceTier,
    explanation: entry.explanation,
    disposalInstruction: entry.disposalInstruction,
    recyclingTip: entry.recyclingTip,
    topPredictions,
    engineUsed,
    engineDisplayName: ENGINE_METADATA[engineUsed].name,
    inferenceTimeMs,
    source,
    isDemoMode,
    imageDataUrl,
  };
}

export async function classifyFrame(options: {
  element: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement;
  engine: AIEngineId;
  source: DetectionSource;
  teachableMachine?: TeachableMachineModel | null;
  apiBaseUrl?: string;
}): Promise<ClassificationResult> {
  const { element, engine, source, teachableMachine, apiBaseUrl } = options;
  const frame = preprocessImageSource(element);
  const start = performance.now();

  if (engine === 'teachable_machine') {
    if (!teachableMachine) {
      throw new Error(
        'No Teachable Machine model loaded. Load a valid model URL first or switch to the built-in ONNX engine.'
      );
    }
    const scores = await runTeachableMachineInference(teachableMachine, frame.canvas224);
    return buildClassificationResult(
      scores,
      'teachable_machine',
      Math.round(performance.now() - start),
      source,
      frame.previewDataUrl
    );
  }

  if (engine === 'backend_api') {
    if (!apiBaseUrl) {
      throw new Error('Backend API URL is not configured.');
    }
    const blob = await new Promise<Blob | null>((resolve) =>
      frame.canvas224.toBlob(resolve, 'image/jpeg', 0.9)
    );
    if (!blob) throw new Error('Failed to encode frame for backend API.');
    const formData = new FormData();
    formData.append('file', blob, 'frame.jpg');
    const res = await fetch(`${apiBaseUrl.replace(/\/$/, '')}/api/classify`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Backend API error (${res.status}): ${errText}`);
    }
    const apiResult = (await res.json()) as ClassificationResult;
    return {
      ...apiResult,
      source,
      imageDataUrl: frame.previewDataUrl,
    };
  }

  let scores: ModelScore[];
  if (engine === 'wastewise') {
    scores = await runOnnxModel('wastewise', frame);
  } else if (engine === 'iany') {
    scores = await runOnnxModel('iany', frame);
  } else {
    scores = await runHybridOnnxEnsemble(frame);
  }

  return buildClassificationResult(
    scores,
    engine === 'demo' ? 'hybrid' : engine,
    Math.round(performance.now() - start),
    source,
    frame.previewDataUrl
  );
}

export interface DemoSampleDefinition {
  id: string;
  title: string;
  subtitle: string;
  svgPreview: string;
  scores: ModelScore[];
}

function makeSampleSvg(bg: string, accent: string, emojiLabel: string, caption: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="240" viewBox="0 0 320 240">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${bg}"/><stop offset="100%" stop-color="${accent}"/></linearGradient></defs>
    <rect width="320" height="240" rx="20" fill="url(#g)"/>
    <circle cx="160" cy="105" r="54" fill="rgba(255,255,255,0.16)"/>
    <text x="160" y="118" font-family="system-ui,sans-serif" font-size="38" font-weight="700" fill="#ffffff" text-anchor="middle">${emojiLabel}</text>
    <text x="160" y="188" font-family="system-ui,sans-serif" font-size="14" font-weight="600" fill="rgba(255,255,255,0.92)" text-anchor="middle">${caption}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const DEMO_TEST_SAMPLES: DemoSampleDefinition[] = [
  {
    id: 'demo-organic',
    title: 'Vegetable & Fruit Peels',
    subtitle: 'Organic / Wet Sample (High Confidence)',
    svgPreview: makeSampleSvg('#064e3b', '#10b981', 'ORG', 'Organic Kitchen Scraps'),
    scores: [
      { label: 'biological', probability: 0.94 },
      { label: 'trash', probability: 0.04 },
      { label: 'paper', probability: 0.02 },
    ],
  },
  {
    id: 'demo-recyclable-pet',
    title: 'Clear PET Water Bottle',
    subtitle: 'Recyclable / Dry Sample (High Confidence)',
    svgPreview: makeSampleSvg('#0c4a6e', '#0ea5e9', 'PET', 'Clean Plastic Bottle'),
    scores: [
      { label: 'plastic_bottle', probability: 0.91 },
      { label: 'glass', probability: 0.06 },
      { label: 'plastic_other', probability: 0.03 },
    ],
  },
  {
    id: 'demo-nonrecyclable-wrapper',
    title: 'Multilayer Foil Chip Wrapper',
    subtitle: 'Non-Recyclable / Dry Sample (Moderate-High)',
    svgPreview: makeSampleSvg('#78350f', '#f59e0b', 'MIX', 'Multilayer Laminated Film'),
    scores: [
      { label: 'plastic_other', probability: 0.84 },
      { label: 'trash', probability: 0.11 },
      { label: 'metal', probability: 0.05 },
    ],
  },
  {
    id: 'demo-cardboard',
    title: 'Corrugated Shipping Box',
    subtitle: 'Recyclable / Dry Sample (Moderate Confidence)',
    svgPreview: makeSampleSvg('#1e3a8a', '#3b82f6', 'BOX', 'Dry Corrugated Cardboard'),
    scores: [
      { label: 'cardboard', probability: 0.74 },
      { label: 'paper', probability: 0.21 },
      { label: 'trash', probability: 0.05 },
    ],
  },
  {
    id: 'demo-uncertain',
    title: 'Ambiguous Blurred Object',
    subtitle: 'Below 60% Confidence Gate Test',
    svgPreview: makeSampleSvg('#334155', '#64748b', '???', 'Low-Confidence Ambiguous Frame'),
    scores: [
      { label: 'trash', probability: 0.42 },
      { label: 'plastic_other', probability: 0.34 },
      { label: 'paper', probability: 0.24 },
    ],
  },
];

export function runDemoSampleClassification(sample: DemoSampleDefinition): ClassificationResult {
  return buildClassificationResult(
    sample.scores,
    'demo',
    12,
    'demo_sample',
    sample.svgPreview,
    true
  );
}
