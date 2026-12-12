import React, { useState } from 'react';
import { Download, Plus, RotateCcw, Trash2, Edit3, Check, X } from 'lucide-react';
import type { ObservationColumn, ObservationRow } from '../../types/lab';
import { exportObservationsToCsv } from '../../utils/csvExport';

interface ObservationTableProps {
  experimentNumber: number;
  experimentTitle: string;
  columns: ObservationColumn[];
  rows: ObservationRow[];
  onAddManualRow: (values: Record<string, number | string>) => void;
  onUpdateRow: (id: string, values: Record<string, number | string>) => void;
  onDeleteRow: (id: string) => void;
  onResetRows: () => void;
  onRecordCurrentSim: () => void;
}

export const ObservationTable: React.FC<ObservationTableProps> = ({
  experimentNumber,
  experimentTitle,
  columns,
  rows,
  onAddManualRow,
  onUpdateRow,
  onDeleteRow,
  onResetRows,
  onRecordCurrentSim,
}) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<Record<string, number | string>>({});
  const [showAddForm, setShowAddForm] = useState(false);
  const [newDraft, setNewDraft] = useState<Record<string, string>>({});

  const startEdit = (row: ObservationRow) => {
    setEditingId(row.id);
    setEditDraft({ ...row.values });
  };

  const saveEdit = (id: string) => {
    onUpdateRow(id, editDraft);
    setEditingId(null);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed: Record<string, number | string> = {};
    for (const col of columns) {
      const raw = newDraft[col.key] ?? '';
      const asNum = Number(raw);
      parsed[col.key] = raw !== '' && !Number.isNaN(asNum) ? asNum : raw;
    }
    onAddManualRow(parsed);
    setNewDraft({});
    setShowAddForm(false);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-navy-900">Observation Table</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Sample preset rows are clearly labeled separately from your simulated or manual readings.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onRecordCurrentSim}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-teal-600 text-white hover:bg-teal-700 cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Current Simulation Reading
          </button>
          <button
            type="button"
            onClick={() => setShowAddForm((s) => !s)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Edit3 className="w-3.5 h-3.5" />
            Add Manual Reading
          </button>
          <button
            type="button"
            onClick={() => exportObservationsToCsv(experimentNumber, experimentTitle, columns, rows)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-navy-900 text-navy-900 bg-white hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={onResetRows}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-600 hover:text-red-700 hover:border-red-300 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Table
          </button>
        </div>
      </div>

      {showAddForm && (
        <form onSubmit={handleAddSubmit} className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-3">
          <div className="text-xs font-semibold text-navy-900">Enter Manual Observation Reading</div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {columns.map((col) => (
              <div key={col.key}>
                <label className="block text-[11px] font-medium text-slate-600 mb-1">
                  {col.label} {col.unit !== '-' ? `(${col.unit})` : ''}
                </label>
                <input
                  type="text"
                  required
                  value={newDraft[col.key] ?? ''}
                  onChange={(e) => setNewDraft((prev) => ({ ...prev, [col.key]: e.target.value }))}
                  className="w-full rounded border border-slate-300 bg-white px-2 py-1 text-xs font-mono text-slate-900"
                />
              </div>
            ))}
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3 py-1 text-xs rounded border border-slate-300 bg-white text-slate-700 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 py-1 text-xs font-medium rounded bg-navy-900 text-white hover:bg-navy-800 cursor-pointer"
            >
              Save Reading
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto border border-slate-200 rounded-lg">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-slate-100 border-b border-slate-200 text-navy-900">
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Trial</th>
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Source</th>
              {columns.map((col) => (
                <th key={col.key} className="py-2.5 px-3 font-semibold whitespace-nowrap">
                  <div>{col.label}</div>
                  <div className="text-[10px] font-normal font-mono text-slate-500">
                    {col.category} {col.unit !== '-' ? `· ${col.unit}` : ''}
                  </div>
                </th>
              ))}
              <th className="py-2.5 px-3 font-semibold text-right whitespace-nowrap">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length + 3} className="py-6 text-center text-slate-500">
                  No observation readings yet. Record a simulated reading or add a manual trial.
                </td>
              </tr>
            ) : (
              rows.map((row) => {
                const isEditing = editingId === row.id;
                return (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="py-2 px-3 font-mono tabular-nums font-medium text-navy-900">
                      {row.trialNumber}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap text-slate-600">
                      {row.source === 'sample'
                        ? 'Sample Data'
                        : row.source === 'simulated'
                        ? 'Simulated Result'
                        : 'Manual Entry'}
                    </td>
                    {columns.map((col) => (
                      <td key={col.key} className="py-2 px-3 font-mono tabular-nums text-slate-800 whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="text"
                            value={String(editDraft[col.key] ?? '')}
                            onChange={(e) => {
                              const raw = e.target.value;
                              const n = Number(raw);
                              setEditDraft((prev) => ({
                                ...prev,
                                [col.key]: raw !== '' && !Number.isNaN(n) ? n : raw,
                              }));
                            }}
                            className="w-20 rounded border border-teal-500 px-1.5 py-0.5 text-xs font-mono"
                          />
                        ) : (
                          String(row.values[col.key] ?? '-')
                        )}
                      </td>
                    ))}
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      {isEditing ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => saveEdit(row.id)}
                            aria-label="Save row"
                            className="p-1 text-emerald-700 hover:bg-emerald-50 rounded cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            aria-label="Cancel edit"
                            className="p-1 text-slate-500 hover:bg-slate-100 rounded cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => startEdit(row)}
                            aria-label="Edit row"
                            className="p-1 text-slate-600 hover:text-navy-900 hover:bg-slate-100 rounded cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteRow(row.id)}
                            aria-label="Delete row"
                            className="p-1 text-slate-500 hover:text-red-700 hover:bg-red-50 rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
