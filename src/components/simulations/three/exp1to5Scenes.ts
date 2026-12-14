import * as THREE from 'three';
import {
  createColumnUnit,
  createExchangerUnit,
  createFlowPipe,
  createFurnaceUnit,
  createReactorUnit,
  createSeparatorUnit,
  createSkidUnit,
  createTankUnit,
  type CalloutDefinition,
  type LiveSimState,
  type SceneUnitHandle,
  type UnitUpdater,
} from './equipmentBuilders';
import { STREAM_COLORS, STREAM_HEX, type LabMaterialPalette } from './threeEngine';

export interface BuiltExperimentScene {
  root: THREE.Group;
  units: Record<string, SceneUnitHandle>;
  update: UnitUpdater;
  getCallouts: (live: LiveSimState) => CalloutDefinition[];
  defaultCameraPos: [number, number, number];
  defaultTarget: [number, number, number];
}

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

export function buildExp1Scene(palette: LabMaterialPalette): BuiltExperimentScene {
  const units: Record<string, SceneUnitHandle> = {
    'feed-tank': createTankUnit({
      equipmentId: 'feed-tank',
      position: [-6.6, 0, 0],
      palette,
      liquidColor: STREAM_COLORS.hydrocarbon,
      radius: 0.65,
      height: 1.55,
      getLevel: (live) => 0.35 + (Number(live.params.feedFlowRate ?? 200) / 500) * 0.55,
    }),
    cdu: createColumnUnit({
      equipmentId: 'cdu',
      position: [-4.1, 0, 0],
      palette,
      trayColor: STREAM_COLORS.hydrocarbon,
      radius: 0.58,
      height: 3.15,
      trayCount: 6,
    }),
    'naphtha-sep': createColumnUnit({
      equipmentId: 'naphtha-sep',
      position: [-1.7, 0, 0.25],
      palette,
      trayColor: STREAM_COLORS.olefin,
      radius: 0.44,
      height: 2.15,
      trayCount: 4,
    }),
    cracker: createFurnaceUnit({
      equipmentId: 'cracker',
      position: [1.1, 0, -1.65],
      palette,
      getTempNorm: () => 0.78,
    }),
    pretreat: createSkidUnit({
      equipmentId: 'pretreat',
      position: [-0.2, 0, 2.05],
      palette,
      accentColor: STREAM_COLORS.hydrogen,
      width: 1.05,
      height: 0.85,
    }),
    reformer: createReactorUnit({
      equipmentId: 'reformer',
      position: [1.85, 0, 2.05],
      palette,
      bedColor: STREAM_COLORS.aromatic,
      radius: 0.62,
      height: 1.85,
      getHeatNorm: () => 0.72,
    }),
    'prod-cols': createColumnUnit({
      equipmentId: 'prod-cols',
      position: [3.95, 0, -1.65],
      palette,
      trayColor: STREAM_COLORS.olefin,
      radius: 0.46,
      height: 2.65,
      trayCount: 5,
    }),
    'aromatics-rec': createColumnUnit({
      equipmentId: 'aromatics-rec',
      position: [4.2, 0, 2.05],
      palette,
      trayColor: STREAM_COLORS.aromatic,
      radius: 0.46,
      height: 2.35,
      trayCount: 5,
    }),
    'prod-tanks': createTankUnit({
      equipmentId: 'prod-tanks',
      position: [6.65, 0, 0],
      palette,
      liquidColor: STREAM_COLORS.olefin,
      radius: 0.68,
      height: 1.75,
      getLevel: (live) => 0.35 + (Number(live.streams.petrochemIntensity ?? 25) / 80) * 0.55,
    }),
  };

  const pipes = [
    createFlowPipe({ points: [[-5.9, 1.0, 0], [-4.7, 1.0, 0]], stream: 'hydrocarbon' }),
    createFlowPipe({ points: [[-4.1, 3.6, 0], [-2.5, 3.6, -1.65], [0.2, 1.8, -1.65]], stream: 'olefin', particleCount: 9 }),
    createFlowPipe({ points: [[-3.5, 2.2, 0], [-2.2, 1.7, 0.25]], stream: 'hydrocarbon' }),
    createFlowPipe({ points: [[-1.7, 2.6, 0.25], [-0.4, 1.6, -1.65], [0.2, 1.2, -1.65]], stream: 'olefin' }),
    createFlowPipe({ points: [[-1.7, 0.9, 0.25], [-0.8, 0.9, 2.05]], stream: 'hydrocarbon' }),
    createFlowPipe({ points: [[0.4, 0.85, 2.05], [1.2, 0.85, 2.05]], stream: 'hydrogen' }),
    createFlowPipe({ points: [[2.0, 1.2, -1.65], [3.45, 1.2, -1.65]], stream: 'olefin' }),
    createFlowPipe({ points: [[2.5, 1.2, 2.05], [3.7, 1.2, 2.05]], stream: 'aromatic' }),
    createFlowPipe({ points: [[4.45, 1.8, -1.65], [5.8, 1.4, -0.4], [6.0, 1.2, 0]], stream: 'olefin' }),
    createFlowPipe({ points: [[4.7, 1.6, 2.05], [5.8, 1.2, 0.4], [6.0, 1.0, 0]], stream: 'aromatic' }),
    createFlowPipe({ points: [[-3.5, 0.75, 0], [-2.2, 0.45, -3.1], [5.8, 0.45, -3.1], [6.65, 0.6, -0.7]], stream: 'fuel', dashed: true, particleCount: 8 }),
  ];

  const getCallouts = (live: LiveSimState): CalloutDefinition[] => {
    const s = live.streams;
    return [
      { equipmentId: 'feed-tank', label: 'Feed Tank', metric: `${live.params.feedFlowRate} t/h`, accentHex: STREAM_HEX.hydrocarbon, worldPos: new THREE.Vector3(-6.6, 2.45, 0) },
      { equipmentId: 'cdu', label: 'CDU Tower', metric: `Naphtha ${s.naphthaStream} t/h`, accentHex: STREAM_HEX.hydrocarbon, worldPos: new THREE.Vector3(-4.1, 4.15, 0) },
      { equipmentId: 'naphtha-sep', label: 'Naphtha Splitter', metric: `LPG ${s.lpgStream} t/h`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(-1.7, 3.1, 0.25) },
      { equipmentId: 'cracker', label: 'Steam Cracker', metric: `In ${s.crackerFeed} t/h`, accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(1.1, 3.55, -1.65) },
      { equipmentId: 'pretreat', label: 'HDS Pretreat', metric: 'S/N Removal', accentHex: STREAM_HEX.hydrogen, worldPos: new THREE.Vector3(-0.2, 1.65, 2.05) },
      { equipmentId: 'reformer', label: 'Cat. Reformer', metric: `In ${s.reformerFeed} t/h`, accentHex: STREAM_HEX.aromatic, worldPos: new THREE.Vector3(1.85, 2.9, 2.05) },
      { equipmentId: 'prod-cols', label: 'Olefin Columns', metric: `${s.olefinsProduct} t/h`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(3.95, 3.6, -1.65) },
      { equipmentId: 'aromatics-rec', label: 'BTX Recovery', metric: `${s.btxProduct} t/h`, accentHex: STREAM_HEX.aromatic, worldPos: new THREE.Vector3(4.2, 3.3, 2.05) },
      { equipmentId: 'prod-tanks', label: 'Product Storage', metric: `Yield ${s.petrochemIntensity}%`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(6.65, 2.65, 0) },
    ];
  };

  return composeScene(units, pipes, getCallouts, [0, 5.8, 12.6], [0, 1.45, 0]);
}

