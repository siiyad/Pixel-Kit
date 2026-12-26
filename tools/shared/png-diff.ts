import fs from 'node:fs';
import { PNG } from 'pngjs';

export interface PixelDiffResult {
  diffPercent: number;
  changedPixels: number;
  totalPixels: number;
  meanDelta: number;
}

export function computePngVariance(filePath: string): number {
  const buffer = fs.readFileSync(filePath);
  const png = PNG.sync.read(buffer);
  const { data, width, height } = png;
  const count = width * height;
  if (count === 0) return 0;

  let sum = 0;
  let sumSq = 0;
  // Sample every 4th pixel for speed while staying accurate
  const step = 4;
  let sampled = 0;
  for (let i = 0; i < data.length; i += 4 * step) {
    const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    sum += luma;
    sumSq += luma * luma;
    sampled++;
  }
  if (sampled === 0) return 0;
  const mean = sum / sampled;
  return Math.max(0, sumSq / sampled - mean * mean);
}

export function diffPngFiles(pathA: string, pathB: string, channelThreshold = 10): PixelDiffResult {
  const imgA = PNG.sync.read(fs.readFileSync(pathA));
  const imgB = PNG.sync.read(fs.readFileSync(pathB));
  const width = Math.min(imgA.width, imgB.width);
  const height = Math.min(imgA.height, imgB.height);
  const totalPixels = width * height;
  if (totalPixels === 0) {
    return { diffPercent: 0, changedPixels: 0, totalPixels: 0, meanDelta: 0 };
  }

  let changedPixels = 0;
  let totalDelta = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idxA = (y * imgA.width + x) * 4;
      const idxB = (y * imgB.width + x) * 4;
      const dr = Math.abs(imgA.data[idxA] - imgB.data[idxB]);
      const dg = Math.abs(imgA.data[idxA + 1] - imgB.data[idxB + 1]);
      const db = Math.abs(imgA.data[idxA + 2] - imgB.data[idxB + 2]);
      const maxChannel = Math.max(dr, dg, db);
      totalDelta += (dr + dg + db) / 3;
      if (maxChannel >= channelThreshold) {
        changedPixels++;
      }
    }
  }

  return {
    diffPercent: Number(((changedPixels / totalPixels) * 100).toFixed(2)),
    changedPixels,
    totalPixels,
    meanDelta: Number((totalDelta / totalPixels).toFixed(2)),
  };
}
