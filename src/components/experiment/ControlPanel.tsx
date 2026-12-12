import React from 'react';
import { Play, Pause, RotateCcw, PlusCircle } from 'lucide-react';
import type { ParameterDefinition, SimulationParams } from '../../types/lab';

interface ControlPanelProps {
  parameters: ParameterDefinition[];
  values: SimulationParams;
  isRunning: boolean;
  onChange: (key: string, value: number | string) => void;
  onToggleRun: () => void;
  onReset: () => void;
  onRecordTrial: () => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  parameters,
  values,
  isRunning,
  onChange,
  onToggleRun,
  onReset,
  onRecordTrial,
}) => {
  const handleNumericInput = (param: ParameterDefinition, raw: string) => {
    const parsed = parseFloat(raw);
    if (Number.isNaN(parsed)) return;
    const min = param.min ?? -Infinity;
    const max = param.max ?? Infinity;
    const clamped = Math.min(max, Math.max(min, parsed));
    onChange(param.key, clamped);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
      <div className="flex items-center justify-between border-b border-slate-200 pb-3">
        <div>
          <h3 className="text-sm font-semibold text-navy-900">Operating Conditions</h3>
          <p className="text-xs text-slate-500 mt-0.5">Adjust parameters to update live simulation</p>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleRun}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {isRunning ? 'Pause' : 'Run'}
          </button>
          <button
            type="button"
            onClick={onReset}
            title="Reset parameters to default"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>

      <div className="space-y-3.5">
        {parameters.map((p) => {
          const val = values[p.key] ?? p.defaultValue;
          if (p.type === 'select' && p.options) {
            return (
              <div key={p.key} className="space-y-1">
                <label htmlFor={`ctrl-${p.key}`} className="block text-xs font-medium text-slate-800">
                  {p.label}
                </label>
                <select
                  id={`ctrl-${p.key}`}
                  value={String(val)}
                  onChange={(e) => onChange(p.key, e.target.value)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                >
                  {p.options.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500">{p.description}</p>
              </div>
            );
          }

          return (
            <div key={p.key} className="space-y-1">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor={`ctrl-${p.key}`} className="text-xs font-medium text-slate-800">
                  {p.label}
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    aria-label={`${p.label} numeric input`}
                    min={p.min}
                    max={p.max}
                    step={p.step}
                    value={Number(val)}
                    onChange={(e) => handleNumericInput(p, e.target.value)}
                    className="w-20 rounded border border-slate-300 px-1.5 py-0.5 text-right font-mono text-xs tabular-nums text-navy-900 focus:outline-none focus:ring-1 focus:ring-teal-600"
                  />
                  <span className="text-[11px] font-mono text-slate-500 min-w-[38px]">{p.unit}</span>
                </div>
              </div>
              <input
                id={`ctrl-${p.key}`}
                type="range"
                min={p.min}
                max={p.max}
                step={p.step}
                value={Number(val)}
                onChange={(e) => onChange(p.key, parseFloat(e.target.value))}
                className="w-full accent-teal-600 cursor-pointer h-1.5"
              />
              <div className="flex justify-between text-[10px] font-mono text-slate-400">
                <span>{p.min} {p.unit}</span>
                <span>{p.max} {p.unit}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="pt-2 border-t border-slate-200">
        <button
          type="button"
          onClick={onRecordTrial}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          Record Simulated Reading to Table
        </button>
      </div>
    </div>
  );
};
