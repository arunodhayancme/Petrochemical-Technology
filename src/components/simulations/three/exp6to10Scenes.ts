import * as THREE from 'three';
import {
  createColumnUnit,
  createExchangerUnit,
  createFlowPipe,
  createNylonInterfacialStage,
  createPolyolefinChainStage,
  createPvcDropletStage,
  createReactorUnit,
  createSkidUnit,
  createTankUnit,
  createViscometerStage,
  type CalloutDefinition,
  type LiveSimState,
  type SceneUnitHandle,
  type UnitUpdater,
} from './equipmentBuilders';
import type { BuiltExperimentScene } from './exp1to5Scenes';
import { STREAM_COLORS, STREAM_HEX, type LabMaterialPalette } from './threeEngine';

function composeScene(
  units: Record<string, SceneUnitHandle>,
  pipes: { group: THREE.Group; update: UnitUpdater }[],
  getCallouts: (live: LiveSimState) => CalloutDefinition[],
  defaultCameraPos: [number, number, number] = [0, 5.4, 11.8],
  defaultTarget: [number, number, number] = [0, 1.35, 0]
): BuiltExperimentScene {
  const root = new THREE.Group();
  Object.values(units).forEach((u) => root.add(u.group));
  pipes.forEach((p) => root.add(p.group));

  const update: UnitUpdater = (dt, elapsed, live) => {
    Object.entries(units).forEach(([id, unit]) => {
      unit.selectionRing.visible = live.selectedEquipment === id;
      unit.update?.(dt, elapsed, live);
    });
    pipes.forEach((p) => p.update(dt, elapsed, live));
  };

  return { root, units, update, getCallouts, defaultCameraPos, defaultTarget };
}

