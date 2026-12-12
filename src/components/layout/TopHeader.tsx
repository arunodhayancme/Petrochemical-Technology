import React from 'react';
import { Menu } from 'lucide-react';
import type { ExperimentId } from '../../types/lab';

export type AppView = 'dashboard' | 'experiment' | 'history' | 'safety';

interface TopHeaderProps {
  activeView: AppView;
  activeExperimentId: ExperimentId;
  onNavigate: (view: AppView, expId?: ExperimentId) => void;
  onToggleMobileMenu: () => void;
}

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeView,
  activeExperimentId,
  onNavigate,
  onToggleMobileMenu,
}) => {
  return (
    <header className="no-print sticky top-0 z-30 bg-white border-b border-slate-200 px-4 lg:px-6 h-14 flex items-center justify-between gap-8">
      {/* Zone 1: Single text wordmark (+ mobile menu trigger) */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          type="button"
          onClick={onToggleMobileMenu}
          aria-label="Toggle unit navigation"
          className="lg:hidden p-1.5 rounded-md text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <Menu className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="text-base sm:text-lg font-bold tracking-tight text-navy-900 whitespace-nowrap shrink-0 cursor-pointer"
        >
          Petrochemical Virtual Lab
        </button>
      </div>

      {/* Zone 2: 4 concise single-line nav links */}
      <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-navy-900 ${
            activeView === 'dashboard' ? 'text-navy-900 underline underline-offset-4 decoration-teal-600 decoration-2' : ''
          }`}
        >
          Dashboard
        </button>
        <button
          type="button"
          onClick={() => onNavigate('experiment', activeExperimentId)}
          className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-navy-900 ${
            activeView === 'experiment' ? 'text-navy-900 underline underline-offset-4 decoration-teal-600 decoration-2' : ''
          }`}
        >
          Workspace
        </button>
        <button
          type="button"
          onClick={() => onNavigate('history')}
          className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-navy-900 ${
            activeView === 'history' ? 'text-navy-900 underline underline-offset-4 decoration-teal-600 decoration-2' : ''
          }`}
        >
          History
        </button>
        <button
          type="button"
          onClick={() => onNavigate('safety')}
          className={`whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-navy-900 ${
            activeView === 'safety' ? 'text-navy-900 underline underline-offset-4 decoration-teal-600 decoration-2' : ''
          }`}
        >
          Safety
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="shrink-0">
        <button
          type="button"
          onClick={() => onNavigate('experiment', activeExperimentId)}
          className="px-3.5 py-2 text-xs font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Open Exp {activeExperimentId}
        </button>
      </div>
    </header>
  );
};
