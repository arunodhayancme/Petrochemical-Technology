import React from 'react';
import { ArrowRight, CheckCircle2, FileText, Trash2 } from 'lucide-react';
import { EXPERIMENTS } from '../../data/experiments';
import type { ExperimentId, ExperimentRecord } from '../../types/lab';

interface HistoryViewProps {
  records: Record<ExperimentId, ExperimentRecord>;
  onOpenExperiment: (id: ExperimentId, initialTab?: 'theory' | 'sim' | 'data' | 'assess' | 'report') => void;
  onResetAllHistory: () => void;
}

export const HistoryView: React.FC<HistoryViewProps> = ({
  records,
  onOpenExperiment,
  onResetAllHistory,
}) => {
  return (
    <div className="max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-navy-900">Experiment History &amp; Saved Progress</h1>
          <p className="text-xs text-slate-600 mt-1">
            Saved automatically in browser storage. Revisit any experiment to review earlier readings or regenerate your PDF lab report.
          </p>
        </div>
        <button
          type="button"
          onClick={onResetAllHistory}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-red-200 text-red-700 bg-red-50 hover:bg-red-100 cursor-pointer"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Reset All Saved Progress
        </button>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-100 border-b border-slate-200 text-navy-900">
                <th className="py-3 px-4 font-semibold">Exp #</th>
                <th className="py-3 px-4 font-semibold">Experiment Title</th>
                <th className="py-3 px-4 font-semibold">Status</th>
                <th className="py-3 px-4 font-semibold">Trials Saved</th>
                <th className="py-3 px-4 font-semibold">Quiz Score</th>
                <th className="py-3 px-4 font-semibold">Report Date</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {EXPERIMENTS.map((exp) => {
                const rec = records[exp.id];
                return (
                  <tr key={exp.id} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-semibold text-navy-900">{exp.id}</td>
                    <td className="py-3 px-4">
                      <div className="font-medium text-navy-900">{exp.shortTitle}</div>
                      <div className="text-[11px] text-slate-500">{exp.unitTitle}</div>
                    </td>
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 font-mono ${rec.completed ? 'text-emerald-700 font-semibold' : 'text-slate-500'}`}>
                        {rec.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {rec.completed ? 'Completed' : 'In Progress'}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono tabular-nums">{rec.trials.length}</td>
                    <td className="py-3 px-4 font-mono tabular-nums">
                      {rec.mcqSubmitted && rec.mcqScore !== null ? `${rec.mcqScore} / ${exp.mcqs.length}` : 'Not submitted'}
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-600">{rec.reportDate}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                      <button
                        type="button"
                        onClick={() => onOpenExperiment(exp.id, 'report')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        <FileText className="w-3.5 h-3.5" />
                        Report
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenExperiment(exp.id, 'sim')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded bg-navy-900 text-white hover:bg-teal-600 cursor-pointer"
                      >
                        Open
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