export function buildExp6Scene(palette: LabMaterialPalette): BuiltExperimentScene {
  const units: Record<string, SceneUnitHandle> = {
    'benz-tank': createTankUnit({
      equipmentId: 'benz-tank',
      position: [-6.7, 0, -1.35],
      palette,
      liquidColor: STREAM_COLORS.aromatic,
      radius: 0.56,
      height: 1.35,
      getLevel: (live) => 0.3 + (Number(live.params.benzeneToPropylene ?? 2.2) / 4) * 0.6,
    }),
    'prop-tank': createTankUnit({
      equipmentId: 'prop-tank',
      position: [-6.7, 0, 1.45],
      palette,
      liquidColor: STREAM_COLORS.olefin,
      radius: 0.56,
      height: 1.35,
      getLevel: (live) => 0.35 + (Number(live.params.propyleneFlow ?? 100) / 250) * 0.55,
    }),
    'alk-reactor': createReactorUnit({
      equipmentId: 'alk-reactor',
      position: [-3.9, 0, 0.1],
      palette,
      bedColor: STREAM_COLORS.olefin,
      radius: 0.68,
      height: 2.0,
      getHeatNorm: (live) => Number(live.params.alkylationConv ?? 94) / 100,
    }),
    'ox-reactor': createReactorUnit({
      equipmentId: 'ox-reactor',
      position: [-1.15, 0, 0.1],
      palette,
      bedColor: STREAM_COLORS.cooling,
      radius: 0.7,
      height: 2.1,
      getHeatNorm: (live) => Number(live.params.oxidationConv ?? 85) / 100,
    }),
    'cleav-reactor': createReactorUnit({
      equipmentId: 'cleav-reactor',
      position: [1.6, 0, 0.1],
      palette,
      bedColor: STREAM_COLORS.steam,
      radius: 0.68,
      height: 2.0,
      jacketColor: STREAM_COLORS.cooling,
      getHeatNorm: (live) => Number(live.params.cleavageConv ?? 97) / 100,
    }),
    'heat-exch': createExchangerUnit({
      equipmentId: 'heat-exch',
      position: [1.6, 0, -2.25],
      palette,
      tubeColor: STREAM_COLORS.cooling,
    }),
    'sep-cols': createColumnUnit({
      equipmentId: 'sep-cols',
      position: [4.25, 0, 0.1],
      palette,
      trayColor: STREAM_COLORS.olefin,
      radius: 0.54,
      height: 2.9,
      trayCount: 6,
    }),
    'phenol-rec': createTankUnit({
      equipmentId: 'phenol-rec',
      position: [6.65, 0, -1.35],
      palette,
      liquidColor: STREAM_COLORS.olefin,
      radius: 0.56,
      height: 1.4,
      getLevel: (live) => 0.35 + (Number(live.streams.overallPhenolYieldPct ?? 68) / 100) * 0.55,
    }),
    'acetone-rec': createTankUnit({
      equipmentId: 'acetone-rec',
      position: [6.65, 0, 1.45],
      palette,
      liquidColor: STREAM_COLORS.cooling,
      radius: 0.56,
      height: 1.4,
      getLevel: (live) => 0.35 + (Number(live.streams.overallPhenolYieldPct ?? 68) / 100) * 0.55,
    }),
  };

  const pipes = [
    createFlowPipe({ points: [[-6.1, 0.9, -1.35], [-4.6, 1.0, 0.1]], stream: 'aromatic' }),
    createFlowPipe({ points: [[-6.1, 0.9, 1.45], [-4.6, 0.85, 0.1]], stream: 'olefin' }),
    createFlowPipe({ points: [[-3.2, 1.15, 0.1], [-1.85, 1.15, 0.1]], stream: 'olefin' }),
    createFlowPipe({ points: [[-0.45, 1.15, 0.1], [0.9, 1.15, 0.1]], stream: 'cooling' }),
    createFlowPipe({ points: [[1.6, 1.4, 0.1], [1.6, 1.1, -1.65]], stream: 'cooling' }),
    createFlowPipe({ points: [[2.3, 1.15, 0.1], [3.7, 1.3, 0.1]], stream: 'steam' }),
    createFlowPipe({ points: [[4.8, 1.9, 0.1], [6.05, 1.2, -1.35]], stream: 'olefin' }),
    createFlowPipe({ points: [[4.8, 1.1, 0.1], [6.05, 1.0, 1.45]], stream: 'cooling' }),
    // Benzene Recycle Loop
    createFlowPipe({
      points: [[-3.9, 2.75, 0.1], [-3.9, 3.35, -2.0], [-6.7, 3.35, -2.0], [-6.7, 2.0, -1.35]],
      stream: 'recycle',
      dashed: true,
      particleCount: 8,
    }),
    // Cumene Recycle Loop
    createFlowPipe({
      points: [[-1.15, 0.65, 0.9], [-1.15, 0.45, 2.3], [-2.5, 0.45, 2.3], [-2.5, 0.85, 0.1]],
      stream: 'fuel',
      dashed: true,
      particleCount: 6,
    }),
  ];

  const getCallouts = (live: LiveSimState): CalloutDefinition[] => {
    const s = live.streams;
    return [
      { equipmentId: 'benz-tank', label: 'Benzene', metric: `${s.benzFeed} kmol/h`, accentHex: STREAM_HEX.aromatic, worldPos: new THREE.Vector3(-6.7, 2.25, -1.35) },
      { equipmentId: 'prop-tank', label: 'Propylene', metric: `${s.propFeed} kmol/h`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(-6.7, 2.25, 1.45) },
      { equipmentId: 'alk-reactor', label: '1. Alkylation', metric: `Cumene ${s.cumeneFormed}`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(-3.9, 3.15, 0.1) },
      { equipmentId: 'ox-reactor', label: '2. Oxidation', metric: `CHP ${s.chpFormed}`, accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(-1.15, 3.25, 0.1) },
      { equipmentId: 'cleav-reactor', label: '3. Cleavage', metric: `${live.params.cleavageConv}% Conv`, accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(1.6, 3.15, 0.1) },
      { equipmentId: 'heat-exch', label: 'Safety Coolers', metric: 'Exotherm Control', accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(1.6, 1.7, -2.25) },
      { equipmentId: 'sep-cols', label: 'Product Towers', metric: 'Phenol + Acetone', accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(4.25, 3.85, 0.1) },
      { equipmentId: 'phenol-rec', label: 'Phenol', metric: `${s.phenolMass} kg/h`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(6.65, 2.3, -1.35) },
      { equipmentId: 'acetone-rec', label: 'Acetone', metric: `${s.acetoneMass} kg/h`, accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(6.65, 2.3, 1.45) },
    ];
  };

  return composeScene(units, pipes, getCallouts);
}

