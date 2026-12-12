import type { ObservationColumn, ObservationRow } from '../types/lab';

function escapeCsvCell(val: string | number | undefined): string {
  const str = val === undefined || val === null ? '' : String(val);
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportObservationsToCsv(
  experimentNumber: number,
  experimentTitle: string,
  columns: ObservationColumn[],
  rows: ObservationRow[]
): void {
  const headers = [
    'Trial #',
    'Data Type',
    'Timestamp',
    ...columns.map((c) => (c.unit && c.unit !== '-' ? `${c.label} (${c.unit})` : c.label)),
  ];

  const lines: string[] = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) =>
      [
        row.trialNumber,
        row.source === 'sample' ? 'Sample Data' : row.source === 'simulated' ? 'Simulated Reading' : 'Manual Entry',
        row.timestamp,
        ...columns.map((c) => row.values[c.key]),
      ]
        .map(escapeCsvCell)
        .join(',')
    ),
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const safeSlug = experimentTitle.toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 40);
  a.href = url;
  a.download = `24CHE05_Exp${experimentNumber}_${safeSlug}_observations.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