export function buildExp2Scene(palette: LabMaterialPalette): BuiltExperimentScene {
  const units: Record<string, SceneUnitHandle> = {
    'naphtha-tank': createTankUnit({
      equipmentId: 'naphtha-tank',
      position: [-6.4, 0, 0.3],
      palette,
      liquidColor: STREAM_COLORS.hydrocarbon,
      radius: 0.62,
      height: 1.5,
      getLevel: (live) => 0.35 + (Number(live.params.feedFlowRate ?? 120) / 300) * 0.55,
    }),
    'feed-heater': createFurnaceUnit({
      equipmentId: 'feed-heater',
      position: [-3.7, 0, 0.3],
      palette,
      getTempNorm: (live) => (Number(live.params.temperature ?? 505) - 460) / 80,
    }),
    'cat-reactor': createReactorUnit({
      equipmentId: 'cat-reactor',
      position: [-0.6, 0, 0.3],
      palette,
      bedColor: STREAM_COLORS.olefin,
      radius: 0.85,
      height: 2.35,
      getHeatNorm: (live) => (Number(live.params.temperature ?? 505) - 460) / 80,
      getActivity: (live) => Number(live.params.catalystActivity ?? 0.92),
    }),
    'catalyst-bed': createSkidUnit({
      equipmentId: 'catalyst-bed',
      position: [-0.6, 0, -2.15],
      palette,
      accentColor: STREAM_COLORS.aromatic,
      width: 1.3,
      height: 0.85,
    }),
    'heat-exchanger': createExchangerUnit({
      equipmentId: 'heat-exchanger',
      position: [2.15, 0, 0.3],
      palette,
      tubeColor: STREAM_COLORS.steam,
    }),
    separator: createSeparatorUnit({
      equipmentId: 'separator',
      position: [4.5, 0, 0.3],
      palette,
      bottomColor: STREAM_COLORS.olefin,
      topColor: STREAM_COLORS.hydrogen,
    }),
    'product-tank': createTankUnit({
      equipmentId: 'product-tank',
      position: [6.75, 0, 0.3],
      palette,
      liquidColor: STREAM_COLORS.aromatic,
      radius: 0.62,
      height: 1.55,
      getLevel: (live) => 0.35 + (Number(live.streams.aromaticYieldPct ?? 50) / 100) * 0.55,
    }),
  };

  const pipes = [
    createFlowPipe({ points: [[-5.75, 1.0, 0.3], [-4.6, 1.0, 0.3]], stream: 'hydrocarbon' }),
    createFlowPipe({ points: [[-2.8, 1.3, 0.3], [-1.45, 1.3, 0.3]], stream: 'steam' }),
    createFlowPipe({ points: [[-0.6, 0.8, -1.55], [-0.6, 0.8, -0.5]], stream: 'aromatic', particleCount: 4 }),
    createFlowPipe({ points: [[0.25, 1.3, 0.3], [1.45, 0.9, 0.3]], stream: 'olefin' }),
    createFlowPipe({ points: [[2.85, 0.9, 0.3], [3.95, 1.1, 0.3]], stream: 'olefin' }),
    createFlowPipe({ points: [[5.0, 1.0, 0.3], [6.1, 1.0, 0.3]], stream: 'aromatic' }),
    // H2 recycle loop over top
    createFlowPipe({
      points: [
        [4.5, 2.45, 0.3],
        [4.5, 3.45, -1.5],
        [-2.0, 3.45, -1.5],
        [-2.0, 1.45, 0.3],
      ],
      stream: 'hydrogen',
      dashed: true,
      particleCount: 9,
    }),
  ];

  const getCallouts = (live: LiveSimState): CalloutDefinition[] => {
    const s = live.streams;
    return [
      { equipmentId: 'naphtha-tank', label: 'Naphtha Tank', metric: `${live.params.feedFlowRate} kmol/h`, accentHex: STREAM_HEX.hydrocarbon, worldPos: new THREE.Vector3(-6.4, 2.4, 0.3) },
      { equipmentId: 'feed-heater', label: 'Fired Heater', metric: `${live.params.temperature} °C (${(Number(live.params.temperature ?? 505) + 273.15).toFixed(0)} K)`, accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(-3.7, 3.5, 0.3) },
      { equipmentId: 'cat-reactor', label: 'Reforming Reactor', metric: `Conv ${s.conversionPct}%`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(-0.6, 3.45, 0.3) },
      { equipmentId: 'catalyst-bed', label: 'Pt-Re/Al2O3 Bed', metric: `Act ${live.params.catalystActivity}`, accentHex: STREAM_HEX.aromatic, worldPos: new THREE.Vector3(-0.6, 1.65, -2.15) },
      { equipmentId: 'heat-exchanger', label: 'Heat Exchanger', metric: 'Effluent Cooling', accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(2.15, 1.75, 0.3) },
      { equipmentId: 'separator', label: 'H2 Separator', metric: `H2 ${s.h2NetMoles} kmol/h`, accentHex: STREAM_HEX.hydrogen, worldPos: new THREE.Vector3(4.5, 2.75, 0.3) },
      { equipmentId: 'product-tank', label: 'Reformate Tank', metric: `RON ≈ ${s.ronEstimate}`, accentHex: STREAM_HEX.aromatic, worldPos: new THREE.Vector3(6.75, 2.45, 0.3) },
    ];
  };

  return composeScene(units, pipes, getCallouts);
}