export function buildExp7Scene(palette: LabMaterialPalette): BuiltExperimentScene {
  const units: Record<string, SceneUnitHandle> = {
    'vcm-feed': createTankUnit({
      equipmentId: 'vcm-feed',
      position: [-6.4, 0, -1.2],
      palette,
      liquidColor: STREAM_COLORS.hydrocarbon,
      radius: 0.56,
      height: 1.38,
      getLevel: (live) => 0.3 + (Number(live.params.initialVcm ?? 2000) / 5000) * 0.6,
    }),
    'init-sys': createTankUnit({
      equipmentId: 'init-sys',
      position: [-6.4, 0, 1.45],
      palette,
      liquidColor: STREAM_COLORS.steam,
      radius: 0.48,
      height: 1.2,
      getLevel: (live) => 0.35 + (Number(live.params.initiatorConc ?? 0.08) / 0.2) * 0.55,
    }),
    'poly-reactor': createReactorUnit({
      equipmentId: 'poly-reactor',
      position: [-3.2, 0, 0.1],
      palette,
      bedColor: STREAM_COLORS.olefin,
      radius: 0.92,
      height: 2.35,
      mode: 'agitated',
      jacketColor: STREAM_COLORS.cooling,
      getHeatNorm: (live) => (Number(live.params.temperature ?? 56) - 45) / 25,
    }),
    agitator: createSkidUnit({
      equipmentId: 'agitator',
      position: [-3.2, 0, -2.15],
      palette,
      accentColor: STREAM_COLORS.recycle,
      width: 1.15,
      height: 0.85,
    }),
    'temp-ctrl': createExchangerUnit({
      equipmentId: 'temp-ctrl',
      position: [-0.35, 0, -2.05],
      palette,
      tubeColor: STREAM_COLORS.cooling,
    }),
    'rec-unit': createColumnUnit({
      equipmentId: 'rec-unit',
      position: [-0.35, 0, 1.25],
      palette,
      trayColor: STREAM_COLORS.recycle,
      radius: 0.46,
      height: 2.2,
      trayCount: 4,
    }),
    'pvc-vessel': createTankUnit({
      equipmentId: 'pvc-vessel',
      position: [2.1, 0, 0.85],
      palette,
      liquidColor: STREAM_COLORS.olefin,
      radius: 0.62,
      height: 1.55,
      getLevel: (live) => 0.3 + (Number(live.streams.convPct ?? 80) / 100) * 0.62,
    }),
    'droplet-chamber': createPvcDropletStage({
      position: [5.35, 0, 0],
      palette,
    }),
  };

  const pipes = [
    createFlowPipe({ points: [[-5.8, 0.95, -1.2], [-4.15, 1.15, 0.1]], stream: 'hydrocarbon' }),
    createFlowPipe({ points: [[-5.8, 0.95, 1.45], [-4.15, 0.95, 0.1]], stream: 'steam' }),
    createFlowPipe({ points: [[-2.25, 1.25, 0.1], [-0.85, 1.1, 1.25]], stream: 'olefin' }),
    createFlowPipe({ points: [[0.15, 1.1, 1.25], [1.45, 1.1, 0.85]], stream: 'olefin' }),
    createFlowPipe({ points: [[-3.2, 1.35, -0.8], [-1.15, 0.9, -2.05]], stream: 'cooling' }),
    // VCM Stripper Recycle
    createFlowPipe({
      points: [[-0.35, 2.8, 1.25], [-1.8, 3.2, 1.9], [-6.4, 3.2, 1.9], [-6.4, 1.95, -1.2]],
      stream: 'recycle',
      dashed: true,
      particleCount: 8,
    }),
  ];

  const getCallouts = (live: LiveSimState): CalloutDefinition[] => {
    const s = live.streams;
    return [
      { equipmentId: 'vcm-feed', label: 'VCM Feed', metric: `${live.params.initialVcm} kg`, accentHex: STREAM_HEX.hydrocarbon, worldPos: new THREE.Vector3(-6.4, 2.25, -1.2) },
      { equipmentId: 'init-sys', label: 'Peroxide Init.', metric: `${live.params.initiatorConc} wt%`, accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(-6.4, 2.05, 1.45) },
      { equipmentId: 'poly-reactor', label: 'Autoclave Reactor', metric: `${live.params.temperature} °C (${(Number(live.params.temperature ?? 56) + 273.15).toFixed(0)} K) · ${s.convPct}%`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(-3.2, 3.65, 0.1) },
      { equipmentId: 'agitator', label: 'Impeller Drive', metric: 'Droplet Dispersion', accentHex: STREAM_HEX.recycle, worldPos: new THREE.Vector3(-3.2, 1.65, -2.15) },
      { equipmentId: 'temp-ctrl', label: 'Jacket Cooling', metric: `${live.params.coolingPerf}% Cap.`, accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(-0.35, 1.7, -2.05) },
      { equipmentId: 'rec-unit', label: 'VCM Stripper', metric: `Rec ${s.unreactedVcmKg} kg`, accentHex: STREAM_HEX.recycle, worldPos: new THREE.Vector3(-0.35, 3.25, 1.25) },
      { equipmentId: 'pvc-vessel', label: 'PVC Resin', metric: `${s.polymerYieldKg} kg (K=${s.kValue})`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(2.1, 2.45, 0.85) },
      { equipmentId: 'poly-reactor', label: '3D Polymer Chains', metric: '[–CH2–CHCl–]n', accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(5.35, 3.45, 0) },
    ];
  };

  return composeScene(units, pipes, getCallouts, [0.1, 5.5, 12.0], [0.1, 1.4, 0]);
}

