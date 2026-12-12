import React from 'react';
import { CheckCircle2, Home, History, ShieldCheck, X } from 'lucide-react';
import { EXPERIMENTS, UNITS_METADATA, COURSE_INFO } from '../../data/experiments';
import type { ExperimentId, ExperimentRecord } from '../../types/lab';
import type { AppView } from './TopHeader';

interface SidebarNavProps {
  activeView: AppView;
  activeExperimentId: ExperimentId;
  records: Record<ExperimentId, ExperimentRecord>;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onNavigate: (view: AppView, expId?: ExperimentId) => void;
}

export const SidebarNav: React.FC<SidebarNavProps> = ({
  activeView,
  activeExperimentId,
  records,
  mobileOpen,
  onCloseMobile,
  onNavigate,
}) => {
  const completedCount = Object.values(records).filter((r) => r.completed).length;

  const content = (
    <div className="h-full flex flex-col bg-navy-900 text-slate-100">
      <div className="p-4 border-b border-navy-800 flex items-center justify-between">
        <div>
          <div className="text-xs font-mono text-teal-400">{COURSE_INFO.courseCode}</div>
          <div className="text-sm font-semibold text-white leading-snug mt-0.5">
            {COURSE_INFO.courseName}
          </div>
          <div className="text-[11px] text-slate-300 mt-1">
            {completedCount} of {COURSE_INFO.totalExperiments} completed
          </div>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1 text-slate-300 hover:text-white cursor-pointer"
          aria-label="Close menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-3 border-b border-navy-800 space-y-1">
        <button
          type="button"
          onClick={() => {
            onNavigate('dashboard');
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            activeView === 'dashboard'
              ? 'bg-teal-600 text-white'
              : 'text-slate-200 hover:bg-navy-800'
          }`}
        >
          <Home className="w-4 h-4 shrink-0" />
          <span>Laboratory Dashboard</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onNavigate('history');
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            activeView === 'history'
              ? 'bg-teal-600 text-white'
              : 'text-slate-200 hover:bg-navy-800'
          }`}
        >
          <History className="w-4 h-4 shrink-0" />
          <span>Experiment History</span>
        </button>
        <button
          type="button"
          onClick={() => {
            onNavigate('safety');
            onCloseMobile();
          }}
          className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            activeView === 'safety'
              ? 'bg-teal-600 text-white'
              : 'text-slate-200 hover:bg-navy-800'
          }`}
        >
          <ShieldCheck className="w-4 h-4 shrink-0" />
          <span>Lab Safety Guidelines</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-4">
        {UNITS_METADATA.map((unit) => (
          <div key={unit.id} className="space-y-1">
            <div className="px-2 text-[11px] font-semibold text-teal-400 tracking-wide">
              {unit.title}
            </div>
            <div className="space-y-1">
              {unit.experimentIds.map((expId) => {
                const exp = EXPERIMENTS.find((e) => e.id === expId)!;
                const rec = records[expId];
                const isActive = activeView === 'experiment' && activeExperimentId === expId;
                return (
                  <button
                    key={expId}
                    type="button"
                    onClick={() => {
                      onNavigate('experiment', expId);
                      onCloseMobile();
                    }}
                    className={`w-full flex items-start justify-between gap-2 px-2.5 py-2 rounded-lg text-left text-xs transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-teal-600 text-white'
                        : 'text-slate-200 hover:bg-navy-800'
                    }`}
                  >
                    <span className="leading-snug">
                      <span className="font-mono font-semibold mr-1">{exp.id}.</span>
                      {exp.shortTitle}
                    </span>
                    {rec?.completed && (
                      <CheckCircle2 className={`w-3.5 h-3.5 shrink-0 mt-0.5 ${isActive ? 'text-white' : 'text-teal-400'}`} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside className="no-print hidden lg:block w-72 shrink-0 border-r border-slate-200 min-h-[calc(100vh-3.5rem)]">
        {content}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="no-print fixed inset-0 z-40 lg:hidden flex">
          <div className="fixed inset-0 bg-slate-900/50" onClick={onCloseMobile} />
          <aside className="relative z-50 w-72 max-w-[85vw] h-full shadow-xl">{content}</aside>
        </div>
      )}
    </>
  );
};