export function buildExp3Scene(palette: LabMaterialPalette): BuiltExperimentScene {
  const units: Record<string, SceneUnitHandle> = {
    'hc-feed': createTankUnit({
      equipmentId: 'hc-feed',
      position: [-6.6, 0, -1.25],
      palette,
      liquidColor: STREAM_COLORS.hydrocarbon,
      radius: 0.56,
      height: 1.35,
      getLevel: (live) => 0.3 + (Number(live.params.feedFlowRate ?? 5000) / 10000) * 0.6,
    }),
    'steam-sup': createTankUnit({
      equipmentId: 'steam-sup',
      position: [-6.6, 0, 1.45],
      palette,
      liquidColor: STREAM_COLORS.cooling,
      radius: 0.56,
      height: 1.35,
      getLevel: (live) => 0.4 + Number(live.params.steamRatio ?? 0.5) * 0.45,
    }),
    mixer: createSkidUnit({
      equipmentId: 'mixer',
      position: [-4.1, 0, 0.1],
      palette,
      accentColor: STREAM_COLORS.hydrocarbon,
      width: 1.2,
      height: 1.0,
    }),
    furnace: createFurnaceUnit({
      equipmentId: 'furnace',
      position: [-1.4, 0, 0.1],
      palette,
      getTempNorm: (live) => (Number(live.params.temperature ?? 830) - 760) / 120,
    }),
    quench: createExchangerUnit({
      equipmentId: 'quench',
      position: [1.45, 0, 0.1],
      palette,
      tubeColor: STREAM_COLORS.cooling,
    }),
    frac: createColumnUnit({
      equipmentId: 'frac',
      position: [3.9, 0, 0.1],
      palette,
      trayColor: STREAM_COLORS.aromatic,
      radius: 0.52,
      height: 2.6,
      trayCount: 5,
    }),
    'sep-cols': createColumnUnit({
      equipmentId: 'sep-cols',
      position: [6.4, 0, 0.1],
      palette,
      trayColor: STREAM_COLORS.olefin,
      radius: 0.58,
      height: 3.15,
      trayCount: 7,
    }),
  };

  const pipes = [
    createFlowPipe({ points: [[-6.0, 0.9, -1.25], [-4.7, 0.8, 0.1]], stream: 'hydrocarbon' }),
    createFlowPipe({ points: [[-6.0, 0.9, 1.45], [-4.7, 0.8, 0.1]], stream: 'cooling' }),
    createFlowPipe({ points: [[-3.45, 0.8, 0.1], [-2.25, 1.1, 0.1]], stream: 'hydrocarbon' }),
    createFlowPipe({ points: [[-0.5, 1.6, 0.1], [0.75, 0.9, 0.1]], stream: 'steam', speedMultiplier: 1.3 }),
    createFlowPipe({ points: [[2.15, 0.9, 0.1], [3.35, 1.2, 0.1]], stream: 'olefin' }),
    createFlowPipe({ points: [[4.4, 1.6, 0.1], [5.8, 1.6, 0.1]], stream: 'olefin' }),
  ];

  const getCallouts = (live: LiveSimState): CalloutDefinition[] => {
    const s = live.streams;
    return [
      { equipmentId: 'hc-feed', label: 'HC Feed', metric: `${live.params.feedFlowRate} kg/h`, accentHex: STREAM_HEX.hydrocarbon, worldPos: new THREE.Vector3(-6.6, 2.25, -1.25) },
      { equipmentId: 'steam-sup', label: 'Dilution Steam', metric: `${s.steamFlow} kg/h`, accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(-6.6, 2.25, 1.45) },
      { equipmentId: 'mixer', label: 'Convection Mixer', metric: 'Preheated Mix', accentHex: STREAM_HEX.hydrocarbon, worldPos: new THREE.Vector3(-4.1, 1.75, 0.1) },
      { equipmentId: 'furnace', label: 'Radiant Furnace', metric: `${live.params.temperature} °C (${(Number(live.params.temperature ?? 830) + 273.15).toFixed(0)} K) · ${s.convPct}%`, accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(-1.4, 3.55, 0.1) },
      { equipmentId: 'quench', label: 'Quench (TLE)', metric: '1113 → 623 K', accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(1.45, 1.75, 0.1) },
      { equipmentId: 'frac', label: 'Frac & Comp.', metric: '3.5 MPa (35 bar)', accentHex: STREAM_HEX.aromatic, worldPos: new THREE.Vector3(3.9, 3.5, 0.1) },
      { equipmentId: 'sep-cols', label: 'Cryo Splitters', metric: `C2H4 ${s.mC2H4} | C3H6 ${s.mC3H6}`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(6.4, 4.1, 0.1) },
    ];
  };

  return composeScene(units, pipes, getCallouts);
}

