import React from 'react';
import { ShieldAlert, CheckCircle2 } from 'lucide-react';
import { EXPERIMENTS } from '../../data/experiments';
import type { ExperimentId } from '../../types/lab';

interface SafetyViewProps {
  onOpenExperiment: (id: ExperimentId) => void;
}

export const SafetyView: React.FC<SafetyViewProps> = ({ onOpenExperiment }) => {
  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-6 flex items-start gap-4">
        <ShieldAlert className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
        <div className="space-y-2">
          <h1 className="text-xl font-bold text-amber-950">
            Petrochemical Technology Virtual Laboratory — Safety &amp; Scope Policy
          </h1>
          <p className="text-sm text-amber-900 leading-relaxed">
            This virtual laboratory provides interactive educational process models for undergraduate Chemical Engineering students (Course 24CHE05). It does not replace certified industrial process simulators, hazardous-operations (HAZOP) engineering, or ASTM-certified analytical testing, and must never be used as authorization to conduct hazardous synthesis without certified supervision.
          </p>
        </div>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h2 className="text-base font-semibold text-navy-900">General Chemical Process Safety Principles</h2>
        <ul className="space-y-2 text-xs text-slate-700">
          {[
            'Flammable Hydrocarbons (LPG, Naphtha, Ethylene, Propylene, Acetone): Strict elimination of ignition sources, electrical area classification, and continuous lower explosive limit (LEL) monitoring.',
            'Carcinogenic & Toxic Monomers/Solvents (Benzene, Vinyl Chloride Monomer): Closed-loop piping, vapor recovery, continuous personal/area air monitoring, and zero unsupervised physical handling.',
            'Corrosive & Reactive Reagents (Sebacoyl Chloride, H2SO4, NaOH, Cumene Hydroperoxide): Mandatory chemical fume hoods, thermal runaway quench/cooling interlocks, splash goggles, and approved hazardous waste neutralization.',
            'Extreme Temperatures & Pressures (850 °C Steam Crackers, 2500 bar LDPE Reactors): Pressure-relief valves, rupture discs, thermal insulation, and emergency depressurization flare systems.',
          ].map((item, idx) => (
            <li key={idx} className="flex items-start gap-2 leading-relaxed">
              <CheckCircle2 className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
        {EXPERIMENTS.map((exp) => (
          <div key={exp.id} className="p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => onOpenExperiment(exp.id)}
                className="text-sm font-semibold text-navy-900 hover:text-teal-700 text-left cursor-pointer"
              >
                Experiment {exp.id}: {exp.title}
              </button>
              <ul className="list-disc pl-5 space-y-0.5 text-xs text-slate-600">
                {exp.safetyPrecautions.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
