import { EXPERIMENTS } from '../data/experiments';
import type { ExperimentId, ExperimentRecord, StudentProfile } from '../types/lab';

const PROFILE_KEY = 'petrochem_vlab_profile_v1';
const RECORDS_KEY = 'petrochem_vlab_records_v1';

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  studentName: '',
  rollNumber: '',
  institutionName: 'Department of Chemical Engineering',
  departmentName: 'Chemical Engineering Department',
};

export function loadStudentProfile(): StudentProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return DEFAULT_STUDENT_PROFILE;
    return { ...DEFAULT_STUDENT_PROFILE, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_STUDENT_PROFILE;
  }
}

export function saveStudentProfile(profile: StudentProfile): void {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function createInitialRecord(experimentId: ExperimentId): ExperimentRecord {
  const exp = EXPERIMENTS.find((e) => e.id === experimentId) ?? EXPERIMENTS[0];
  const today = new Date().toISOString().split('T')[0];
  return {
    experimentId,
    completed: false,
    lastVisited: new Date().toISOString(),
    trials: exp.sampleRows.map((r) => ({ ...r, values: { ...r.values } })),
    mcqAnswers: {},
    mcqSubmitted: false,
    mcqScore: null,
    shortAnswers: {},
    shortChecked: false,
    reportDate: today,
    customConclusion: exp.defaultConclusion,
    remarks: '',
  };
}

export function loadAllExperimentRecords(): Record<ExperimentId, ExperimentRecord> {
  const defaults = {} as Record<ExperimentId, ExperimentRecord>;
  for (const exp of EXPERIMENTS) {
    defaults[exp.id] = createInitialRecord(exp.id);
  }
  try {
    const raw = localStorage.getItem(RECORDS_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<Record<string, Partial<ExperimentRecord>>>;
    for (const exp of EXPERIMENTS) {
      const saved = parsed[String(exp.id)];
      if (saved) {
        defaults[exp.id] = {
          ...defaults[exp.id],
          ...saved,
          experimentId: exp.id,
        };
      }
    }
    return defaults;
  } catch {
    return defaults;
  }
}

export function saveAllExperimentRecords(records: Record<ExperimentId, ExperimentRecord>): void {
  try {
    localStorage.setItem(RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota errors
  }
}
