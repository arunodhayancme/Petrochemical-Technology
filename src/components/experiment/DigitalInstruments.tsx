import React from 'react';
import type { MeasurementItem } from '../../types/lab';

interface DigitalInstrumentsProps {
  measurements: MeasurementItem[];
  summaryResult: string;
}

export const DigitalInstruments: React.FC<DigitalInstrumentsProps> = ({
  measurements,
  summaryResult,
}) => {
  const categoryLabel = (cat: MeasurementItem['category']) => {
    if (cat === 'input') return 'Input Setting';
    if (cat === 'measured') return 'Simulated Measurement';
    return 'Calculated Value';
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-200 pb-2.5">
        <h3 className="text-sm font-semibold text-navy-900">Digital Instrument Readouts</h3>
        <span className="text-xs text-slate-500">
          Distinguishes inputs, simulated sensor readings, and calculated outputs
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
        {measurements.map((m) => (
          <div
            key={m.key}
            className="bg-slate-50 border border-slate-200 rounded-lg p-3 flex flex-col justify-between"
          >
            <div className="text-[11px] font-medium text-slate-500 leading-tight">{m.label}</div>
            <div className="mt-1.5 flex items-baseline gap-1.5">
              <span className="text-lg font-mono font-semibold tabular-nums text-navy-900 truncate">
                {m.value}
              </span>
              <span className="text-[11px] font-mono text-slate-500 shrink-0">{m.unit}</span>
            </div>
            <div className="mt-1 text-[10px] font-mono text-teal-700">
              {categoryLabel(m.category)}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-700 leading-relaxed">
        <span className="font-semibold text-navy-900">Live Result Summary: </span>
        {summaryResult}
      </div>
    </div>
  );
};
