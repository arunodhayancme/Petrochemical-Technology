import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Activity, Table2, ClipboardCheck, FileText, CheckCircle2 } from 'lucide-react';
import { runExperimentSimulation } from '../../simulations/models';
import type {
  ExperimentCurriculum,
  ExperimentRecord,
  ObservationRow,
  SimulationParams,
  StudentProfile,
} from '../../types/lab';
import { AssessmentPanel } from './AssessmentPanel';
import { CalculationsPanel } from './CalculationsPanel';
import { ControlPanel } from './ControlPanel';
import { DigitalInstruments } from './DigitalInstruments';
import { GraphsPanel } from './GraphsPanel';
import { LabReportView } from './LabReportView';
import { ObservationTable } from './ObservationTable';
import { TheoryPanel } from './TheoryPanel';
import { ExperimentSimulator } from '../simulations/ExperimentSimulator';

export type ExperimentTab = 'theory' | 'sim' | 'data' | 'assess' | 'report';

interface ExperimentWorkspaceProps {
  experiment: ExperimentCurriculum;
  record: ExperimentRecord;
  profile: StudentProfile;
  initialTab?: ExperimentTab;
  onUpdateRecord: (updater: (prev: ExperimentRecord) => ExperimentRecord) => void;
  onUpdateProfile: (profile: StudentProfile) => void;
}

