export interface PreprocessedFrame {
  nchwFloat01: Float32Array; // [1, 3, 224, 224] in [0, 1] for YOLOv8n-cls
  nhwcFloatNeg1To1: Float32Array; // [1, 224, 224, 3] in [-1, 1] for MobileNetV2
  canvas224: HTMLCanvasElement;
  previewDataUrl: string;
}

const TARGET_SIZE = 224;

/**
 * Center-crops any video/image/canvas source to a square, resizes to 224x224,
 * and builds normalized tensors for both YOLOv8n-cls and MobileNetV2 ONNX models.
 */
export function preprocessImageSource(
  source: HTMLVideoElement | HTMLImageElement | HTMLCanvasElement,
  size: number = TARGET_SIZE
): PreprocessedFrame {
  const srcWidth =
    source instanceof HTMLVideoElement
      ? source.videoWidth
      : source instanceof HTMLImageElement
        ? source.naturalWidth || source.width
        : source.width;
  const srcHeight =
    source instanceof HTMLVideoElement
      ? source.videoHeight
      : source instanceof HTMLImageElement
        ? source.naturalHeight || source.height
        : source.height;

  if (!srcWidth || !srcHeight) {
    throw new Error('Image source has zero dimensions. Ensure camera or image is loaded.');
  }

  const side = Math.min(srcWidth, srcHeight);
  const sx = Math.floor((srcWidth - side) / 2);
  const sy = Math.floor((srcHeight - side) / 2);

  const canvas224 = document.createElement('canvas');
  canvas224.width = size;
  canvas224.height = size;
  const ctx = canvas224.getContext('2d', { willReadFrequently: true });
  if (!ctx) {
    throw new Error('Unable to acquire 2D canvas context for preprocessing.');
  }

  ctx.drawImage(source, sx, sy, side, side, 0, 0, size, size);
  const imageData = ctx.getImageData(0, 0, size, size);
  const { data } = imageData;

  const pixelCount = size * size;
  const nchwFloat01 = new Float32Array(3 * pixelCount);
  const nhwcFloatNeg1To1 = new Float32Array(3 * pixelCount);

  for (let i = 0; i < pixelCount; i++) {
    const rgbaIdx = i * 4;
    const r = data[rgbaIdx];
    const g = data[rgbaIdx + 1];
    const b = data[rgbaIdx + 2];

    // NCHW [0, 1]
    nchwFloat01[i] = r / 255.0;
    nchwFloat01[pixelCount + i] = g / 255.0;
    nchwFloat01[2 * pixelCount + i] = b / 255.0;

    // NHWC [-1, 1]
    const nhwcIdx = i * 3;
    nhwcFloatNeg1To1[nhwcIdx] = r / 127.5 - 1.0;
    nhwcFloatNeg1To1[nhwcIdx + 1] = g / 127.5 - 1.0;
    nhwcFloatNeg1To1[nhwcIdx + 2] = b / 127.5 - 1.0;
  }

  const previewDataUrl = canvas224.toDataURL('image/jpeg', 0.8);

  return {
    nchwFloat01,
    nhwcFloatNeg1To1,
    canvas224,
    previewDataUrl,
  };
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image for analysis.'));
    img.src = src;
  });
}
