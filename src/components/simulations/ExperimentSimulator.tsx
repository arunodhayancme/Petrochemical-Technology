import React from 'react';
import type { ExperimentCurriculum, SimulationOutput, SimulationParams } from '../../types/lab';
import { EquipmentInspector } from './EquipmentInspector';
import { Exp1RefinerySim } from './Exp1RefinerySim';
import { Exp2ReformingSim } from './Exp2ReformingSim';
import { Exp3CrackingSim } from './Exp3CrackingSim';
import { Exp4BtxSim } from './Exp4BtxSim';
import { Exp5StyreneSim } from './Exp5StyreneSim';
import { Exp6CumeneSim } from './Exp6CumeneSim';
import { Exp7PvcSim } from './Exp7PvcSim';
import { Exp8PolyolefinSim } from './Exp8PolyolefinSim';
import { Exp9NylonSim } from './Exp9NylonSim';
import { Exp10LubricantSim } from './Exp10LubricantSim';

interface ExperimentSimulatorProps {
  experiment: ExperimentCurriculum;
  params: SimulationParams;
  output: SimulationOutput;
  isRunning: boolean;
  selectedEquipment: string | null;
  onSelectEquipment: (id: string) => void;
}

export const ExperimentSimulator: React.FC<ExperimentSimulatorProps> = ({
  experiment,
  params,
  output,
  isRunning,
  selectedEquipment,
  onSelectEquipment,
}) => {
  const props = {
    params,
    output,
    isRunning,
    selectedEquipment,
    onSelectEquipment,
  };

  const renderSim = () => {
    switch (experiment.id) {
      case 1:
        return <Exp1RefinerySim {...props} />;
      case 2:
        return <Exp2ReformingSim {...props} />;
      case 3:
        return <Exp3CrackingSim {...props} />;
      case 4:
        return <Exp4BtxSim {...props} />;
      case 5:
        return <Exp5StyreneSim {...props} />;
      case 6:
        return <Exp6CumeneSim {...props} />;
      case 7:
        return <Exp7PvcSim {...props} />;
      case 8:
        return <Exp8PolyolefinSim {...props} />;
      case 9:
        return <Exp9NylonSim {...props} />;
      case 10:
        return <Exp10LubricantSim {...props} />;
    }
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-4">
      {renderSim()}
      <EquipmentInspector
        apparatus={experiment.apparatus}
        selectedId={selectedEquipment}
        onSelect={onSelectEquipment}
      />
    </div>
  );
};