export function buildExp8Scene(
  palette: LabMaterialPalette,
  polymerType: string
): BuiltExperimentScene {
  const isLdpe = polymerType === 'LDPE';
  const isPp = polymerType === 'PP';
  const monomerId = isPp ? 'c3-tank' : 'c2-tank';

  const units: Record<string, SceneUnitHandle> = {
    [monomerId]: createTankUnit({
      equipmentId: monomerId,
      position: [-6.4, 0, -1.25],
      palette,
      liquidColor: isPp ? STREAM_COLORS.aromatic : STREAM_COLORS.olefin,
      radius: 0.56,
      height: 1.4,
      getLevel: (live) => 0.35 + (Number(live.params.monomerFeed ?? 4000) / 8000) * 0.55,
    }),
    'cat-feed': createTankUnit({
      equipmentId: 'cat-feed',
      position: [-6.4, 0, 1.45],
      palette,
      liquidColor: STREAM_COLORS.steam,
      radius: 0.48,
      height: 1.2,
      getLevel: () => 0.72,
    }),
    'poly-reactors': createReactorUnit({
      equipmentId: 'poly-reactors',
      position: [-3.1, 0, 0.1],
      palette,
      bedColor: isLdpe ? STREAM_COLORS.steam : STREAM_COLORS.olefin,
      radius: 0.9,
      height: 2.3,
      mode: isLdpe ? 'tubular-ldpe' : 'agitated',
      jacketColor: isLdpe ? undefined : STREAM_COLORS.cooling,
      getHeatNorm: (live) => (Number(live.params.temperature ?? 120) - 60) / 220,
    }),
    cooler: createExchangerUnit({
      equipmentId: 'cooler',
      position: [-0.35, 0, -1.85],
      palette,
      tubeColor: STREAM_COLORS.cooling,
    }),
    'sep-unit': createColumnUnit({
      equipmentId: 'sep-unit',
      position: [-0.35, 0, 0.65],
      palette,
      trayColor: STREAM_COLORS.recycle,
      radius: 0.48,
      height: 2.25,
      trayCount: 4,
    }),
    pelletizer: createSkidUnit({
      equipmentId: 'pelletizer',
      position: [1.95, 0, 0.65],
      palette,
      accentColor: STREAM_COLORS.olefin,
      width: 1.35,
      height: 1.0,
    }),
    'chain-stage': createPolyolefinChainStage({
      position: [5.25, 0, 0],
      palette,
    }),
  };

  const pipes = [
    createFlowPipe({ points: [[-5.8, 0.95, -1.25], [-4.0, 1.05, 0.1]], stream: isPp ? 'aromatic' : 'olefin' }),
    createFlowPipe({ points: [[-5.8, 0.95, 1.45], [-4.0, 0.85, 0.1]], stream: 'steam' }),
    createFlowPipe({ points: [[-2.2, 1.15, 0.1], [-0.85, 1.1, 0.65]], stream: isLdpe ? 'steam' : 'olefin' }),
    createFlowPipe({ points: [[-2.6, 1.35, -0.75], [-1.05, 0.9, -1.85]], stream: 'cooling' }),
    createFlowPipe({ points: [[0.15, 1.1, 0.65], [1.25, 0.9, 0.65]], stream: 'olefin' }),
    createFlowPipe({
      points: [[-0.35, 2.85, 0.65], [-2.2, 3.3, 1.75], [-6.4, 3.3, 1.75], [-6.4, 1.95, -1.25]],
      stream: 'recycle',
      dashed: true,
      particleCount: 8,
    }),
  ];

  const getCallouts = (live: LiveSimState): CalloutDefinition[] => {
    const s = live.streams;
    return [
      { equipmentId: monomerId, label: isPp ? 'Propylene' : 'Ethylene', metric: `${live.params.monomerFeed} kg/h`, accentHex: isPp ? STREAM_HEX.aromatic : STREAM_HEX.olefin, worldPos: new THREE.Vector3(-6.4, 2.25, -1.25) },
      { equipmentId: 'cat-feed', label: isLdpe ? 'Peroxide Init.' : 'Ziegler/Metallocene', metric: 'Co-catalyst', accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(-6.4, 2.05, 1.45) },
      { equipmentId: 'poly-reactors', label: isLdpe ? 'HP Tubular Reactor' : `${polymerType} Coord. Reactor`, metric: `${(Number(live.params.pressure ?? 1500) * 0.1).toFixed(1)} MPa · Conv ${s.convPct}%`, accentHex: isLdpe ? STREAM_HEX.steam : STREAM_HEX.olefin, worldPos: new THREE.Vector3(-3.1, 3.3, 0.1) },
      { equipmentId: 'cooler', label: 'Flash Cooler', metric: 'Exotherm Removal', accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(-0.35, 1.7, -1.85) },
      { equipmentId: 'sep-unit', label: 'Flash Sep.', metric: `Rec ${s.recycleMonomer} kg/h`, accentHex: STREAM_HEX.recycle, worldPos: new THREE.Vector3(-0.35, 3.25, 0.65) },
      { equipmentId: 'pelletizer', label: `${polymerType} Pellets`, metric: `${s.polymerRate} kg/h`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(1.95, 1.85, 0.65) },
      { equipmentId: 'pelletizer', label: `${polymerType} Chains`, metric: `ρ=${s.density} | Cryst ${s.crystallinity}%`, accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(5.25, 2.95, 0) },
    ];
  };

  return composeScene(units, pipes, getCallouts, [0.1, 5.5, 12.0], [0.1, 1.35, 0]);
}

