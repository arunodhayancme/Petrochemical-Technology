import React, { useState } from 'react';
import { CheckCircle2, XCircle, ChevronDown, ChevronUp, RotateCcw } from 'lucide-react';
import type { ExperimentCurriculum, ExperimentRecord } from '../../types/lab';

interface AssessmentPanelProps {
  experiment: ExperimentCurriculum;
  record: ExperimentRecord;
  onUpdateMcq: (answers: Record<string, number>, submitted: boolean, score: number | null) => void;
  onUpdateShortAnswers: (answers: Record<string, string>, checked: boolean) => void;
}

export const AssessmentPanel: React.FC<AssessmentPanelProps> = ({
  experiment,
  record,
  onUpdateMcq,
  onUpdateShortAnswers,
}) => {
  const [subTab, setSubTab] = useState<'mcq' | 'short' | 'viva'>('mcq');
  const [openViva, setOpenViva] = useState<Record<string, boolean>>({});

  const selectOption = (qId: string, idx: number) => {
    if (record.mcqSubmitted) return;
    onUpdateMcq({ ...record.mcqAnswers, [qId]: idx }, false, null);
  };

  const submitMcqs = () => {
    let correct = 0;
    for (const q of experiment.mcqs) {
      if (record.mcqAnswers[q.id] === q.correctIndex) correct++;
    }
    onUpdateMcq(record.mcqAnswers, true, correct);
  };

  const resetMcqs = () => {
    onUpdateMcq({}, false, null);
  };

  const evaluateKeywords = (answer: string, keywords: string[]) => {
    const lower = answer.toLowerCase();
    const matched = keywords.filter((kw) => lower.includes(kw.toLowerCase()));
    return { matchedCount: matched.length, total: keywords.length };
  };

  return (
    <div className="space-y-4">
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setSubTab('mcq')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'mcq' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            Multiple Choice ({experiment.mcqs.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('short')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'short' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            Short Answer ({experiment.shortAnswers.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('viva')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              subTab === 'viva' ? 'bg-white text-navy-900 shadow-sm' : 'text-slate-600 hover:text-navy-900'
            }`}
          >
            Viva Voce ({experiment.vivaQuestions.length})
          </button>
        </div>

        {record.mcqSubmitted && record.mcqScore !== null && (
          <div className="text-xs font-mono font-semibold text-teal-800">
            MCQ Score: {record.mcqScore} / {experiment.mcqs.length} (
            {Math.round((record.mcqScore / experiment.mcqs.length) * 100)}%)
          </div>
        )}
      </div>

      {/* 10 MCQs */}
      {subTab === 'mcq' && (
        <div className="space-y-3">
          {experiment.mcqs.map((q, idx) => {
            const chosen = record.mcqAnswers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={q.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                <div className="text-sm font-medium text-navy-900">
                  {idx + 1}. {q.question}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {q.options.map((opt, oIdx) => {
                    const selected = chosen === oIdx;
                    let cls = 'border-slate-200 bg-slate-50 text-slate-800 hover:border-teal-500';
                    if (record.mcqSubmitted) {
                      if (oIdx === q.correctIndex) {
                        cls = 'border-emerald-500 bg-emerald-50 text-emerald-950 font-medium';
                      } else if (selected && !isCorrect) {
                        cls = 'border-red-400 bg-red-50 text-red-900';
                      } else {
                        cls = 'border-slate-200 bg-white text-slate-500';
                      }
                    } else if (selected) {
                      cls = 'border-navy-900 bg-navy-900 text-white';
                    }

                    return (
                      <button
                        key={oIdx}
                        type="button"
                        onClick={() => selectOption(q.id, oIdx)}
                        className={`text-left px-3 py-2 rounded-lg border text-xs transition-colors cursor-pointer ${cls}`}
                      >
                        {String.fromCharCode(65 + oIdx)}. {opt}
                      </button>
                    );
                  })}
                </div>

                {record.mcqSubmitted && (
                  <div className={`text-xs rounded-lg p-2.5 flex items-start gap-2 ${isCorrect ? 'bg-emerald-50 text-emerald-900' : 'bg-amber-50 text-amber-950'}`}>
                    {isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-semibold">
                        {isCorrect ? 'Correct: ' : `Correct Answer (${String.fromCharCode(65 + q.correctIndex)}): `}
                      </span>
                      {q.explanation}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
            {record.mcqSubmitted ? (
              <button
                type="button"
                onClick={resetMcqs}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Retake Quiz
              </button>
            ) : (
              <button
                type="button"
                onClick={submitMcqs}
                className="px-5 py-2 text-xs font-semibold rounded-lg bg-teal-600 text-white hover:bg-teal-700 cursor-pointer"
              >
                Submit &amp; Grade Quiz
              </button>
            )}
          </div>
        </div>
      )}

      {/* 5 Short Answer Questions */}
      {subTab === 'short' && (
        <div className="space-y-3">
          {experiment.shortAnswers.map((sq, idx) => {
            const val = record.shortAnswers[sq.id] ?? '';
            const kwCheck = evaluateKeywords(val, sq.keywords);
            return (
              <div key={sq.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2.5">
                <div className="text-sm font-medium text-navy-900">
                  {idx + 1}. {sq.question}
                </div>
                <textarea
                  rows={3}
                  value={val}
                  onChange={(e) =>
                    onUpdateShortAnswers({ ...record.shortAnswers, [sq.id]: e.target.value }, record.shortChecked)
                  }
                  placeholder="Write your engineering explanation or calculation here..."
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                />
                {record.shortChecked && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-3 space-y-1 text-xs">
                    <div className="font-mono text-teal-700 font-semibold">
                      Key Concept Match: {kwCheck.matchedCount} / {kwCheck.total} expected concepts mentioned
                    </div>
                    <div className="text-slate-700">
                      <span className="font-semibold text-navy-900">Model Answer: </span>
                      {sq.sampleAnswer}
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => onUpdateShortAnswers(record.shortAnswers, !record.shortChecked)}
              className="px-5 py-2 text-xs font-semibold rounded-lg bg-navy-900 text-white hover:bg-navy-800 cursor-pointer"
            >
              {record.shortChecked ? 'Hide Model Answers' : 'Check Answers & Show Model Solutions'}
            </button>
          </div>
        </div>
      )}

      {/* 10+ Viva Questions */}
      {subTab === 'viva' && (
        <div className="bg-white border border-slate-200 rounded-xl divide-y divide-slate-200">
          {experiment.vivaQuestions.map((vq, idx) => {
            const isOpen = !!openViva[vq.id];
            return (
              <div key={vq.id} className="p-4">
                <button
                  type="button"
                  onClick={() => setOpenViva((prev) => ({ ...prev, [vq.id]: !prev[vq.id] }))}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="text-sm font-medium text-navy-900">
                    Q{idx + 1}. {vq.question}
                  </span>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                  )}
                </button>
                {isOpen && (
                  <div className="mt-2 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 leading-relaxed">
                    <span className="font-semibold text-teal-700">Expected Viva Response: </span>
                    {vq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
