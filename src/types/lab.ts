export type UnitId = 'unit-1' | 'unit-2' | 'unit-3' | 'unit-4' | 'unit-5';

export type ExperimentId = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10;

export interface ReactionEquation {
  title: string;
  equation: string;
  conditions: string;
  notes: string;
}

export interface ApparatusItem {
  id: string;
  name: string;
  role: string;
  operatingNote: string;
}

export interface ParameterDefinition {
  key: string;
  label: string;
  unit: string;
  type: 'range' | 'select';
  min?: number;
  max?: number;
  step?: number;
  options?: { value: string; label: string }[];
  defaultValue: number | string;
  description: string;
}

export interface MeasurementItem {
  key: string;
  label: string;
  value: number | string;
  unit: string;
  category: 'input' | 'measured' | 'calculated';
  precision?: number;
}

export interface CalculationStep {
  title: string;
  formula: string;
  substitution: string;
  result: string;
}

export interface SimulationOutput {
  measurements: MeasurementItem[];
  calculations: CalculationStep[];
  assumptions: string[];
  massBalance: {
    totalIn: number;
    totalOut: number;
    errorPercent: number;
    unit: string;
  };
  streams: Record<string, number | string>;
  chartData: {
    id: string;
    title: string;
    subtitle: string;
    xLabel: string;
    yLabel: string;
    type: 'line' | 'bar' | 'composed';
    series: { key: string; name: string; color: string }[];
    data: Record<string, number | string>[];
  }[];
  summaryResult: string;
}

export type SimulationParams = Record<string, number | string>;

export interface ObservationColumn {
  key: string;
  label: string;
  unit: string;
  category: 'input' | 'measured' | 'calculated';
}

export interface ObservationRow {
  id: string;
  trialNumber: number;
  source: 'sample' | 'simulated' | 'manual';
  timestamp: string;
  values: Record<string, number | string>;
}

export interface McqQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface ShortAnswerQuestion {
  id: string;
  question: string;
  keywords: string[];
  sampleAnswer: string;
}

export interface VivaQuestion {
  id: string;
  question: string;
  answer: string;
}

export interface ExperimentCurriculum {
  id: ExperimentId;
  unitId: UnitId;
  unitTitle: string;
  title: string;
  shortTitle: string;
  syllabusMapping: string;
  introduction: string;
  aim: string;
  objectives: string[];
  theorySections: { heading: string; content: string }[];
  reactions: ReactionEquation[];
  apparatus: ApparatusItem[];
  procedure: string[];
  safetyPrecautions: string[];
  modelNote: string;
  parameters: ParameterDefinition[];
  observationColumns: ObservationColumn[];
  sampleRows: ObservationRow[];
  mcqs: McqQuestion[];
  shortAnswers: ShortAnswerQuestion[];
  vivaQuestions: VivaQuestion[];
  defaultConclusion: string;
}

export interface StudentProfile {
  studentName: string;
  rollNumber: string;
  institutionName: string;
  departmentName: string;
}

export interface ExperimentRecord {
  experimentId: ExperimentId;
  completed: boolean;
  lastVisited: string;
  trials: ObservationRow[];
  mcqAnswers: Record<string, number>;
  mcqSubmitted: boolean;
  mcqScore: number | null;
  shortAnswers: Record<string, string>;
  shortChecked: boolean;
  reportDate: string;
  customConclusion: string;
  remarks: string;
}
