import React from 'react';
import { ShieldAlert } from 'lucide-react';
import type { ExperimentCurriculum } from '../../types/lab';

interface TheoryPanelProps {
  experiment: ExperimentCurriculum;
  onStartSim: () => void;
}

export const TheoryPanel: React.FC<TheoryPanelProps> = ({ experiment, onStartSim }) => {
  return (
    <div className="space-y-6">
      {/* Safety Precautions Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-1.5">
          <h3 className="text-sm font-semibold text-amber-950">Laboratory Safety &amp; Simulation Scope</h3>
          <ul className="list-disc pl-4 space-y-1 text-xs text-amber-900 leading-relaxed">
            {experiment.safetyPrecautions.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Introduction, Aim, Objectives */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold text-navy-900">1. Introduction &amp; Aim</h3>
          <p className="text-sm text-slate-700 leading-relaxed mt-1.5">{experiment.introduction}</p>
          <div className="mt-3 bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm text-navy-900">
            <span className="font-semibold">Aim: </span>
            {experiment.aim}
          </div>
        </div>

        <div>
          <h4 className="text-sm font-semibold text-navy-900">2. Learning Objectives</h4>
          <ul className="mt-1.5 list-disc pl-5 space-y-1 text-sm text-slate-700">
            {experiment.objectives.map((obj, idx) => (
              <li key={idx}>{obj}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Scientific Theory & Chemical Equations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-semibold text-navy-900">3. Scientific Theory</h3>
          {experiment.theorySections.map((sec, idx) => (
            <div key={idx} className="space-y-1">
              <h4 className="text-sm font-semibold text-teal-800">{sec.heading}</h4>
              <p className="text-sm text-slate-700 leading-relaxed">{sec.content}</p>
            </div>
          ))}
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-semibold text-navy-900">4. Chemical Reactions &amp; Conditions</h3>
          <div className="space-y-3">
            {experiment.reactions.map((rxn, idx) => (
              <div key={idx} className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1.5">
                <div className="text-xs font-semibold text-navy-900">{rxn.title}</div>
                <div className="text-xs font-mono font-semibold text-teal-800 bg-white border border-slate-200 rounded px-2.5 py-1.5 overflow-x-auto">
                  {rxn.equation}
                </div>
                <div className="text-xs text-slate-600">
                  <span className="font-medium text-slate-800">Conditions: </span>
                  {rxn.conditions}
                </div>
                <div className="text-xs text-slate-500">{rxn.notes}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Apparatus & Procedure */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-base font-semibold text-navy-900">5. Virtual Apparatus &amp; Process Equipment</h3>
          <div className="divide-y divide-slate-200">
            {experiment.apparatus.map((item) => (
              <div key={item.id} className="py-2.5 first:pt-0 last:pb-0">
                <div className="text-xs font-semibold text-navy-900">{item.name}</div>
                <div className="text-xs text-slate-700 mt-0.5">{item.role}</div>
                <div className="text-[11px] font-mono text-slate-500 mt-0.5">{item.operatingNote}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <h3 className="text-base font-semibold text-navy-900">6. Experimental Procedure</h3>
            <ol className="mt-2.5 space-y-2 text-sm text-slate-700 list-decimal pl-5">
              {experiment.procedure.map((step, i) => (
                <li key={i} className="leading-relaxed">{step}</li>
              ))}
            </ol>
          </div>
          <div className="pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onStartSim}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors cursor-pointer"
            >
              Launch Interactive Simulation
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
