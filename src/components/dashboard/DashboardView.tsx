import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, ShieldAlert, BookOpen } from 'lucide-react';
import { COURSE_INFO, EXPERIMENTS, UNITS_METADATA } from '../../data/experiments';
import type { ExperimentId, ExperimentRecord, UnitId } from '../../types/lab';

interface DashboardViewProps {
  records: Record<ExperimentId, ExperimentRecord>;
  onStartExperiment: (id: ExperimentId) => void;
}

const ProcessIllustration: React.FC<{ id: ExperimentId }> = ({ id }) => {
  return (
    <svg viewBox="0 0 180 64" className="w-full h-16 bg-slate-50 rounded-lg border border-slate-200">
      {id === 1 && (
        <>
          <rect x="14" y="16" width="22" height="34" rx="4" fill="#0f2547" fillOpacity="0.12" stroke="#0f2547" strokeWidth="1.3" />
          <path d="M 36 26 L 68 20 M 36 40 L 68 44" stroke="#0d9488" strokeWidth="1.8" />
          <rect x="70" y="10" width="38" height="18" rx="3" fill="#0d9488" fillOpacity="0.15" stroke="#0d9488" strokeWidth="1.2" />
          <rect x="70" y="36" width="38" height="18" rx="3" fill="#0f2547" fillOpacity="0.1" stroke="#0f2547" strokeWidth="1.2" />
          <path d="M 108 19 L 152 19 M 108 45 L 152 45" stroke="#0f2547" strokeWidth="1.5" />
          <text x="160" y="22" className="fill-teal-700 text-[8px] font-mono">C2=</text>
          <text x="160" y="48" className="fill-navy-900 text-[8px] font-mono">BTX</text>
        </>
      )}
      {id === 2 && (
        <>
          <rect x="24" y="16" width="52" height="32" rx="6" fill="#fff7ed" stroke="#d97706" strokeWidth="1.3" />
          <circle cx="42" cy="32" r="4" fill="#0f2547" />
          <circle cx="58" cy="32" r="4" fill="#0d9488" />
          <path d="M 76 32 L 110 32" stroke="#0d9488" strokeWidth="2" />
          <rect x="112" y="14" width="32" height="36" rx="6" fill="#f0fdfa" stroke="#0d9488" strokeWidth="1.3" />
          <text x="128" y="35" textAnchor="middle" className="fill-navy-900 text-[8px] font-mono">+3 H2</text>
        </>
      )}
      {id === 3 && (
        <>
          <rect x="20" y="12" width="60" height="40" rx="4" fill="#fef2f2" stroke="#b91c1c" strokeWidth="1.3" />
          <path d="M 28 22 L 72 22 L 72 32 L 28 32 L 28 42 L 72 42" fill="none" stroke="#b91c1c" strokeWidth="2" />
          <path d="M 80 42 L 110 32" stroke="#0d9488" strokeWidth="2" />
          <rect x="112" y="14" width="46" height="36" rx="4" fill="#f0fdfa" stroke="#0d9488" strokeWidth="1.2" />
          <text x="135" y="30" textAnchor="middle" className="fill-navy-900 text-[8px] font-mono">C2H4</text>
          <text x="135" y="42" textAnchor="middle" className="fill-teal-700 text-[8px] font-mono">C3H6</text>
        </>
      )}
      {id === 4 && (
        <>
          <rect x="24" y="10" width="22" height="44" rx="6" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.3" />
          <path d="M 46 32 L 78 32" stroke="#0d9488" strokeWidth="2" />
          <rect x="80" y="10" width="22" height="44" rx="6" fill="#ffffff" stroke="#0f2547" strokeWidth="1.3" />
          <path d="M 102 20 L 146 20 M 102 34 L 146 34 M 102 46 L 146 46" stroke="#0f2547" strokeWidth="1.5" />
          <text x="155" y="23" className="fill-teal-700 text-[8px] font-mono">B</text>
          <text x="155" y="37" className="fill-navy-900 text-[8px] font-mono">T</text>
          <text x="155" y="49" className="fill-blue-700 text-[8px] font-mono">X</text>
        </>
      )}
      {id === 5 && (
        <>
          <rect x="20" y="16" width="48" height="32" rx="6" fill="#f0fdfa" stroke="#0d9488" strokeWidth="1.3" />
          <text x="44" y="35" textAnchor="middle" className="fill-navy-900 text-[8px] font-mono">EB+Stm</text>
          <path d="M 68 32 L 106 32" stroke="#0d9488" strokeWidth="2" />
          <rect x="108" y="12" width="46" height="40" rx="6" fill="#ffffff" stroke="#0f2547" strokeWidth="1.3" />
          <text x="131" y="30" textAnchor="middle" className="fill-teal-700 text-[8px] font-mono">Styrene</text>
          <text x="131" y="42" textAnchor="middle" className="fill-blue-700 text-[8px] font-mono">+ H2</text>
        </>
      )}
      {id === 6 && (
        <>
          <rect x="14" y="18" width="36" height="28" rx="4" fill="#ffffff" stroke="#0f2547" strokeWidth="1.2" />
          <path d="M 50 32 L 66 32" stroke="#0d9488" strokeWidth="1.8" />
          <rect x="68" y="18" width="36" height="28" rx="4" fill="#eff6ff" stroke="#2563eb" strokeWidth="1.2" />
          <path d="M 104 32 L 120 32" stroke="#0d9488" strokeWidth="1.8" />
          <rect x="122" y="18" width="44" height="28" rx="4" fill="#f0fdfa" stroke="#0d9488" strokeWidth="1.2" />
          <text x="32" y="35" textAnchor="middle" className="fill-navy-900 text-[7.5px] font-mono">Alk.</text>
          <text x="86" y="35" textAnchor="middle" className="fill-blue-800 text-[7.5px] font-mono">Ox.</text>
          <text x="144" y="35" textAnchor="middle" className="fill-teal-800 text-[7.5px] font-mono">Ph+Ac</text>
        </>
      )}
      {id === 7 && (
        <>
          <rect x="28" y="12" width="44" height="42" rx="8" fill="#e0f2fe" stroke="#0f2547" strokeWidth="1.3" />
          <line x1="50" y1="8" x2="50" y2="44" stroke="#0f2547" strokeWidth="2" />
          <line x1="38" y1="40" x2="62" y2="40" stroke="#0f2547" strokeWidth="3" />
          <path d="M 72 32 L 106 32" stroke="#0d9488" strokeWidth="2" />
          <text x="136" y="35" textAnchor="middle" className="fill-navy-900 text-[9px] font-mono">[-CH2-CHCl-]n</text>
        </>
      )}
      {id === 8 && (
        <>
          <line x1="18" y1="20" x2="72" y2="20" stroke="#0f2547" strokeWidth="2" />
          <line x1="36" y1="20" x2="48" y2="10" stroke="#0f2547" strokeWidth="2" />
          <line x1="52" y1="20" x2="64" y2="30" stroke="#0f2547" strokeWidth="2" />
          <line x1="18" y1="44" x2="72" y2="44" stroke="#0d9488" strokeWidth="2.5" />
          <line x1="18" y1="52" x2="72" y2="52" stroke="#0d9488" strokeWidth="2.5" />
          <text x="128" y="24" textAnchor="middle" className="fill-navy-900 text-[8px] font-mono">LDPE (Branched)</text>
          <text x="128" y="48" textAnchor="middle" className="fill-teal-700 text-[8px] font-mono">HDPE / PP (Cryst.)</text>
        </>
      )}
      {id === 9 && (
        <>
          <rect x="28" y="14" width="44" height="40" rx="4" fill="#ffffff" stroke="#0f2547" strokeWidth="1.3" />
          <rect x="30" y="34" width="40" height="18" fill="#dbeafe" />
          <line x1="30" y1="34" x2="70" y2="34" stroke="#0d9488" strokeWidth="2.5" />
          <path d="M 50 34 C 50 18, 70 12, 118 18" fill="none" stroke="#0f2547" strokeWidth="2" />
          <circle cx="126" cy="22" r="11" fill="#f1f5f9" stroke="#0f2547" strokeWidth="1.5" />
          <text x="126" y="48" textAnchor="middle" className="fill-teal-700 text-[8px] font-mono">Nylon 6,10</text>
        </>
      )}
      {id === 10 && (
        <>
          <rect x="24" y="10" width="46" height="44" rx="5" fill="#e0f2fe" stroke="#0f2547" strokeWidth="1.2" />
          <path d="M 38 14 L 38 44 Q 47 50 56 44 L 56 14" fill="none" stroke="#d97706" strokeWidth="3" />
          <line x1="88" y1="48" x2="156" y2="20" stroke="#0d9488" strokeWidth="2" />
          <text x="124" y="50" textAnchor="middle" className="fill-navy-900 text-[8px] font-mono">ν = C·t | μ = ρ·ν</text>
        </>
      )}
    </svg>
  );
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  records,
  onStartExperiment,
}) => {
  const [unitFilter, setUnitFilter] = useState<UnitId | 'all'>('all');

  const completedCount = Object.values(records).filter((r) => r.completed).length;
  const totalTrials = Object.values(records).reduce((sum, r) => sum + r.trials.length, 0);

  const visibleExperiments =
    unitFilter === 'all' ? EXPERIMENTS : EXPERIMENTS.filter((e) => e.unitId === unitFilter);

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8">
      {/* Course Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-3xl">
            <div className="text-xs font-mono text-teal-700 font-medium">
              {COURSE_INFO.departmentName} · {COURSE_INFO.courseCode} · {COURSE_INFO.courseCategory}
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-navy-900 tracking-tight text-balance">
              {COURSE_INFO.laboratoryName}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Interactive undergraduate Chemical Engineering laboratory for{' '}
              <span className="font-semibold text-navy-900">{COURSE_INFO.courseName}</span>{' '}
              covering refinery integration, intermediates, complex petrochemicals, polymers, synthetic fibres, and industrial lubricants.
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-mono text-slate-500 pt-1">
              <span>Structure: {COURSE_INFO.structure}</span>
              <span aria-hidden="true">·</span>
              <span>Duration: {COURSE_INFO.duration}</span>
              <span aria-hidden="true">·</span>
              <span>{COURSE_INFO.totalExperiments} Virtual Experiments</span>
              <span aria-hidden="true">·</span>
              <span>{COURSE_INFO.academicLevel}</span>
            </div>
          </div>

          {/* 3-metric summary strip */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-center">
              <div className="text-2xl font-mono font-bold tabular-nums text-navy-900">10</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Experiments</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-center">
              <div className="text-2xl font-mono font-bold tabular-nums text-teal-700">{completedCount}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Completed</div>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-center">
              <div className="text-2xl font-mono font-bold tabular-nums text-navy-900">{totalTrials}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">Saved Trials</div>
            </div>
          </div>
        </div>
      </section>

      {/* Unit-wise Distribution Filter */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-navy-900">Unit-Wise Experiment Modules</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select a unit filter or launch any independent simulation module directly.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setUnitFilter('all')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                unitFilter === 'all' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              All Units (10)
            </button>
            {UNITS_METADATA.map((u, idx) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setUnitFilter(u.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  unitFilter === u.id ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Unit {['I', 'II', 'III', 'IV', 'V'][idx]} ({u.experimentIds.length})
              </button>
            ))}
          </div>
        </div>

        {/* 10 Experiment Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {visibleExperiments.map((exp) => {
            const rec = records[exp.id];
            return (
              <article
                key={exp.id}
                className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-teal-600 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono font-medium text-teal-700">
                      Exp {exp.id} · {exp.unitTitle.split('–')[0].trim()}
                    </span>
                    <span className={`inline-flex items-center gap-1 font-mono ${rec?.completed ? 'text-emerald-700 font-semibold' : 'text-slate-400'}`}>
                      {rec?.completed && <CheckCircle2 className="w-3.5 h-3.5" />}
                      {rec?.completed ? 'Completed' : 'Pending'}
                    </span>
                  </div>

                  <h3 className="text-base font-semibold text-navy-900 leading-snug">
                    {exp.title}
                  </h3>

                  <ProcessIllustration id={exp.id} />

                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                    {exp.aim}
                  </p>

                  <div className="text-[11px] text-slate-500">
                    <span className="font-semibold text-slate-700">Key Objective: </span>
                    {exp.objectives[0]}
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-slate-500">
                    {rec?.trials.length ?? 0} trials · {rec?.mcqSubmitted && rec.mcqScore !== null ? `Quiz ${rec.mcqScore}/10` : 'Quiz open'}
                  </span>
                  <button
                    type="button"
                    onClick={() => onStartExperiment(exp.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-navy-900 text-white hover:bg-teal-600 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Start Experiment
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Student Instructions & Lab Safety Footer Panels */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
            <BookOpen className="w-4 h-4 text-teal-600" />
            <span>Student Laboratory Instructions</span>
          </div>
          <ol className="list-decimal pl-5 space-y-1.5 text-xs text-slate-600 leading-relaxed">
            <li>Review the Aim, Theory, Chemical Reactions, and Safety Precautions before operating the simulation.</li>
            <li>Adjust operating parameters using sliders or numeric inputs and inspect process units in the interactive diagram.</li>
            <li>Record multiple experimental trials in the Observation Table and verify material balance closure.</li>
            <li>Examine dynamic scientific graphs, complete the 10-MCQ &amp; Short-Answer Assessment, and export your PDF Lab Report.</li>
          </ol>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-semibold text-amber-950">
            <ShieldAlert className="w-4 h-4 text-amber-700" />
            <span>Petrochemical Laboratory Safety Information</span>
          </div>
          <ul className="list-disc pl-5 space-y-1.5 text-xs text-amber-900 leading-relaxed">
            <li>All 10 modules are educational virtual simulations; never attempt unsupervised physical synthesis involving vinyl chloride, benzene, cumene hydroperoxide, or sebacoyl chloride.</li>
            <li>High-temperature furnaces (&gt;800 °C), pressurized reactors (up to 2500 bar LDPE), and flammable hydrocarbon gases require industrial safety interlocks and PPE.</li>
            <li>Simplified educational models are clearly documented in each experiment’s calculation assumptions.</li>
          </ul>
        </div>
      </section>
    </div>
  );
};