export function buildExp4Scene(palette: LabMaterialPalette): BuiltExperimentScene {
  const units: Record<string, SceneUnitHandle> = {
    'btx-feed': createTankUnit({
      equipmentId: 'btx-feed',
      position: [-6.5, 0, 0],
      palette,
      liquidColor: STREAM_COLORS.aromatic,
      radius: 0.6,
      height: 1.45,
      getLevel: (live) => 0.35 + (Number(live.params.feedFlowRate ?? 2000) / 5000) * 0.55,
    }),
    'ext-col': createColumnUnit({
      equipmentId: 'ext-col',
      position: [-3.8, 0, 0],
      palette,
      trayColor: STREAM_COLORS.aromatic,
      radius: 0.58,
      height: 3.1,
      trayCount: 6,
    }),
    'solv-sys': createSkidUnit({
      equipmentId: 'solv-sys',
      position: [-1.4, 0, 2.05],
      palette,
      accentColor: STREAM_COLORS.recycle,
      width: 1.4,
      height: 0.95,
    }),
    'dist-col': createColumnUnit({
      equipmentId: 'dist-col',
      position: [1.3, 0, 0],
      palette,
      trayColor: STREAM_COLORS.olefin,
      radius: 0.55,
      height: 3.0,
      trayCount: 6,
    }),
    condenser: createExchangerUnit({
      equipmentId: 'condenser',
      position: [1.3, 0, -2.25],
      palette,
      tubeColor: STREAM_COLORS.cooling,
    }),
    reboiler: createExchangerUnit({
      equipmentId: 'reboiler',
      position: [3.65, 0, 1.85],
      palette,
      tubeColor: STREAM_COLORS.steam,
    }),
    receivers: createTankUnit({
      equipmentId: 'receivers',
      position: [6.0, 0, 0],
      palette,
      liquidColor: STREAM_COLORS.olefin,
      radius: 0.65,
      height: 1.65,
      getLevel: (live) => 0.35 + (Number(live.streams.overallRecovery ?? 82) / 100) * 0.55,
    }),
  };

  const pipes = [
    createFlowPipe({ points: [[-5.9, 1.0, 0], [-4.4, 1.0, 0]], stream: 'aromatic' }),
    createFlowPipe({ points: [[-3.3, 0.9, 0.3], [-2.1, 0.85, 2.05]], stream: 'aromatic' }),
    // Sulfolane recycle loop
    createFlowPipe({
      points: [[-2.1, 0.55, 2.05], [-4.8, 0.55, 2.05], [-4.8, 2.5, 0], [-4.35, 2.5, 0]],
      stream: 'recycle',
      dashed: true,
      particleCount: 8,
    }),
    createFlowPipe({ points: [[-0.7, 0.9, 2.05], [0.7, 1.2, 0.2]], stream: 'aromatic' }),
    createFlowPipe({ points: [[1.3, 3.55, 0], [1.3, 1.4, -2.25]], stream: 'cooling' }),
    createFlowPipe({ points: [[1.85, 0.7, 0.3], [2.95, 0.8, 1.85]], stream: 'steam' }),
    createFlowPipe({ points: [[1.85, 2.1, 0], [5.35, 1.4, 0]], stream: 'olefin' }),
  ];

  const getCallouts = (live: LiveSimState): CalloutDefinition[] => {
    const s = live.streams;
    return [
      { equipmentId: 'btx-feed', label: 'BTX Feed', metric: `${live.params.feedFlowRate} kg/h`, accentHex: STREAM_HEX.aromatic, worldPos: new THREE.Vector3(-6.5, 2.35, 0) },
      { equipmentId: 'ext-col', label: 'L-L Extractor', metric: `S/F = ${live.params.solventToFeed}`, accentHex: STREAM_HEX.aromatic, worldPos: new THREE.Vector3(-3.8, 4.05, 0) },
      { equipmentId: 'solv-sys', label: 'Sulfolane Stripper', metric: `${s.solventFlow} kg/h`, accentHex: STREAM_HEX.recycle, worldPos: new THREE.Vector3(-1.4, 1.75, 2.05) },
      { equipmentId: 'dist-col', label: 'BTX Distillation', metric: `L/D = ${live.params.refluxRatio}`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(1.3, 3.95, 0) },
      { equipmentId: 'condenser', label: 'Overhead Cond.', metric: 'Benzene 353.3 K (80.1 °C)', accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(1.3, 1.75, -2.25) },
      { equipmentId: 'reboiler', label: 'Steam Reboiler', metric: 'Xylenes 411–417 K', accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(3.65, 1.75, 1.85) },
      { equipmentId: 'receivers', label: 'BTX Receivers', metric: `B: ${s.bPurity}% | Rec ${s.overallRecovery}%`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(6.0, 2.55, 0) },
    ];
  };

  return composeScene(units, pipes, getCallouts);
}