export function buildExp9Scene(palette: LabMaterialPalette): BuiltExperimentScene {
  const stage = createNylonInterfacialStage({ palette });

  const getCallouts = (live: LiveSimState): CalloutDefinition[] => {
    const s = live.streams;
    return [
      { equipmentId: 'aq-cont', label: 'Aqueous HMDA', metric: `${live.params.hmdaConc} mol/L`, accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(-5.2, 2.2, -1.2) },
      { equipmentId: 'org-cont', label: 'Organic Sebacoyl', metric: `${live.params.sebacoylConc} mol/L`, accentHex: STREAM_HEX.hydrocarbon, worldPos: new THREE.Vector3(-5.2, 2.2, 1.4) },
      { equipmentId: 'disp-sys', label: 'Layering Manifold', metric: 'Planar Interface', accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(-2.8, 1.65, 0) },
      { equipmentId: 'rxn-beaker', label: 'Interfacial Beaker', metric: `Area ${live.params.interfaceArea} cm²`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(0, 2.65, 0) },
      { equipmentId: 'pull-tool', label: 'Nylon 6,10 Film', metric: `Yield ${s.actualYieldG} g (${s.pctYield}%)`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(0, 1.55, 0.85) },
      { equipmentId: 'winder', label: 'Winding Spool', metric: `${s.fibreLengthM} m @ ${(Number(s.extractionSpeed ?? 4) / 100).toFixed(2)} m/s`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(3.4, 4.0, 0) },
      { equipmentId: 'timer', label: 'Digital Timer', metric: `Ø ≈ ${s.avgDiameterUm} µm`, accentHex: STREAM_HEX.hydrogen, worldPos: new THREE.Vector3(5.7, 1.95, 0) },
    ];
  };

  const update: UnitUpdater = (dt, elapsed, live) => {
    Object.entries(stage.units).forEach(([id, u]) => {
      u.selectionRing.visible = live.selectedEquipment === id;
    });
    stage.update(dt, elapsed, live);
  };

  return {
    root: stage.root,
    units: stage.units,
    update,
    getCallouts,
    defaultCameraPos: [0.2, 4.5, 9.8],
    defaultTarget: [0.2, 1.5, 0],
  };
}