export const ExperimentWorkspace: React.FC<ExperimentWorkspaceProps> = ({
  experiment,
  record,
  profile,
  initialTab = 'sim',
  onUpdateRecord,
  onUpdateProfile,
}) => {
  const defaultParams = useMemo(() => {
    const map: SimulationParams = {};
    experiment.parameters.forEach((p) => {
      map[p.key] = p.defaultValue;
    });
    return map;
  }, [experiment]);

  const [activeTab, setActiveTab] = useState<ExperimentTab>(initialTab);
  const [params, setParams] = useState<SimulationParams>(defaultParams);
  const [isRunning, setIsRunning] = useState(true);
  const [selectedEquipment, setSelectedEquipment] = useState<string | null>(
    experiment.apparatus[0]?.id ?? null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setParams(defaultParams);
    setSelectedEquipment(experiment.apparatus[0]?.id ?? null);
    setIsRunning(true);
  }, [experiment.id, defaultParams, experiment.apparatus]);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab, experiment.id]);

  const output = useMemo(
    () => runExperimentSimulation(experiment.id, params),
    [experiment.id, params]
  );

  const handleParamChange = (key: string, value: number | string) => {
    setParams((prev) => {
      const next = { ...prev, [key]: value };
      // Exp 8 UX smart defaults when switching polymer module so pressure/temp match process class immediately
      if (experiment.id === 8 && key === 'polymerType') {
        if (value === 'LDPE') {
          next.temperature = 220;
          next.pressure = 1800;
          next.catalystSystem = 'free_radical';
        } else if (value === 'HDPE') {
          next.temperature = 85;
          next.pressure = 30;
          next.catalystSystem = 'ziegler_natta';
        } else if (value === 'PP') {
          next.temperature = 75;
          next.pressure = 32;
          next.catalystSystem = 'ziegler_natta';
        }
      }
      return next;
    });
  };

  const handleReset = () => {
    setParams(defaultParams);
    setIsRunning(true);
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 2600);
  };

  const handleRecordSimulatedTrial = () => {
    const values: Record<string, number | string> = {};
    const measMap = new Map(output.measurements.map((m) => [m.key, m.value]));
    experiment.observationColumns.forEach((col) => {
      if (params[col.key] !== undefined) {
        values[col.key] = params[col.key];
      } else if (measMap.has(col.key)) {
        const raw = measMap.get(col.key)!;
        const n = Number(raw);
        values[col.key] = !Number.isNaN(n) && raw !== '' ? n : raw;
      } else if (output.streams[col.key] !== undefined) {
        values[col.key] = output.streams[col.key];
      } else {
        values[col.key] = '-';
      }
    });

    onUpdateRecord((prev) => {
      const nextTrial = prev.trials.length > 0 ? Math.max(...prev.trials.map((t) => t.trialNumber)) + 1 : 1;
      const newRow: ObservationRow = {
        id: `sim-${Date.now()}`,
        trialNumber: nextTrial,
        source: 'simulated',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        values,
      };
      return {
        ...prev,
        lastVisited: new Date().toISOString(),
        trials: [...prev.trials, newRow],
      };
    });
    showToast('Simulated reading recorded to Observation Table.');
  };

  const handleAddManualRow = (values: Record<string, number | string>) => {
    onUpdateRecord((prev) => {
      const nextTrial = prev.trials.length > 0 ? Math.max(...prev.trials.map((t) => t.trialNumber)) + 1 : 1;
      const newRow: ObservationRow = {
        id: `man-${Date.now()}`,
        trialNumber: nextTrial,
        source: 'manual',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        values,
      };
      return { ...prev, trials: [...prev.trials, newRow] };
    });
  };

  const handleUpdateRow = (id: string, values: Record<string, number | string>) => {
    onUpdateRecord((prev) => ({
      ...prev,
      trials: prev.trials.map((r) => (r.id === id ? { ...r, values } : r)),
    }));
  };

  const handleDeleteRow = (id: string) => {
    onUpdateRecord((prev) => ({
      ...prev,
      trials: prev.trials.filter((r) => r.id !== id),
    }));
  };

  const handleResetRows = () => {
    onUpdateRecord((prev) => ({
      ...prev,
      trials: experiment.sampleRows.map((r) => ({ ...r, values: { ...r.values } })),
    }));
  };

  const tabs: { id: ExperimentTab; label: string; icon: React.ReactNode }[] = [
    { id: 'theory', label: 'Theory & Procedure', icon: <BookOpen className="w-3.5 h-3.5" /> },
    { id: 'sim', label: 'Interactive Simulation', icon: <Activity className="w-3.5 h-3.5" /> },
    { id: 'data', label: 'Observations & Graphs', icon: <Table2 className="w-3.5 h-3.5" /> },
    { id: 'assess', label: 'Viva & Assessment', icon: <ClipboardCheck className="w-3.5 h-3.5" /> },
    { id: 'report', label: 'Lab Report', icon: <FileText className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-5">
      {/* Experiment Header (hidden when printing report) */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-teal-700 font-medium">
              Experiment {experiment.id} · {experiment.syllabusMapping}
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-navy-900 tracking-tight">
              {experiment.title}
            </h1>
            <p className="text-xs text-slate-600 max-w-3xl">{experiment.aim}</p>
          </div>

          <button
            type="button"
            onClick={() => onUpdateRecord((prev) => ({ ...prev, completed: !prev.completed }))}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border cursor-pointer whitespace-nowrap ${
              record.completed
                ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {record.completed ? 'Completed' : 'Mark Complete'}
          </button>
        </div>

        {/* Segmented Workspace Tabs */}
        <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === t.id
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-600 hover:text-navy-900'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {toastMessage && (
        <div className="no-print bg-teal-600 text-white text-xs font-medium px-4 py-2.5 rounded-lg">
          {toastMessage}
        </div>
      )}

      {/* Tab Content */}
      {activeTab === 'theory' && (
        <TheoryPanel experiment={experiment} onStartSim={() => setActiveTab('sim')} />
      )}

      {activeTab === 'sim' && (
        <div className="space-y-5">
          {/* Two-Zone Sandbox Layout: Interactive PFD/Stage (Left/Top) + Control Deck (Right) */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
            <div className="xl:col-span-8 space-y-4">
              <ExperimentSimulator
                experiment={experiment}
                params={params}
                output={output}
                isRunning={isRunning}
                selectedEquipment={selectedEquipment}
                onSelectEquipment={setSelectedEquipment}
              />
              <DigitalInstruments
                measurements={output.measurements}
                summaryResult={output.summaryResult}
              />
            </div>

            <div className="xl:col-span-4">
              <ControlPanel
                parameters={experiment.parameters}
                values={params}
                isRunning={isRunning}
                onChange={handleParamChange}
                onToggleRun={() => setIsRunning((r) => !r)}
                onReset={handleReset}
                onRecordTrial={handleRecordSimulatedTrial}
              />
            </div>
          </div>

          <CalculationsPanel output={output} modelNote={experiment.modelNote} />
        </div>
      )}

      {activeTab === 'data' && (
        <div className="space-y-5">
          <ObservationTable
            experimentNumber={experiment.id}
            experimentTitle={experiment.title}
            columns={experiment.observationColumns}
            rows={record.trials}
            onAddManualRow={handleAddManualRow}
            onUpdateRow={handleUpdateRow}
            onDeleteRow={handleDeleteRow}
            onResetRows={handleResetRows}
            onRecordCurrentSim={handleRecordSimulatedTrial}
          />
          <GraphsPanel
            output={output}
            trials={record.trials}
            columns={experiment.observationColumns}
          />
          <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <h3 className="text-sm font-semibold text-navy-900">Results &amp; Conclusion</h3>
            <p className="text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold">Simulated Result: </span>
              {output.summaryResult}
            </p>
            <p className="text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold">Conclusion: </span>
              {record.customConclusion}
            </p>
          </div>
        </div>
      )}

      {activeTab === 'assess' && (
        <AssessmentPanel
          experiment={experiment}
          record={record}
          onUpdateMcq={(answers, submitted, score) =>
            onUpdateRecord((prev) => ({
              ...prev,
              mcqAnswers: answers,
              mcqSubmitted: submitted,
              mcqScore: score,
            }))
          }
          onUpdateShortAnswers={(answers, checked) =>
            onUpdateRecord((prev) => ({
              ...prev,
              shortAnswers: answers,
              shortChecked: checked,
            }))
          }
        />
      )}

      {activeTab === 'report' && (
        <LabReportView
          experiment={experiment}
          record={record}
          profile={profile}
          output={output}
          onUpdateProfile={onUpdateProfile}
          onUpdateReportFields={(fields) =>
            onUpdateRecord((prev) => ({ ...prev, ...fields }))
          }
        />
      )}
    </div>
  );
};
