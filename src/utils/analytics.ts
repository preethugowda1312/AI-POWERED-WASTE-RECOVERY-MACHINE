import type { AnalyticsSummary, DetectionRecord } from '../types/waste';

export function computeAnalyticsSummary(records: DetectionRecord[]): AnalyticsSummary {
  const totalDetected = records.length;
  if (totalDetected === 0) {
    return {
      totalDetected: 0,
      wetCount: 0,
      dryCount: 0,
      recyclableCount: 0,
      nonRecyclableCount: 0,
      segregationPercentage: 0,
      recyclableOfDryPercentage: 0,
      averageConfidence: 0,
    };
  }

  let wetCount = 0;
  let recyclableCount = 0;
  let nonRecyclableCount = 0;
  let confidenceSum = 0;

  for (const r of records) {
    confidenceSum += r.confidence;
    if (r.category === 'ORGANIC_WET') {
      wetCount++;
    } else if (r.category === 'RECYCLABLE_DRY') {
      recyclableCount++;
    } else {
      nonRecyclableCount++;
    }
  }

  const dryCount = recyclableCount + nonRecyclableCount;
  // Recoverable waste = Organic/Wet (compostable) + Recyclable Dry
  const recoverableCount = wetCount + recyclableCount;
  const segregationPercentage = Math.round((recoverableCount / totalDetected) * 1000) / 10;
  const recyclableOfDryPercentage =
    dryCount > 0 ? Math.round((recyclableCount / dryCount) * 1000) / 10 : 0;
  const averageConfidence = Math.round((confidenceSum / totalDetected) * 10) / 10;

  return {
    totalDetected,
    wetCount,
    dryCount,
    recyclableCount,
    nonRecyclableCount,
    segregationPercentage,
    recyclableOfDryPercentage,
    averageConfidence,
  };
}

export function buildCategoryChartData(summary: AnalyticsSummary) {
  return [
    {
      name: 'Organic / Wet',
      value: summary.wetCount,
      color: '#10b981',
    },
    {
      name: 'Recyclable / Dry',
      value: summary.recyclableCount,
      color: '#0ea5e9',
    },
    {
      name: 'Non-Recyclable / Dry',
      value: summary.nonRecyclableCount,
      color: '#f59e0b',
    },
  ];
}

export function buildTimelineChartData(records: DetectionRecord[]) {
  const chronological = [...records].reverse().slice(-14);
  return chronological.map((r) => ({
    label: `#${r.serialNumber}`,
    time: new Date(r.timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    }),
    confidence: r.confidence,
    wet: r.category === 'ORGANIC_WET' ? 1 : 0,
    recyclable: r.category === 'RECYCLABLE_DRY' ? 1 : 0,
    nonRecyclable: r.category === 'NON_RECYCLABLE_DRY' ? 1 : 0,
  }));
}
