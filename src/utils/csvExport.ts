import type { DetectionRecord } from '../types/waste';

function escapeCsvCell(value: string | number | boolean): string {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportHistoryToCsv(records: DetectionRecord[]): void {
  const headers = [
    'Serial Number',
    'Object Name',
    'Raw Model Label',
    'Waste Category',
    'Bin Destination',
    'Confidence (%)',
    'Confidence Tier',
    'Detection Source',
    'AI Engine',
    'Demo Mode',
    'Date and Time',
    'Disposal Instruction',
  ];

  const rows = records.map((r) => [
    r.serialNumber,
    r.objectName,
    r.rawLabel,
    r.categoryLabel,
    r.binLabel,
    r.confidence.toFixed(1),
    r.confidenceTier,
    r.source,
    r.engineUsed,
    r.isDemoMode ? 'Yes' : 'No',
    new Date(r.timestamp).toLocaleString(),
    r.disposalInstruction,
  ]);

  const csvContent = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const dateStamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.setAttribute('download', `waste-recovery-report-${dateStamp}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
