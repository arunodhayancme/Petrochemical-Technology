import React from 'react';
import { Printer, Download, CheckCircle2 } from 'lucide-react';
import { COURSE_INFO } from '../../data/experiments';
import type { ExperimentCurriculum, ExperimentRecord, SimulationOutput, StudentProfile } from '../../types/lab';
import { exportObservationsToCsv } from '../../utils/csvExport';
import { GraphsPanel } from './GraphsPanel';

interface LabReportViewProps {
  experiment: ExperimentCurriculum;
  record: ExperimentRecord;
  profile: StudentProfile;
  output: SimulationOutput;
  onUpdateProfile: (profile: StudentProfile) => void;
  onUpdateReportFields: (fields: Partial<ExperimentRecord>) => void;
}

export const LabReportView: React.FC<LabReportViewProps> = ({
  experiment,
  record,
  profile,
  output,
  onUpdateProfile,
  onUpdateReportFields,
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-4">
      {/* Editable Report Metadata & Print Toolbar (Hidden in Print) */}
      <div className="no-print bg-white border border-slate-200 rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div>
            <h3 className="text-sm font-semibold text-navy-900">Laboratory Report Generator</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Customize student details, date, conclusion, and remarks, then Print / Save as PDF.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                exportObservationsToCsv(
                  experiment.id,
                  experiment.title,
                  experiment.observationColumns,
                  record.trials
                )
              }
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Observations CSV
            </button>
            <button
              type="button"
              onClick={() => onUpdateReportFields({ completed: !record.completed })}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border cursor-pointer ${
                record.completed
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                  : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {record.completed ? 'Marked Completed' : 'Mark Experiment Complete'}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-navy-900 text-white hover:bg-navy-800 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save as PDF
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Student Name</label>
            <input
              type="text"
              value={profile.studentName}
              onChange={(e) => onUpdateProfile({ ...profile, studentName: e.target.value })}
              placeholder="Enter student name"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Roll / Register Number</label>
            <input
              type="text"
              value={profile.rollNumber}
              onChange={(e) => onUpdateProfile({ ...profile, rollNumber: e.target.value })}
              placeholder="e.g. 24CHE1042"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Institution Name</label>
            <input
              type="text"
              value={profile.institutionName}
              onChange={(e) => onUpdateProfile({ ...profile, institutionName: e.target.value })}
              placeholder="Institution name"
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Experiment Date</label>
            <input
              type="date"
              value={record.reportDate}
              onChange={(e) => onUpdateReportFields({ reportDate: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Student Conclusion (Editable)</label>
            <textarea
              rows={3}
              value={record.customConclusion}
              onChange={(e) => onUpdateReportFields({ customConclusion: e.target.value })}
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Additional Remarks / Observations</label>
            <textarea
              rows={3}
              value={record.remarks}
              onChange={(e) => onUpdateReportFields({ remarks: e.target.value })}
              placeholder="Optional faculty/student remarks..."
              className="w-full rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-900"
            />
          </div>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <div className="print-container bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6 text-slate-900">
        {/* Academic Header */}
        <div className="border-b-2 border-navy-900 pb-4 flex flex-wrap justify-between gap-4">
          <div>
            <div className="text-xs font-semibold text-teal-700 uppercase tracking-wider">
              {profile.institutionName || 'Chemical Engineering Department'}
            </div>
            <h2 className="text-xl font-bold text-navy-900 mt-1">
              {COURSE_INFO.laboratoryName}
            </h2>
            <div className="text-xs text-slate-600 mt-1">
              {COURSE_INFO.departmentName} · Course {COURSE_INFO.courseCode}: {COURSE_INFO.courseName}
            </div>
          </div>
          <div className="text-xs space-y-1 font-mono text-slate-700">
            <div><span className="font-semibold">Student:</span> {profile.studentName || '____________________'}</div>
            <div><span className="font-semibold">Roll No:</span> {profile.rollNumber || '____________________'}</div>
            <div><span className="font-semibold">Date:</span> {record.reportDate}</div>
            <div><span className="font-semibold">Experiment:</span> #{experiment.id} of 10</div>
          </div>
        </div>

        {/* Title & Aim */}
        <div className="space-y-2">
          <div className="text-xs font-mono text-slate-500">{experiment.syllabusMapping}</div>
          <h3 className="text-lg font-bold text-navy-900">
            Experiment {experiment.id}: {experiment.title}
          </h3>
          <p className="text-xs leading-relaxed"><span className="font-semibold">Aim: </span>{experiment.aim}</p>
          <div className="text-xs">
            <span className="font-semibold">Learning Objectives:</span>
            <ul className="list-disc pl-5 mt-1 space-y-0.5 text-slate-700">
              {experiment.objectives.map((o, i) => <li key={i}>{o}</li>)}
            </ul>
          </div>
        </div>

        {/* Theory & Reactions */}
        <div className="space-y-2 page-break-inside-avoid">
          <h4 className="text-sm font-bold text-navy-900 border-b border-slate-200 pb-1">Theory &amp; Chemical Equations</h4>
          {experiment.theorySections.map((t, i) => (
            <p key={i} className="text-xs text-slate-700 leading-relaxed">
              <span className="font-semibold text-navy-900">{t.heading}: </span>
              {t.content}
            </p>
          ))}
          <div className="space-y-1 pt-1">
            {experiment.reactions.map((rxn, i) => (
              <div key={i} className="text-xs font-mono bg-slate-50 border border-slate-200 rounded px-2.5 py-1.5">
                {rxn.title}: {rxn.equation}
              </div>
            ))}
          </div>
        </div>

        {/* Apparatus & Procedure */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 page-break-inside-avoid">
          <div>
            <h4 className="text-sm font-bold text-navy-900 border-b border-slate-200 pb-1 mb-2">Apparatus &amp; Units</h4>
            <ul className="list-disc pl-4 space-y-0.5 text-xs text-slate-700">
              {experiment.apparatus.map((a) => <li key={a.id}>{a.name}</li>)}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-navy-900 border-b border-slate-200 pb-1 mb-2">Procedure</h4>
            <ol className="list-decimal pl-4 space-y-0.5 text-xs text-slate-700">
              {experiment.procedure.map((p, i) => <li key={i}>{p}</li>)}
            </ol>
          </div>
        </div>

        {/* Observations Table */}
        <div className="space-y-2 page-break-inside-avoid">
          <h4 className="text-sm font-bold text-navy-900 border-b border-slate-200 pb-1">Recorded Observations</h4>
          <div className="overflow-x-auto border border-slate-200 rounded">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-100 border-b border-slate-200">
                  <th className="py-1.5 px-2 font-semibold">Trial</th>
                  <th className="py-1.5 px-2 font-semibold">Type</th>
                  {experiment.observationColumns.map((c) => (
                    <th key={c.key} className="py-1.5 px-2 font-semibold">
                      {c.label} {c.unit !== '-' ? `(${c.unit})` : ''}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {record.trials.map((row) => (
                  <tr key={row.id}>
                    <td className="py-1.5 px-2 font-mono">{row.trialNumber}</td>
                    <td className="py-1.5 px-2">{row.source === 'sample' ? 'Sample' : row.source === 'simulated' ? 'Simulated' : 'Manual'}</td>
                    {experiment.observationColumns.map((c) => (
                      <td key={c.key} className="py-1.5 px-2 font-mono tabular-nums">{String(row.values[c.key] ?? '-')}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Sample Calculations & Live Results */}
        <div className="space-y-2 page-break-inside-avoid">
          <h4 className="text-sm font-bold text-navy-900 border-b border-slate-200 pb-1">Calculations &amp; Results</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            {output.calculations.map((c, idx) => (
              <div key={idx} className="border border-slate-200 rounded p-2.5 text-xs space-y-1">
                <div className="font-semibold text-navy-900">{c.title}</div>
                <div className="font-mono text-[11px] text-slate-600">{c.formula}</div>
                <div className="font-mono text-[11px] text-slate-800">{c.substitution}</div>
                <div className="font-mono font-semibold text-teal-700">= {c.result}</div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-800 pt-1">
            <span className="font-semibold">Simulated Result Summary: </span>
            {output.summaryResult}
          </p>
        </div>

        {/* Graphs */}
        <div className="space-y-2 page-break-inside-avoid">
          <h4 className="text-sm font-bold text-navy-900 border-b border-slate-200 pb-1">Scientific Graphs</h4>
          <GraphsPanel
            output={output}
            trials={record.trials}
            columns={experiment.observationColumns}
            compact
          />
        </div>

        {/* Conclusion & Remarks */}
        <div className="space-y-2 page-break-inside-avoid">
          <h4 className="text-sm font-bold text-navy-900 border-b border-slate-200 pb-1">Conclusion &amp; Remarks</h4>
          <p className="text-xs text-slate-800 leading-relaxed">{record.customConclusion}</p>
          {record.remarks && (
            <p className="text-xs text-slate-700">
              <span className="font-semibold">Remarks: </span>
              {record.remarks}
            </p>
          )}
          {record.mcqSubmitted && record.mcqScore !== null && (
            <p className="text-xs font-mono text-teal-800">
              Assessment Score: {record.mcqScore}/{experiment.mcqs.length} MCQs
            </p>
          )}
        </div>

        {/* Viva Questions Reference */}
        <div className="space-y-2 page-break-inside-avoid">
          <h4 className="text-sm font-bold text-navy-900 border-b border-slate-200 pb-1">Viva Voce Questions</h4>
          <ol className="list-decimal pl-5 space-y-1 text-xs text-slate-700">
            {experiment.vivaQuestions.slice(0, 10).map((v) => (
              <li key={v.id}>
                <span className="font-medium text-navy-900">{v.question}</span> — {v.answer}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
};
