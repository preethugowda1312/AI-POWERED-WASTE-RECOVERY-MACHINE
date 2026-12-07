import * as ort from 'onnxruntime-web/wasm';
import type { PreprocessedFrame } from './preprocessing';

export type OnnxModelKey = 'wastewise' | 'iany';

export interface ModelScore {
  label: string;
  probability: number;
}

export const WASTEWISE_LABELS = [
  'battery',
  'biological',
  'cardboard',
  'glass',
  'metal',
  'paper',
  'plastic',
  'trash',
] as const;

export const IANY_LABELS = [
  'can',
  'glass',
  'organic',
  'other',
  'paper',
  'plastic_bottle',
  'plastic_other',
] as const;

const MODEL_PATHS: Record<OnnxModelKey, string> = {
  wastewise: '/models/wastewise-yolo.onnx',
  iany: '/models/iany-waste-v1.onnx',
};

let envConfigured = false;
const sessionCache = new Map<OnnxModelKey, Promise<ort.InferenceSession>>();

function configureOrtEnv() {
  if (envConfigured) return;
  ort.env.wasm.wasmPaths = {
    wasm: '/ort/ort-wasm-simd-threaded.wasm',
  };
  // Single-threaded WASM works reliably across standard localhost & Vercel deployments without COOP/COEP headers
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;
  envConfigured = true;
}

export function normalizeToProbabilities(values: Float32Array | number[]): number[] {
  const arr = Array.from(values);
  const sum = arr.reduce((acc, v) => acc + v, 0);
  const min = Math.min(...arr);
  const max = Math.max(...arr);

  // Already valid softmax distribution
  if (min >= -1e-4 && max <= 1.0001 && Math.abs(sum - 1.0) < 0.02) {
    return arr.map((v) => Math.max(0, v));
  }

  // Apply numerically stable softmax if raw logits were returned
  const exps = arr.map((v) => Math.exp(v - max));
  const expSum = exps.reduce((acc, v) => acc + v, 0) || 1;
  return exps.map((v) => v / expSum);
}

export async function getOnnxSession(key: OnnxModelKey): Promise<ort.InferenceSession> {
  configureOrtEnv();
  if (!sessionCache.has(key)) {
    const promise = ort.InferenceSession.create(MODEL_PATHS[key], {
      executionProviders: ['wasm'],
      graphOptimizationLevel: 'all',
    }).catch((err) => {
      sessionCache.delete(key);
      throw err;
    });
    sessionCache.set(key, promise);
  }
  return sessionCache.get(key)!;
}

export async function preloadOnnxModels(keys: OnnxModelKey[] = ['wastewise', 'iany']): Promise<void> {
  await Promise.all(keys.map((k) => getOnnxSession(k)));
}

export async function runOnnxModel(
  key: OnnxModelKey,
  frame: PreprocessedFrame
): Promise<ModelScore[]> {
  const session = await getOnnxSession(key);
  const inputName = session.inputNames[0];
  const outputName = session.outputNames[0];

  const tensor =
    key === 'wastewise'
      ? new ort.Tensor('float32', frame.nchwFloat01, [1, 3, 224, 224])
      : new ort.Tensor('float32', frame.nhwcFloatNeg1To1, [1, 224, 224, 3]);

  const outputs = await session.run({ [inputName]: tensor });
  const rawData = outputs[outputName].data as Float32Array;
  const probs = normalizeToProbabilities(rawData);
  const labels = key === 'wastewise' ? WASTEWISE_LABELS : IANY_LABELS;

  return labels
    .map((label, idx) => ({
      label,
      probability: probs[idx] ?? 0,
    }))
    .sort((a, b) => b.probability - a.probability);
}

/**
 * Fuses WasteWise (8-class YOLOv8n-cls) and iAny (7-class MobileNetV2)
 * into a unified probability distribution without diluting plastic confidence
 * across competing sub-labels.
 */
export async function runHybridOnnxEnsemble(frame: PreprocessedFrame): Promise<ModelScore[]> {
  const [wastewiseScores, ianyScores] = await Promise.all([
    runOnnxModel('wastewise', frame),
    runOnnxModel('iany', frame),
  ]);

  const wMap = new Map(wastewiseScores.map((s) => [s.label, s.probability]));
  const iMap = new Map(ianyScores.map((s) => [s.label, s.probability]));

  const wwPlastic = wMap.get('plastic') ?? 0;
  const iBottle = iMap.get('plastic_bottle') ?? 0;
  const iOtherPlastic = iMap.get('plastic_other') ?? 0;

  // Route WasteWise's plastic mass to the winning plastic sub-class from iAny
  // instead of splitting 50/50 and pushing confident detections below the 60% gate.
  const isFilmOrWrapper = iOtherPlastic > iBottle * 1.25 && iOtherPlastic > 0.35;
  const plasticBottleScore = isFilmOrWrapper
    ? 0.35 * iBottle
    : 0.65 * wwPlastic + 0.35 * iBottle;
  const plasticOtherScore = isFilmOrWrapper
    ? 0.55 * wwPlastic + 0.45 * iOtherPlastic
    : 0.35 * iOtherPlastic;

  const fused: Record<string, number> = {
    biological: 0.5 * (wMap.get('biological') ?? 0) + 0.5 * (iMap.get('organic') ?? 0),
    plastic_bottle: plasticBottleScore,
    plastic_other: plasticOtherScore,
    paper: 0.55 * (wMap.get('paper') ?? 0) + 0.45 * (iMap.get('paper') ?? 0),
    cardboard: 0.85 * (wMap.get('cardboard') ?? 0) + 0.15 * (iMap.get('paper') ?? 0),
    metal: 0.55 * (wMap.get('metal') ?? 0) + 0.45 * (iMap.get('can') ?? 0),
    glass: 0.55 * (wMap.get('glass') ?? 0) + 0.45 * (iMap.get('glass') ?? 0),
    trash: 0.55 * (wMap.get('trash') ?? 0) + 0.45 * (iMap.get('other') ?? 0),
    battery: 0.9 * (wMap.get('battery') ?? 0),
  };

  const sum = Object.values(fused).reduce((acc, v) => acc + v, 0) || 1;
  return Object.entries(fused)
    .map(([label, score]) => ({
      label,
      probability: score / sum,
    }))
    .sort((a, b) => b.probability - a.probability);
}
