import React from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import type { SimulationOutput } from '../../types/lab';

interface CalculationsPanelProps {
  output: SimulationOutput;
  modelNote: string;
}

export const CalculationsPanel: React.FC<CalculationsPanelProps> = ({ output, modelNote }) => {
  const mb = output.massBalance;
  const isClosed = mb.errorPercent < 0.5;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
        <div>
          <h3 className="text-sm font-semibold text-navy-900">Live Engineering Calculations &amp; Mass Balance</h3>
          <p className="text-xs text-slate-500 mt-0.5">{modelNote}</p>
        </div>
        <div className={`inline-flex items-center gap-1.5 text-xs font-mono font-medium ${isClosed ? 'text-emerald-700' : 'text-amber-700'}`}>
          {isClosed ? <CheckCircle2 className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
          Mass Balance: {mb.totalIn} in / {mb.totalOut} out {mb.unit} (Δ {mb.errorPercent}%)
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {output.calculations.map((calc, idx) => (
          <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
            <div className="text-xs font-semibold text-navy-900">{idx + 1}. {calc.title}</div>
            <div className="text-[11px] font-mono text-slate-600">{calc.formula}</div>
            <div className="text-[11px] font-mono text-slate-700 break-words">{calc.substitution}</div>
            <div className="text-xs font-mono font-semibold text-teal-700 pt-1 border-t border-slate-200">
              = {calc.result}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-slate-50 border border-slate-200 rounded-lg p-3">
        <div className="text-xs font-semibold text-navy-900 mb-1.5">Model Assumptions &amp; Educational Scope</div>
        <ul className="space-y-1 text-xs text-slate-600 list-disc pl-4">
          {output.assumptions.map((a, i) => (
            <li key={i}>{a}</li>
          ))}
        </ul>
      </div>
    </div>
  );
};