export function buildExp10Scene(palette: LabMaterialPalette): BuiltExperimentScene {
  const stage = createViscometerStage({ palette });

  const getCallouts = (live: LiveSimState): CalloutDefinition[] => {
    const s = live.streams;
    return [
      { equipmentId: 'sample-cont', label: 'Lubricant Oil', metric: String(live.params.lubricantType).toUpperCase(), accentHex: STREAM_HEX.hydrocarbon, worldPos: new THREE.Vector3(-5.2, 2.35, 0) },
      { equipmentId: 'temp-bath', label: 'Thermal Bath', metric: `${live.params.temperature} °C (${(Number(live.params.temperature ?? 40) + 273.15).toFixed(1)} K)`, accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(-2.1, 3.25, 1.1) },
      { equipmentId: 'viscometer', label: 'Capillary U-Tube', metric: `ν = ${s.calcKinematic} mm²/s (${s.calcKinematic} cSt)`, accentHex: STREAM_HEX.hydrocarbon, worldPos: new THREE.Vector3(-0.5, 3.85, 0) },
      { equipmentId: 'thermometer', label: 'Thermometer', metric: `${(Number(live.params.temperature ?? 40) + 273.15).toFixed(1)} K`, accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(2.8, 1.8, -1.35) },
      { equipmentId: 'stopwatch', label: 'Efflux Stopwatch', metric: `${s.flowTime} s`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(2.8, 1.8, 1.35) },
      { equipmentId: 'density-unit', label: 'Density & Viscometry', metric: `ρ ${(Number(s.rhoT ?? 0.85) * 1000).toFixed(0)} kg/m³ · μ ${s.calcDynamic} mPa·s`, accentHex: STREAM_HEX.aromatic, worldPos: new THREE.Vector3(5.0, 1.7, -1.35) },
      { equipmentId: 'drain-vessel', label: 'Collection Tank', metric: 'Spent Oil Recovery', accentHex: STREAM_HEX.fuel, worldPos: new THREE.Vector3(5.0, 2.2, 1.35) },
    ];
  };

  const update: UnitUpdater = (dt, elapsed, live) => {
    Object.entries(stage.units).forEach(([id, u]) => {
      u.selectionRing.visible = live.selectedEquipment === id;
    });
    stage.update(dt, elapsed, live);
  };

  return {
    root: stage.root,
    units: stage.units,
    update,
    getCallouts,
    defaultCameraPos: [0, 4.5, 9.8],
    defaultTarget: [0, 1.45, 0],
  };
}