export function buildExp5Scene(palette: LabMaterialPalette): BuiltExperimentScene {
  const units: Record<string, SceneUnitHandle> = {
    'eb-tank': createTankUnit({
      equipmentId: 'eb-tank',
      position: [-6.6, 0, -1.25],
      palette,
      liquidColor: STREAM_COLORS.aromatic,
      radius: 0.56,
      height: 1.38,
      getLevel: (live) => 0.35 + (Number(live.params.feedFlowRate ?? 80) / 200) * 0.55,
    }),
    'steam-sup': createTankUnit({
      equipmentId: 'steam-sup',
      position: [-6.6, 0, 1.45],
      palette,
      liquidColor: STREAM_COLORS.steam,
      radius: 0.56,
      height: 1.38,
      getLevel: (live) => 0.35 + (Number(live.params.steamToEb ?? 9) / 14) * 0.55,
    }),
    'feed-heater': createFurnaceUnit({
      equipmentId: 'feed-heater',
      position: [-3.9, 0, -0.5],
      palette,
      getTempNorm: (live) => (Number(live.params.temperature ?? 610) - 560) / 90,
    }),
    'cat-reactor': createReactorUnit({
      equipmentId: 'cat-reactor',
      position: [-0.85, 0, 0.2],
      palette,
      bedColor: STREAM_COLORS.olefin,
      radius: 0.82,
      height: 2.3,
      getHeatNorm: (live) => (Number(live.params.temperature ?? 610) - 560) / 90,
      getActivity: (live) => Number(live.params.catalystSelectivity ?? 0.95),
    }),
    'heat-exch': createExchangerUnit({
      equipmentId: 'heat-exch',
      position: [1.8, 0, 0.2],
      palette,
      tubeColor: STREAM_COLORS.steam,
    }),
    condenser: createExchangerUnit({
      equipmentId: 'condenser',
      position: [1.8, 0, -2.0],
      palette,
      tubeColor: STREAM_COLORS.cooling,
    }),
    sep: createSeparatorUnit({
      equipmentId: 'sep',
      position: [4.2, 0, 0.2],
      palette,
      bottomColor: STREAM_COLORS.olefin,
      topColor: STREAM_COLORS.hydrogen,
    }),
    'rec-col': createColumnUnit({
      equipmentId: 'rec-col',
      position: [6.5, 0, 0.2],
      palette,
      trayColor: STREAM_COLORS.olefin,
      radius: 0.54,
      height: 2.9,
      trayCount: 6,
    }),
  };

  const pipes = [
    createFlowPipe({ points: [[-6.0, 0.95, -1.25], [-4.8, 0.95, -0.5]], stream: 'aromatic' }),
    createFlowPipe({ points: [[-3.0, 1.1, -0.5], [-1.7, 1.35, 0.2]], stream: 'aromatic' }),
    createFlowPipe({ points: [[-6.0, 1.05, 1.45], [-2.5, 1.15, 1.1], [-1.7, 1.15, 0.35]], stream: 'steam', speedMultiplier: 1.2 }),
    createFlowPipe({ points: [[0.0, 1.25, 0.2], [1.1, 0.85, 0.2]], stream: 'olefin' }),
    createFlowPipe({ points: [[1.8, 1.2, 0.2], [1.8, 1.1, -1.55]], stream: 'cooling' }),
    createFlowPipe({ points: [[2.5, 0.85, 0.2], [3.65, 1.1, 0.2]], stream: 'olefin' }),
    createFlowPipe({ points: [[4.75, 1.1, 0.2], [5.95, 1.3, 0.2]], stream: 'olefin' }),
  ];

  const getCallouts = (live: LiveSimState): CalloutDefinition[] => {
    const s = live.streams;
    return [
      { equipmentId: 'eb-tank', label: 'EB Feed', metric: `${live.params.feedFlowRate} kmol/h`, accentHex: STREAM_HEX.aromatic, worldPos: new THREE.Vector3(-6.6, 2.25, -1.25) },
      { equipmentId: 'steam-sup', label: 'Superheated Steam', metric: `${live.params.steamToEb}× mol`, accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(-6.6, 2.25, 1.45) },
      { equipmentId: 'feed-heater', label: 'EB Preheater', metric: `${live.params.temperature} °C (${(Number(live.params.temperature ?? 610) + 273.15).toFixed(0)} K)`, accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(-3.9, 3.4, -0.5) },
      { equipmentId: 'cat-reactor', label: 'Dehydrog. Reactor', metric: `Yield ${s.yieldPct}% · Sel ${s.selPct}%`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(-0.85, 3.4, 0.2) },
      { equipmentId: 'heat-exch', label: 'Effluent HX', metric: 'Heat Recovery', accentHex: STREAM_HEX.steam, worldPos: new THREE.Vector3(1.8, 1.7, 0.2) },
      { equipmentId: 'condenser', label: 'Condenser', metric: 'C8 Condensation', accentHex: STREAM_HEX.cooling, worldPos: new THREE.Vector3(1.8, 1.7, -2.0) },
      { equipmentId: 'sep', label: '3-Phase Sep.', metric: `H2 ${s.h2Moles} kmol/h`, accentHex: STREAM_HEX.hydrogen, worldPos: new THREE.Vector3(4.2, 2.6, 0.2) },
      { equipmentId: 'rec-col', label: 'Vacuum Styrene Tower', metric: `${s.styreneMoles} kmol/h`, accentHex: STREAM_HEX.olefin, worldPos: new THREE.Vector3(6.5, 3.85, 0.2) },
    ];
  };

  return composeScene(units, pipes, getCallouts);
}
