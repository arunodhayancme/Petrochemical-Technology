import { EXPERIMENTS_PART_1 } from './experimentsPart1';
import { EXPERIMENTS_PART_2 } from './experimentsPart2';
import type { ExperimentCurriculum, ExperimentId, UnitId } from '../types/lab';

export const COURSE_INFO = {
  departmentName: 'Chemical Engineering Department',
  laboratoryName: 'Petrochemical Technology Virtual Laboratory',
  courseCode: '24CHE05',
  courseName: 'Petrochemical Technology',
  courseCategory: 'Professional Elective Course',
  structure: '3-0-0-3 (L-T-P-C)',
  duration: '45 Periods',
  totalExperiments: 10,
  academicLevel: 'Undergraduate Engineering Students',
};

export const UNITS_METADATA: { id: UnitId; title: string; subtitle: string; experimentIds: ExperimentId[] }[] = [
  { id: 'unit-1', title: 'Unit I – Petrochemicals Evolution', subtitle: 'Refinery–petrochemical integration & feedstock routes', experimentIds: [1] },
  { id: 'unit-2', title: 'Unit II – Intermediates for Petrochemical Industries', subtitle: 'Catalytic reforming, steam cracking & BTX recovery', experimentIds: [2, 3, 4] },
  { id: 'unit-3', title: 'Unit III – Complex Petrochemical Products', subtitle: 'Styrene, cumene-phenol/acetone & vinyl chloride/PVC', experimentIds: [5, 6, 7] },
  { id: 'unit-4', title: 'Unit IV – Polymers', subtitle: 'Polyolefins (LDPE/HDPE/PP) & Nylon 6,10 fibres', experimentIds: [8, 9] },
  { id: 'unit-5', title: 'Unit V – Global Chemicals', subtitle: 'Lubricant viscosity, ASTM D341 & additive performance', experimentIds: [10] },
];

export const EXPERIMENTS: ExperimentCurriculum[] = [...EXPERIMENTS_PART_1, ...EXPERIMENTS_PART_2];

export function getExperimentById(id: ExperimentId): ExperimentCurriculum {
  return EXPERIMENTS.find((e) => e.id === id) ?? EXPERIMENTS[0];
}
