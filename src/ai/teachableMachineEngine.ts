import * as tf from '@tensorflow/tfjs';
import type { ModelScore } from './onnxEngine';

export interface TeachableMachineModel {
  url: string;
  labels: string[];
  imageSize: number;
  model: tf.LayersModel;
}

const tmCache = new Map<string, TeachableMachineModel>();

export function normalizeTeachableMachineUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    throw new Error('Please enter a valid Teachable Machine model URL.');
  }
  let normalized = trimmed;
  if (normalized.endsWith('model.json')) {
    normalized = normalized.slice(0, -'model.json'.length);
  }
  if (!normalized.endsWith('/')) {
    normalized += '/';
  }
  return normalized;
}

export async function loadTeachableMachineModel(rawUrl: string): Promise<TeachableMachineModel> {
  const baseUrl = normalizeTeachableMachineUrl(rawUrl);
  if (tmCache.has(baseUrl)) {
    return tmCache.get(baseUrl)!;
  }

  const metaRes = await fetch(`${baseUrl}metadata.json`);
  if (!metaRes.ok) {
    throw new Error(`Failed to fetch Teachable Machine metadata.json (HTTP ${metaRes.status}).`);
  }

  const metadata = (await metaRes.json()) as {
    labels?: unknown;
    imageSize?: number;
  };

  if (!Array.isArray(metadata.labels) || metadata.labels.length === 0) {
    throw new Error('Invalid Teachable Machine metadata.json: missing class labels.');
  }

  const labels = metadata.labels.map((l) => String(l));
  const imageSize = typeof metadata.imageSize === 'number' && metadata.imageSize > 0 ? metadata.imageSize : 224;
  const model = await tf.loadLayersModel(`${baseUrl}model.json`);

  const loaded: TeachableMachineModel = {
    url: baseUrl,
    labels,
    imageSize,
    model,
  };
  tmCache.set(baseUrl, loaded);
  return loaded;
}

export async function runTeachableMachineInference(
  tm: TeachableMachineModel,
  canvasSource: HTMLCanvasElement
): Promise<ModelScore[]> {
  const probs = tf.tidy(() => {
    const imgTensor = tf.browser.fromPixels(canvasSource);
    const resized =
      canvasSource.width !== tm.imageSize || canvasSource.height !== tm.imageSize
        ? tf.image.resizeBilinear(imgTensor, [tm.imageSize, tm.imageSize])
        : imgTensor.toFloat();
    // Teachable Machine standard normalization: [-1, 1]
    const normalized = resized.toFloat().div(127.5).sub(1.0);
    const batched = normalized.expandDims(0);
    const prediction = tm.model.predict(batched) as tf.Tensor;
    return prediction.dataSync();
  });

  return tm.labels
    .map((label, idx) => ({
      label,
      probability: Number(probs[idx] ?? 0),
    }))
    .sort((a, b) => b.probability - a.probability);
}
