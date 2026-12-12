import type { ExperimentId, SimulationOutput, SimulationParams } from '../types/lab';

const clamp = (val: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, Number.isFinite(val) ? val : min));

const num = (params: SimulationParams, key: string, fallback: number): number => {
  const v = Number(params[key]);
  return Number.isFinite(v) ? v : fallback;
};

const str = (params: SimulationParams, key: string, fallback: string): string =>
  typeof params[key] === 'string' && params[key] !== '' ? String(params[key]) : fallback;

export function runExperimentSimulation(
  experimentId: ExperimentId,
  params: SimulationParams
): SimulationOutput {
  switch (experimentId) {
    case 1:
      return simulateExp1Refinery(params);
    case 2:
      return simulateExp2Reforming(params);
    case 3:
      return simulateExp3Cracking(params);
    case 4:
      return simulateExp4Btx(params);
    case 5:
      return simulateExp5Styrene(params);
    case 6:
      return simulateExp6Cumene(params);
    case 7:
      return simulateExp7Pvc(params);
    case 8:
      return simulateExp8Polyolefins(params);
    case 9:
      return simulateExp9Nylon(params);
    case 10:
      return simulateExp10Lubricant(params);
  }
}

/* ============================================================================
 * EXPERIMENT 1: Integrated Refinery–Petrochemical Complex
 * ============================================================================ */
function simulateExp1Refinery(params: SimulationParams): SimulationOutput {
  const feedstockType = str(params, 'feedstockType', 'light_crude');
  const feedFlowRate = clamp(num(params, 'feedFlowRate', 200), 50, 500);
  const paraffinicFrac = clamp(num(params, 'paraffinicFrac', 55), 30, 80);
  const crackerSplit = clamp(num(params, 'crackerSplit', 60), 20, 80);
  const operatingMode = str(params, 'operatingMode', 'integrated');

  const feedProfiles: Record<
    string,
    { label: string; lpgFrac: number; naphthaFrac: number; middleDistFrac: number; residueFrac: number }
  > = {
    light_crude: { label: 'Light Sweet Crude', lpgFrac: 0.06, naphthaFrac: 0.34, middleDistFrac: 0.38, residueFrac: 0.22 },
    heavy_crude: { label: 'Heavy Crude Oil', lpgFrac: 0.03, naphthaFrac: 0.2, middleDistFrac: 0.35, residueFrac: 0.42 },
    full_range_naphtha: { label: 'Full-Range Naphtha', lpgFrac: 0.04, naphthaFrac: 0.92, middleDistFrac: 0.04, residueFrac: 0.0 },
    lpg_ethane: { label: 'LPG / Ethane-Rich Gas', lpgFrac: 0.88, naphthaFrac: 0.12, middleDistFrac: 0.0, residueFrac: 0.0 },
  };

  const profile = feedProfiles[feedstockType] ?? feedProfiles.light_crude;

  const modeBoostOlefins = operatingMode === 'olefins_focus' ? 1.12 : operatingMode === 'aromatics_focus' ? 0.85 : 1.0;
  const modeBoostAromatics = operatingMode === 'aromatics_focus' ? 1.18 : operatingMode === 'olefins_focus' ? 0.85 : 1.0;

  const lpgStream = feedFlowRate * profile.lpgFrac;
  const naphthaStream = feedFlowRate * profile.naphthaFrac;
  const middleDistStream = feedFlowRate * profile.middleDistFrac;
  const residueStream = feedFlowRate * profile.residueFrac;

  const effectiveCrackerShare = clamp((crackerSplit / 100) * modeBoostOlefins, 0.15, 0.88);
  const crackerFeed = naphthaStream * effectiveCrackerShare + lpgStream * 0.78;
  const reformerFeed = naphthaStream * (1 - effectiveCrackerShare);

  const paraFactor = paraffinicFrac / 100;
  const olefinYieldFactor = clamp(0.44 + 0.24 * paraFactor, 0.38, 0.72);
  const aromaticYieldFactor = clamp((0.68 - 0.28 * paraFactor) * modeBoostAromatics, 0.35, 0.78);

  const olefinsProduct = crackerFeed * olefinYieldFactor;
  const crackerLightFuel = crackerFeed * (1 - olefinYieldFactor);

  const btxProduct = reformerFeed * aromaticYieldFactor;
  const reformerLightGas = reformerFeed * (1 - aromaticYieldFactor);

  const fuelAndDistillates = middleDistStream + residueStream + lpgStream * 0.22 + crackerLightFuel + reformerLightGas;
  const totalProduct = olefinsProduct + btxProduct + fuelAndDistillates;
  const balanceError = ((feedFlowRate - totalProduct) / feedFlowRate) * 100;

  const olefinYieldPct = (olefinsProduct / feedFlowRate) * 100;
  const btxYieldPct = (btxProduct / feedFlowRate) * 100;
  const petrochemIntensity = ((olefinsProduct + btxProduct) / feedFlowRate) * 100;

  const distributionComparison = Object.entries(feedProfiles).map(([key, p]) => {
    const lpg = feedFlowRate * p.lpgFrac;
    const nap = feedFlowRate * p.naphthaFrac;
    const cFeed = nap * effectiveCrackerShare + lpg * 0.78;
    const rFeed = nap * (1 - effectiveCrackerShare);
    const ole = cFeed * olefinYieldFactor;
    const aro = rFeed * aromaticYieldFactor;
    const fuels = feedFlowRate - ole - aro;
    return {
      feedstock: p.label.replace('Light Sweet Crude', 'Light Crude').replace('Full-Range Naphtha', 'Naphtha').replace('LPG / Ethane-Rich Gas', 'LPG/Ethane'),
      olefins: Number(ole.toFixed(2)),
      aromatics: Number(aro.toFixed(2)),
      fuels: Number(fuels.toFixed(2)),
    };
  });

  const yieldComparison = [
    { stream: 'Light Olefins (C2H4/C3H6)', flow: Number(olefinsProduct.toFixed(2)), yieldPct: Number(olefinYieldPct.toFixed(2)) },
    { stream: 'BTX Aromatics', flow: Number(btxProduct.toFixed(2)), yieldPct: Number(btxYieldPct.toFixed(2)) },
    { stream: 'Refinery Fuels & Byproducts', flow: Number(fuelAndDistillates.toFixed(2)), yieldPct: Number(((fuelAndDistillates / feedFlowRate) * 100).toFixed(2)) },
  ];

  const flowSweep = [50, 125, 200, 275, 350, 425, 500].map((rate) => ({
    feedRate: rate,
    olefins: Number(((olefinsProduct / feedFlowRate) * rate).toFixed(2)),
    aromatics: Number(((btxProduct / feedFlowRate) * rate).toFixed(2)),
    totalPetrochem: Number((((olefinsProduct + btxProduct) / feedFlowRate) * rate).toFixed(2)),
  }));

  return {
    measurements: [
      { key: 'feedFlowRate', label: 'Total Feed Flow Rate', value: feedFlowRate.toFixed(2), unit: 't/h', category: 'input' },
      { key: 'naphthaStream', label: 'Naphtha Intermediate', value: naphthaStream.toFixed(2), unit: 't/h', category: 'measured' },
      { key: 'crackerFeed', label: 'Steam Cracker Feed', value: crackerFeed.toFixed(2), unit: 't/h', category: 'measured' },
      { key: 'reformerFeed', label: 'Catalytic Reformer Feed', value: reformerFeed.toFixed(2), unit: 't/h', category: 'measured' },
      { key: 'olefinsProduct', label: 'Light Olefins Output', value: olefinsProduct.toFixed(2), unit: 't/h', category: 'calculated' },
      { key: 'btxProduct', label: 'BTX Aromatics Output', value: btxProduct.toFixed(2), unit: 't/h', category: 'calculated' },
      { key: 'fuelAndDistillates', label: 'Refinery Fuels & Off-Gas', value: fuelAndDistillates.toFixed(2), unit: 't/h', category: 'calculated' },
      { key: 'petrochemIntensity', label: 'Petrochemical Yield', value: petrochemIntensity.toFixed(2), unit: 'wt%', category: 'calculated' },
    ],
    calculations: [
      {
        title: 'Naphtha & LPG Routing',
        formula: 'F_cracker = (F_naphtha × Split_cracker) + (0.78 × F_LPG)',
        substitution: `(${naphthaStream.toFixed(2)} × ${effectiveCrackerShare.toFixed(2)}) + (0.78 × ${lpgStream.toFixed(2)})`,
        result: `${crackerFeed.toFixed(2)} t/h to Steam Cracker; ${reformerFeed.toFixed(2)} t/h to Catalytic Reformer`,
      },
      {
        title: 'Petrochemical Product Yield',
        formula: 'Yield_petrochem (%) = ((m_olefins + m_BTX) / m_feed) × 100',
        substitution: `((${olefinsProduct.toFixed(2)} + ${btxProduct.toFixed(2)}) / ${feedFlowRate.toFixed(2)}) × 100`,
        result: `${petrochemIntensity.toFixed(2)} wt%`,
      },
      {
        title: 'Overall Steady-State Mass Balance',
        formula: 'm_in = m_out (Accumulation = 0 at steady state); Error (%) = ((m_in − m_out) / m_in) × 100',
        substitution: `(${feedFlowRate.toFixed(2)} − ${totalProduct.toFixed(2)}) / ${feedFlowRate.toFixed(2)} × 100`,
        result: `${balanceError.toFixed(3)} % (Mass conserved)`,
      },
    ],
    assumptions: [
      'Steady-state continuous operation with zero mass accumulation inside process units.',
      'Fixed representative CDU boiling-cut fractions for each selected feedstock class.',
      'Paraffinic index linearly shifts cracker olefin selectivity versus reformer aromatic selectivity.',
      'Simplified lump streams represent industrial C2–C3 olefins and C6–C8 BTX cuts for educational mass balance.',
    ],
    massBalance: {
      totalIn: Number(feedFlowRate.toFixed(2)),
      totalOut: Number(totalProduct.toFixed(2)),
      errorPercent: Number(Math.abs(balanceError).toFixed(3)),
      unit: 't/h',
    },
    streams: {
      feedLabel: profile.label,
      lpgStream: Number(lpgStream.toFixed(2)),
      naphthaStream: Number(naphthaStream.toFixed(2)),
      middleDistStream: Number(middleDistStream.toFixed(2)),
      residueStream: Number(residueStream.toFixed(2)),
      crackerFeed: Number(crackerFeed.toFixed(2)),
      reformerFeed: Number(reformerFeed.toFixed(2)),
      olefinsProduct: Number(olefinsProduct.toFixed(2)),
      btxProduct: Number(btxProduct.toFixed(2)),
      fuelAndDistillates: Number(fuelAndDistillates.toFixed(2)),
      petrochemIntensity: Number(petrochemIntensity.toFixed(2)),
    },
    chartData: [
      {
        id: 'feedstock-dist',
        title: 'Feedstock vs. Product Distribution',
        subtitle: `Simulated stream comparison at ${feedFlowRate} t/h feed rate`,
        xLabel: 'Feedstock Type',
        yLabel: 'Flow Rate (t/h)',
        type: 'bar',
        series: [
          { key: 'olefins', name: 'Light Olefins (t/h)', color: '#0d9488' },
          { key: 'aromatics', name: 'BTX Aromatics (t/h)', color: '#0f2547' },
          { key: 'fuels', name: 'Fuels & Off-Gas (t/h)', color: '#64748b' },
        ],
        data: distributionComparison,
      },
      {
        id: 'yield-comp',
        title: 'Product Yield Comparison',
        subtitle: 'Simulated mass yield breakdown for current feed selection',
        xLabel: 'Product Stream',
        yLabel: 'Mass Yield (wt%)',
        type: 'bar',
        series: [{ key: 'yieldPct', name: 'Product Yield (wt%)', color: '#0d9488' }],
        data: yieldComparison,
      },
      {
        id: 'flow-scaling',
        title: 'Feed Flow Rate vs. Petrochemical Output',
        subtitle: 'Linear capacity scaling at fixed operating split',
        xLabel: 'Feed Flow Rate (t/h)',
        yLabel: 'Product Output (t/h)',
        type: 'line',
        series: [
          { key: 'olefins', name: 'Olefins Output (t/h)', color: '#0d9488' },
          { key: 'aromatics', name: 'BTX Output (t/h)', color: '#0f2547' },
          { key: 'totalPetrochem', name: 'Total Petrochemicals (t/h)', color: '#2563eb' },
        ],
        data: flowSweep,
      },
    ],
    summaryResult: `Processing ${feedFlowRate.toFixed(1)} t/h of ${profile.label} yields ${olefinsProduct.toFixed(2)} t/h light olefins and ${btxProduct.toFixed(2)} t/h BTX aromatics (${petrochemIntensity.toFixed(1)} wt% total petrochemical yield).`,
  };
}

/* ============================================================================
 * EXPERIMENT 2: Catalytic Reforming of Naphtha
 * ============================================================================ */
function simulateExp2Reforming(params: SimulationParams): SimulationOutput {
  const temperature = clamp(num(params, 'temperature', 505), 460, 540);
  const pressure = clamp(num(params, 'pressure', 14), 5, 30);
  const feedFlow = clamp(num(params, 'feedFlowRate', 120), 50, 300); // kmol/h
  const naphtheneMolPct = clamp(num(params, 'naphthenePercent', 42), 20, 65);
  const catalystActivity = clamp(num(params, 'catalystActivity', 0.92), 0.5, 1.0);
  const whsv = clamp(num(params, 'whsv', 2.0), 1.0, 4.0);

  const calcReformingPoint = (T: number, P: number, naphPct: number, act: number, sv: number) => {
    const tempFactor = 0.52 + ((T - 460) / 80) * 0.42;
    const spaceFactor = Math.pow(2.0 / sv, 0.22);
    const convFrac = clamp(tempFactor * act * spaceFactor * (0.85 + (naphPct / 100) * 0.25), 0.25, 0.96);

    // Lower pressure & higher naphthene content favor dehydrogenation to aromatics over hydrocracking
    const pressurePenalty = clamp(1 - (P - 5) * 0.012, 0.65, 1.0);
    const tempSelectivityBoost = clamp(0.88 + (T - 460) * 0.001, 0.88, 0.98);
    const aromaticSelectivity = clamp((0.55 + (naphPct / 100) * 0.35) * pressurePenalty * tempSelectivityBoost, 0.38, 0.92);

    const reactedMoles = feedFlow * convFrac;
    const aromaticsMoles = reactedMoles * aromaticSelectivity;
    const crackedMoles = reactedMoles * (1 - aromaticSelectivity);
    const unconvertedMoles = feedFlow - reactedMoles;

    // 1 mol naphthene/paraffin -> ~1 mol aromatic + ~3.2 mol H2 (weighted avg between 3 H2 for naphthenes and 4 H2 for paraffins)
    // Hydrocracking consumes ~1 mol H2 per mol cracked
    const h2PerAromatic = 3.0 + (1 - naphPct / 100) * 1.0;
    const h2NetMoles = Math.max(0, aromaticsMoles * h2PerAromatic - crackedMoles * 1.0);

    // Mass balance basis: Naphtha feed avg MW = 100 kg/kmol, Aromatic avg MW = 92 kg/kmol, H2 = 2 kg/kmol
    // Light cracked gases + reformate residual mass closes exact feed mass:
    const feedMass = feedFlow * 100;
    const aromaticsMass = aromaticsMoles * 92;
    const h2Mass = h2NetMoles * 2.016;
    const unconvertedMass = unconvertedMoles * 100;
    const lightGasMass = Math.max(0, feedMass - aromaticsMass - h2Mass - unconvertedMass);

    const aromaticYieldMolPct = (aromaticsMoles / feedFlow) * 100;
    const ronEstimate = clamp(82 + aromaticYieldMolPct * 0.28 + (T - 460) * 0.05, 84, 103);

    return {
      conversionPct: convFrac * 100,
      aromaticSelectivityPct: aromaticSelectivity * 100,
      aromaticYieldPct: aromaticYieldMolPct,
      reactedMoles,
      aromaticsMoles,
      h2NetMoles,
      feedMass,
      aromaticsMass,
      h2Mass,
      unconvertedMass,
      lightGasMass,
      ronEstimate,
    };
  };

  const res = calcReformingPoint(temperature, pressure, naphtheneMolPct, catalystActivity, whsv);
  const totalOutMass = res.aromaticsMass + res.h2Mass + res.unconvertedMass + res.lightGasMass;
  const errPct = ((res.feedMass - totalOutMass) / res.feedMass) * 100;

  const tempSweep = [460, 475, 490, 505, 520, 535, 540].map((t) => {
    const p = calcReformingPoint(t, pressure, naphtheneMolPct, catalystActivity, whsv);
    return {
      temperature: t,
      conversion: Number(p.conversionPct.toFixed(2)),
      aromaticYield: Number(p.aromaticYieldPct.toFixed(2)),
    };
  });

  const activitySweep = [0.5, 0.6, 0.7, 0.8, 0.9, 1.0].map((a) => {
    const p = calcReformingPoint(temperature, pressure, naphtheneMolPct, a, whsv);
    return {
      activity: Number(a.toFixed(2)),
      conversion: Number(p.conversionPct.toFixed(2)),
      aromaticYield: Number(p.aromaticYieldPct.toFixed(2)),
    };
  });

  const compSweep = [20, 30, 40, 50, 60, 65].map((n) => {
    const p = calcReformingPoint(temperature, pressure, n, catalystActivity, whsv);
    return {
      naphthenes: n,
      aromaticYield: Number(p.aromaticYieldPct.toFixed(2)),
      selectivity: Number(p.aromaticSelectivityPct.toFixed(2)),
    };
  });

  return {
    measurements: [
      { key: 'feedMass', label: 'Naphtha Mass Feed Rate', value: res.feedMass.toFixed(1), unit: 'kg/h', category: 'input' },
      { key: 'conversionPct', label: 'Naphtha Conversion', value: res.conversionPct.toFixed(2), unit: '%', category: 'calculated' },
      { key: 'aromaticYieldPct', label: 'Aromatic Molar Yield', value: res.aromaticYieldPct.toFixed(2), unit: '%', category: 'calculated' },
      { key: 'aromaticSelectivityPct', label: 'Aromatic Selectivity', value: res.aromaticSelectivityPct.toFixed(2), unit: '%', category: 'calculated' },
      { key: 'h2NetMoles', label: 'Net Hydrogen Production', value: res.h2NetMoles.toFixed(2), unit: 'kmol/h', category: 'measured' },
      { key: 'aromaticsMass', label: 'Aromatic Product Rate', value: res.aromaticsMass.toFixed(1), unit: 'kg/h', category: 'calculated' },
      { key: 'ronEstimate', label: 'Estimated Reformate RON', value: res.ronEstimate.toFixed(1), unit: 'RON', category: 'measured' },
    ],
    calculations: [
      {
        title: 'Reactant Conversion',
        formula: 'Conversion (%) = (Moles of naphtha consumed / Moles fed) × 100',
        substitution: `(${res.reactedMoles.toFixed(2)} / ${feedFlow.toFixed(2)}) × 100`,
        result: `${res.conversionPct.toFixed(2)} %`,
      },
      {
        title: 'Aromatic Yield (1:1 Molar Basis)',
        formula: 'Yield (%) = (Moles of aromatics formed / Moles of feed) × 100',
        substitution: `(${res.aromaticsMoles.toFixed(2)} / ${feedFlow.toFixed(2)}) × 100`,
        result: `${res.aromaticYieldPct.toFixed(2)} %`,
      },
      {
        title: 'Mass Balance Closure',
        formula: 'm_feed = m_aromatics + m_H2 + m_unconverted + m_lightGas',
        substitution: `${res.feedMass.toFixed(1)} = ${res.aromaticsMass.toFixed(1)} + ${res.h2Mass.toFixed(1)} + ${res.unconvertedMass.toFixed(1)} + ${res.lightGasMass.toFixed(1)} kg/h`,
        result: `Error = ${errPct.toFixed(3)} %`,
      },
    ],
    assumptions: [
      'Transparent simplified conversion–selectivity model; not a rigorous heterogeneous catalyst kinetic reactor model.',
      'Representative C7 naphtha pseudo-component basis (average MW = 100 kg/kmol; reformate aromatics avg MW = 92 kg/kmol).',
      'Endothermic dehydrogenation is thermodynamically favored by higher temperature and lower hydrogen partial pressure.',
      'Hydrocracking side-reactions increase at elevated pressure and consume 1 mol H2 per mol of hydrocarbon cracked.',
    ],
    massBalance: {
      totalIn: Number(res.feedMass.toFixed(1)),
      totalOut: Number(totalOutMass.toFixed(1)),
      errorPercent: Number(Math.abs(errPct).toFixed(3)),
      unit: 'kg/h',
    },
    streams: {
      temperature,
      pressure,
      conversionPct: Number(res.conversionPct.toFixed(1)),
      aromaticYieldPct: Number(res.aromaticYieldPct.toFixed(1)),
      h2NetMoles: Number(res.h2NetMoles.toFixed(1)),
      aromaticsMass: Number(res.aromaticsMass.toFixed(1)),
      lightGasMass: Number(res.lightGasMass.toFixed(1)),
      ronEstimate: Number(res.ronEstimate.toFixed(1)),
    },
    chartData: [
      {
        id: 'temp-conv',
        title: 'Reactor Temperature vs. Conversion & Yield',
        subtitle: `Simulated curve at ${pressure} bar, WHSV ${whsv} h⁻¹`,
        xLabel: 'Reactor Temperature (°C)',
        yLabel: 'Percentage (%)',
        type: 'line',
        series: [
          { key: 'conversion', name: 'Conversion (%)', color: '#0f2547' },
          { key: 'aromaticYield', name: 'Aromatic Yield (%)', color: '#0d9488' },
        ],
        data: tempSweep,
      },
      {
        id: 'activity-conv',
        title: 'Catalyst Activity vs. Conversion',
        subtitle: `Impact of Pt-Re/Al2O3 deactivation at ${temperature} °C`,
        xLabel: 'Catalyst Activity Factor',
        yLabel: 'Percentage (%)',
        type: 'line',
        series: [
          { key: 'conversion', name: 'Conversion (%)', color: '#0f2547' },
          { key: 'aromaticYield', name: 'Aromatic Yield (%)', color: '#0d9488' },
        ],
        data: activitySweep,
      },
      {
        id: 'comp-yield',
        title: 'Feed Naphthene Content vs. Aromatic Yield',
        subtitle: 'Effect of feedstock ring content on selectivity & yield',
        xLabel: 'Feed Naphthenes (mol%)',
        yLabel: 'Percentage (%)',
        type: 'line',
        series: [
          { key: 'aromaticYield', name: 'Aromatic Yield (%)', color: '#0d9488' },
          { key: 'selectivity', name: 'Aromatic Selectivity (%)', color: '#2563eb' },
        ],
        data: compSweep,
      },
    ],
    summaryResult: `At ${temperature} °C and ${pressure} bar, naphtha conversion reaches ${res.conversionPct.toFixed(1)}% with ${res.aromaticYieldPct.toFixed(1)}% aromatic yield and ${res.h2NetMoles.toFixed(1)} kmol/h net H2 generation.`,
  };
}

/* ============================================================================
 * EXPERIMENT 3: Steam Cracking of Hydrocarbons
 * ============================================================================ */
function simulateExp3Cracking(params: SimulationParams): SimulationOutput {
  const feedstock = str(params, 'feedstock', 'ethane');
  const temperature = clamp(num(params, 'temperature', 830), 760, 880);
  const residenceTime = clamp(num(params, 'residenceTime', 0.35), 0.1, 0.8);
  const steamRatio = clamp(num(params, 'steamRatio', 0.5), 0.3, 1.0);
  const feedFlow = clamp(num(params, 'feedFlowRate', 5000), 1000, 10000); // kg/h
  const severity = clamp(num(params, 'severity', 0.75), 0.4, 1.0);

  const mwMap: Record<string, { label: string; mw: number }> = {
    ethane: { label: 'Ethane (C2H6)', mw: 30.07 },
    propane: { label: 'Propane (C3H8)', mw: 44.1 },
    naphtha: { label: 'Light Naphtha (avg C6H14)', mw: 86.18 },
  };
  const feedInfo = mwMap[feedstock] ?? mwMap.ethane;

  const evalCracking = (fs: string, T: number, tau: number, sRatio: number, sev: number) => {
    const tempNorm = (T - 760) / 120; // 0..1
    const tauNorm = clamp(tau / 0.5, 0.3, 1.4);
    const steamDilutionBoost = clamp(0.95 + (sRatio - 0.3) * 0.12, 0.94, 1.05);

    const baseMaxConv = fs === 'ethane' ? 0.72 : fs === 'propane' ? 0.92 : 0.96;
    const convFrac = clamp(baseMaxConv * (0.45 + 0.35 * tempNorm + 0.2 * sev) * Math.pow(tauNorm, 0.18) * steamDilutionBoost, 0.25, 0.97);

    // Normalized mass distribution of CONVERTED hydrocarbon so converted mass closes 100%
    let wH2 = 0, wCH4 = 0, wC2H4 = 0, wC3H6 = 0, wC4 = 0;
    if (fs === 'ethane') {
      // C2H6 -> C2H4 + H2 (~93.3 wt% C2H4, ~6.7 wt% H2 ideally), plus secondary CH4/C3/C4 at high severity
      const secCrack = clamp((sev - 0.5) * 0.14 + tempNorm * 0.08, 0.02, 0.18);
      wC2H4 = 0.84 - secCrack * 0.6;
      wH2 = 0.062 + secCrack * 0.08;
      wCH4 = 0.055 + secCrack * 0.45;
      wC3H6 = 0.023;
      wC4 = 1 - (wC2H4 + wH2 + wCH4 + wC3H6);
    } else if (fs === 'propane') {
      // C3H8 -> C3H6 + H2 or C2H4 + CH4; higher T shifts from propylene to ethylene
      const shiftEthylene = clamp(0.35 + tempNorm * 0.2 + (sev - 0.5) * 0.15, 0.25, 0.6);
      wC2H4 = 0.3 + shiftEthylene * 0.35;
      wC3H6 = 0.36 - shiftEthylene * 0.28;
      wCH4 = 0.22 + shiftEthylene * 0.06;
      wH2 = 0.028;
      wC4 = Math.max(0.02, 1 - (wC2H4 + wC3H6 + wCH4 + wH2));
    } else {
      // Naphtha
      const shiftEthylene = clamp(tempNorm * 0.1 + (sev - 0.5) * 0.08, 0, 0.15);
      wC2H4 = 0.28 + shiftEthylene;
      wC3H6 = 0.17 - shiftEthylene * 0.3;
      wCH4 = 0.15 + shiftEthylene * 0.3;
      wH2 = 0.014;
      wC4 = Math.max(0.1, 1 - (wC2H4 + wC3H6 + wCH4 + wH2));
    }

    const reactedMass = feedFlow * convFrac;
    const unconvertedMass = feedFlow - reactedMass;

    const mH2 = reactedMass * wH2;
    const mCH4 = reactedMass * wCH4;
    const mC2H4 = reactedMass * wC2H4;
    const mC3H6 = reactedMass * wC3H6;
    const mC4 = reactedMass * wC4;

    const feedMoles = feedFlow / feedInfo.mw;
    const c2h4Moles = mC2H4 / 28.05;
    const c3h6Moles = mC3H6 / 42.08;

    const massYieldC2H4 = (mC2H4 / feedFlow) * 100;
    const massYieldC3H6 = (mC3H6 / feedFlow) * 100;
    const molarYieldC2H4 = (c2h4Moles / feedMoles) * 100;
    const molarYieldC3H6 = (c3h6Moles / feedMoles) * 100;
    const ethyleneSelectivity = (mC2H4 / reactedMass) * 100;

    return {
      convPct: convFrac * 100,
      reactedMass,
      unconvertedMass,
      mH2,
      mCH4,
      mC2H4,
      mC3H6,
      mC4,
      massYieldC2H4,
      massYieldC3H6,
      molarYieldC2H4,
      molarYieldC3H6,
      ethyleneSelectivity,
      steamFlow: feedFlow * sRatio,
    };
  };

  const r = evalCracking(feedstock, temperature, residenceTime, steamRatio, severity);
  const totalHcOut = r.mH2 + r.mCH4 + r.mC2H4 + r.mC3H6 + r.mC4 + r.unconvertedMass;
  const errPct = ((feedFlow - totalHcOut) / feedFlow) * 100;

  const severitySweep = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0].map((s) => {
    const p = evalCracking(feedstock, temperature, residenceTime, steamRatio, s);
    return {
      severity: s,
      ethyleneYield: Number(p.massYieldC2H4.toFixed(2)),
      propyleneYield: Number(p.massYieldC3H6.toFixed(2)),
    };
  });

  const feedstockComparison = (['ethane', 'propane', 'naphtha'] as const).map((fs) => {
    const p = evalCracking(fs, temperature, residenceTime, steamRatio, severity);
    return {
      feedstock: fs.charAt(0).toUpperCase() + fs.slice(1),
      ethylene: Number(p.massYieldC2H4.toFixed(2)),
      propylene: Number(p.massYieldC3H6.toFixed(2)),
      methane: Number(((p.mCH4 / feedFlow) * 100).toFixed(2)),
      c4Plus: Number(((p.mC4 / feedFlow) * 100).toFixed(2)),
    };
  });

  const tauSweep = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8].map((t) => {
    const p = evalCracking(feedstock, temperature, t, steamRatio, severity);
    return {
      residenceTime: t,
      conversion: Number(p.convPct.toFixed(2)),
      ethyleneYield: Number(p.massYieldC2H4.toFixed(2)),
    };
  });

  const tempSweep = [760, 780, 800, 820, 840, 860, 880].map((T) => {
    const p = evalCracking(feedstock, T, residenceTime, steamRatio, severity);
    return {
      temperature: T,
      ethyleneYield: Number(p.massYieldC2H4.toFixed(2)),
      propyleneYield: Number(p.massYieldC3H6.toFixed(2)),
    };
  });

  return {
    measurements: [
      { key: 'steamFlow', label: 'Dilution Steam Flow', value: r.steamFlow.toFixed(1), unit: 'kg/h', category: 'calculated' },
      { key: 'convPct', label: 'Hydrocarbon Conversion', value: r.convPct.toFixed(2), unit: '%', category: 'calculated' },
      { key: 'mC2H4', label: 'Ethylene (C2H4) Rate', value: r.mC2H4.toFixed(1), unit: 'kg/h', category: 'measured' },
      { key: 'mC3H6', label: 'Propylene (C3H6) Rate', value: r.mC3H6.toFixed(1), unit: 'kg/h', category: 'measured' },
      { key: 'massYieldC2H4', label: 'Ethylene Mass Yield', value: r.massYieldC2H4.toFixed(2), unit: 'wt%', category: 'calculated' },
      { key: 'molarYieldC2H4', label: 'Ethylene Molar Yield', value: r.molarYieldC2H4.toFixed(2), unit: 'mol%', category: 'calculated' },
      { key: 'massYieldC3H6', label: 'Propylene Mass Yield', value: r.massYieldC3H6.toFixed(2), unit: 'wt%', category: 'calculated' },
      { key: 'mH2', label: 'Hydrogen (H2) Stream', value: r.mH2.toFixed(1), unit: 'kg/h', category: 'measured' },
    ],
    calculations: [
      {
        title: 'Hydrocarbon Conversion',
        formula: 'Conversion (%) = (m_reacted / m_feed) × 100',
        substitution: `(${r.reactedMass.toFixed(1)} / ${feedFlow.toFixed(1)}) × 100`,
        result: `${r.convPct.toFixed(2)} %`,
      },
      {
        title: 'Ethylene Mass Yield vs. Molar Yield',
        formula: 'Mass Yield = (m_C2H4 / m_feed) × 100; Molar Yield = (n_C2H4 / n_feed) × 100',
        substitution: `Mass: (${r.mC2H4.toFixed(1)}/${feedFlow.toFixed(1)})×100; Molar: (${(r.mC2H4 / 28.05).toFixed(2)}/${(feedFlow / feedInfo.mw).toFixed(2)})×100`,
        result: `${r.massYieldC2H4.toFixed(2)} wt% | ${r.molarYieldC2H4.toFixed(2)} mol%`,
      },
      {
        title: 'Hydrocarbon Mass Balance Closure',
        formula: 'm_feed = m_H2 + m_CH4 + m_C2H4 + m_C3H6 + m_C4+ + m_unconverted',
        substitution: `${feedFlow.toFixed(1)} = ${r.mH2.toFixed(1)} + ${r.mCH4.toFixed(1)} + ${r.mC2H4.toFixed(1)} + ${r.mC3H6.toFixed(1)} + ${r.mC4.toFixed(1)} + ${r.unconvertedMass.toFixed(1)}`,
        result: `Error = ${errPct.toFixed(3)} %`,
      },
    ],
    assumptions: [
      'Educational lumped cracking dataset representing typical industrial steam-cracker yield trends.',
      'Steam is assumed inert for hydrocarbon mass balance closure and acts to lower hydrocarbon partial pressure and suppress coking.',
      'Mass yield (kg product / kg feed) is explicitly separated from molar yield (kmol product / kmol feed).',
    ],
    massBalance: {
      totalIn: Number(feedFlow.toFixed(1)),
      totalOut: Number(totalHcOut.toFixed(1)),
      errorPercent: Number(Math.abs(errPct).toFixed(3)),
      unit: 'kg/h',
    },
    streams: {
      feedstock,
      temperature,
      steamFlow: Number(r.steamFlow.toFixed(1)),
      convPct: Number(r.convPct.toFixed(1)),
      mH2: Number(r.mH2.toFixed(1)),
      mCH4: Number(r.mCH4.toFixed(1)),
      mC2H4: Number(r.mC2H4.toFixed(1)),
      mC3H6: Number(r.mC3H6.toFixed(1)),
      mC4: Number(r.mC4.toFixed(1)),
      unconvertedMass: Number(r.unconvertedMass.toFixed(1)),
    },
    chartData: [
      {
        id: 'severity-yield',
        title: 'Cracking Severity vs. Olefin Yield',
        subtitle: `Simulated mass yield for ${feedInfo.label} at ${temperature} °C`,
        xLabel: 'Cracking Severity Index',
        yLabel: 'Mass Yield (wt%)',
        type: 'line',
        series: [
          { key: 'ethyleneYield', name: 'Ethylene Yield (wt%)', color: '#0d9488' },
          { key: 'propyleneYield', name: 'Propylene Yield (wt%)', color: '#0f2547' },
        ],
        data: severitySweep,
      },
      {
        id: 'feed-dist',
        title: 'Feedstock Type vs. Product Distribution',
        subtitle: `Comparison at ${temperature} °C and severity ${severity}`,
        xLabel: 'Feedstock',
        yLabel: 'Mass Yield (wt%)',
        type: 'bar',
        series: [
          { key: 'ethylene', name: 'Ethylene (wt%)', color: '#0d9488' },
          { key: 'propylene', name: 'Propylene (wt%)', color: '#0f2547' },
          { key: 'methane', name: 'Methane (wt%)', color: '#64748b' },
          { key: 'c4Plus', name: 'C4+ Hydrocarbons (wt%)', color: '#0284c7' },
        ],
        data: feedstockComparison,
      },
      {
        id: 'tau-conv',
        title: 'Residence Time vs. Conversion',
        subtitle: 'Radiant coil residence time effect on hydrocarbon conversion',
        xLabel: 'Residence Time (s)',
        yLabel: 'Percentage (%)',
        type: 'line',
        series: [
          { key: 'conversion', name: 'Conversion (%)', color: '#0f2547' },
          { key: 'ethyleneYield', name: 'Ethylene Mass Yield (wt%)', color: '#0d9488' },
        ],
        data: tauSweep,
      },
      {
        id: 'temp-yield',
        title: 'Cracking Temperature vs. Product Yield',
        subtitle: 'Thermal cracking selectivity shift with coil outlet temperature',
        xLabel: 'Cracking Temperature (°C)',
        yLabel: 'Mass Yield (wt%)',
        type: 'line',
        series: [
          { key: 'ethyleneYield', name: 'Ethylene Yield (wt%)', color: '#0d9488' },
          { key: 'propyleneYield', name: 'Propylene Yield (wt%)', color: '#d97706' },
        ],
        data: tempSweep,
      },
    ],
    summaryResult: `Cracking ${feedFlow.toFixed(0)} kg/h of ${feedInfo.label} at ${temperature} °C achieves ${r.convPct.toFixed(1)}% conversion, producing ${r.mC2H4.toFixed(1)} kg/h ethylene (${r.massYieldC2H4.toFixed(1)} wt% / ${r.molarYieldC2H4.toFixed(1)} mol%) and ${r.mC3H6.toFixed(1)} kg/h propylene.`,
  };
}

/* ============================================================================
 * EXPERIMENT 4: Separation and Recovery of BTX
 * ============================================================================ */
function simulateExp4Btx(params: SimulationParams): SimulationOutput {
  const feedFlow = clamp(num(params, 'feedFlowRate', 2000), 500, 5000); // kg/h
  const benzeneFrac = clamp(num(params, 'benzeneFrac', 35), 15, 55);
  const tolueneFrac = clamp(num(params, 'tolueneFrac', 35), 20, 50);
  const xyleneFrac = clamp(100 - benzeneFrac - tolueneFrac, 5, 65);
  const normTotal = benzeneFrac + tolueneFrac + xyleneFrac;
  const bPct = (benzeneFrac / normTotal) * 100;
  const tPct = (tolueneFrac / normTotal) * 100;
  const xPct = (xyleneFrac / normTotal) * 100;

  const temperature = clamp(num(params, 'temperature', 95), 70, 130);
  const pressure = clamp(num(params, 'pressure', 1.5), 1.0, 3.5);
  const refluxRatio = clamp(num(params, 'refluxRatio', 3.2), 1.0, 6.0);
  const solventToFeed = clamp(num(params, 'solventToFeed', 3.0), 1.5, 5.0);

  const evalBtx = (rr: number, sf: number, temp: number, bP: number, tP: number, xP: number) => {
    const tempOptFactor = 1 - Math.abs(temp - 95) * 0.0025;
    const extractionPerf = clamp((0.76 + (sf - 1.5) * 0.062) * tempOptFactor, 0.72, 0.992);

    const bRec = clamp(extractionPerf * (0.985 + (rr - 1) * 0.0025), 0.7, 0.995);
    const tRec = clamp(extractionPerf * (0.972 + (rr - 1) * 0.003), 0.68, 0.992);
    const xRec = clamp(extractionPerf * (0.955 + (rr - 1) * 0.003), 0.65, 0.988);

    const mB_in = (feedFlow * bP) / 100;
    const mT_in = (feedFlow * tP) / 100;
    const mX_in = (feedFlow * xP) / 100;

    const mB_rec = mB_in * bRec;
    const mT_rec = mT_in * tRec;
    const mX_rec = mX_in * xRec;
    const raffinateLoss = feedFlow - (mB_rec + mT_rec + mX_rec);

    // Purity increases asymptotically with reflux ratio
    const pFactor = 1 - Math.exp(-0.85 * rr);
    const bPurity = clamp(91.5 + 8.3 * pFactor - (pressure - 1.0) * 0.4, 90, 99.8);
    const tPurity = clamp(90.0 + 9.4 * pFactor - (pressure - 1.0) * 0.4, 88, 99.5);
    const xPurity = clamp(88.5 + 9.8 * pFactor - (pressure - 1.0) * 0.5, 86, 98.8);

    // Product stream flow = recovered desired component / (purity / 100)
    // Wait: for exact feed component mass closure in the simplified model, report pure recovered B/T/X and overall separation efficiency:
    const overallRecovery = ((mB_rec + mT_rec + mX_rec) / feedFlow) * 100;

    return {
      extractionPerfPct: extractionPerf * 100,
      bRecPct: bRec * 100,
      tRecPct: tRec * 100,
      xRecPct: xRec * 100,
      mB_in,
      mT_in,
      mX_in,
      mB_rec,
      mT_rec,
      mX_rec,
      raffinateLoss,
      bPurity,
      tPurity,
      xPurity,
      overallRecovery,
      solventFlow: feedFlow * sf,
    };
  };

  const r = evalBtx(refluxRatio, solventToFeed, temperature, bPct, tPct, xPct);
  const totalOut = r.mB_rec + r.mT_rec + r.mX_rec + r.raffinateLoss;
  const errPct = ((feedFlow - totalOut) / feedFlow) * 100;

  const refluxSweep = [1.0, 1.8, 2.6, 3.4, 4.2, 5.0, 6.0].map((rr) => {
    const p = evalBtx(rr, solventToFeed, temperature, bPct, tPct, xPct);
    return {
      refluxRatio: rr,
      benzenePurity: Number(p.bPurity.toFixed(2)),
      toluenePurity: Number(p.tPurity.toFixed(2)),
      xylenePurity: Number(p.xPurity.toFixed(2)),
    };
  });

  const compSweep = [15, 25, 35, 45, 55].map((b) => {
    const rem = 100 - b;
    const t = rem * 0.52;
    const x = rem * 0.48;
    const p = evalBtx(refluxRatio, solventToFeed, temperature, b, t, x);
    return {
      benzeneFeedPct: b,
      benzeneRecovery: Number(p.bRecPct.toFixed(2)),
      overallRecovery: Number(p.overallRecovery.toFixed(2)),
    };
  });

  const solventSweep = [1.5, 2.0, 2.5, 3.0, 3.5, 4.0, 4.5, 5.0].map((sf) => {
    const p = evalBtx(refluxRatio, sf, temperature, bPct, tPct, xPct);
    return {
      solventRatio: sf,
      extractionPerformance: Number(p.extractionPerfPct.toFixed(2)),
      overallRecovery: Number(p.overallRecovery.toFixed(2)),
    };
  });

  return {
    measurements: [
      { key: 'solventFlow', label: 'Sulfolane Solvent Flow', value: r.solventFlow.toFixed(1), unit: 'kg/h', category: 'calculated' },
      { key: 'mB_rec', label: 'Recovered Benzene', value: r.mB_rec.toFixed(1), unit: 'kg/h', category: 'measured' },
      { key: 'mT_rec', label: 'Recovered Toluene', value: r.mT_rec.toFixed(1), unit: 'kg/h', category: 'measured' },
      { key: 'mX_rec', label: 'Recovered Mixed Xylenes', value: r.mX_rec.toFixed(1), unit: 'kg/h', category: 'measured' },
      { key: 'bPurity', label: 'Benzene Product Purity', value: r.bPurity.toFixed(2), unit: 'wt%', category: 'calculated' },
      { key: 'tPurity', label: 'Toluene Product Purity', value: r.tPurity.toFixed(2), unit: 'wt%', category: 'calculated' },
      { key: 'xPurity', label: 'Xylene Product Purity', value: r.xPurity.toFixed(2), unit: 'wt%', category: 'calculated' },
      { key: 'overallRecovery', label: 'Overall BTX Recovery', value: r.overallRecovery.toFixed(2), unit: '%', category: 'calculated' },
    ],
    calculations: [
      {
        title: 'Component Recovery (Benzene)',
        formula: 'Recovery (%) = (m_B,recovered / m_B,feed) × 100',
        substitution: `(${r.mB_rec.toFixed(1)} / ${r.mB_in.toFixed(1)}) × 100`,
        result: `${r.bRecPct.toFixed(2)} %`,
      },
      {
        title: 'Product Purity Definition',
        formula: 'Purity (%) = (m_desired_in_product / m_total_product_stream) × 100',
        substitution: `Benzene: ${r.bPurity.toFixed(2)}%, Toluene: ${r.tPurity.toFixed(2)}%, Xylenes: ${r.xPurity.toFixed(2)}%`,
        result: `Separation Efficiency = ${r.overallRecovery.toFixed(2)} %`,
      },
      {
        title: 'Component Mass Balance',
        formula: 'm_feed = m_B,rec + m_T,rec + m_X,rec + m_raffinate_loss',
        substitution: `${feedFlow.toFixed(1)} = ${r.mB_rec.toFixed(1)} + ${r.mT_rec.toFixed(1)} + ${r.mX_rec.toFixed(1)} + ${r.raffinateLoss.toFixed(1)}`,
        result: `Error = ${errPct.toFixed(3)} %`,
      },
    ],
    assumptions: [
      'Aromatic feed normalized to B + T + X = 100 wt% after extraction of non-aromatic raffinate.',
      'Solvent (sulfolane) is regenerated in a closed loop with negligible solvent makeup loss in mass balance.',
      'Distillation purity follows a simplified stage-efficiency correlation with reflux ratio.',
    ],
    massBalance: {
      totalIn: Number(feedFlow.toFixed(1)),
      totalOut: Number(totalOut.toFixed(1)),
      errorPercent: Number(Math.abs(errPct).toFixed(3)),
      unit: 'kg/h',
    },
    streams: {
      bPct: Number(bPct.toFixed(1)),
      tPct: Number(tPct.toFixed(1)),
      xPct: Number(xPct.toFixed(1)),
      mB_rec: Number(r.mB_rec.toFixed(1)),
      mT_rec: Number(r.mT_rec.toFixed(1)),
      mX_rec: Number(r.mX_rec.toFixed(1)),
      bPurity: Number(r.bPurity.toFixed(2)),
      tPurity: Number(r.tPurity.toFixed(2)),
      xPurity: Number(r.xPurity.toFixed(2)),
      raffinateLoss: Number(r.raffinateLoss.toFixed(1)),
      solventFlow: Number(r.solventFlow.toFixed(1)),
    },
    chartData: [
      {
        id: 'reflux-purity',
        title: 'Reflux Ratio vs. Product Purity',
        subtitle: `Distillation column purity response at ${pressure} bar`,
        xLabel: 'Reflux Ratio (L/D)',
        yLabel: 'Product Purity (wt%)',
        type: 'line',
        series: [
          { key: 'benzenePurity', name: 'Benzene Purity (%)', color: '#0d9488' },
          { key: 'toluenePurity', name: 'Toluene Purity (%)', color: '#0f2547' },
          { key: 'xylenePurity', name: 'Xylene Purity (%)', color: '#2563eb' },
        ],
        data: refluxSweep,
      },
      {
        id: 'comp-recovery',
        title: 'Feed Composition vs. Component Recovery',
        subtitle: 'Sensitivity of recovery to Benzene feed fraction',
        xLabel: 'Feed Benzene Fraction (wt%)',
        yLabel: 'Recovery (%)',
        type: 'line',
        series: [
          { key: 'benzeneRecovery', name: 'Benzene Recovery (%)', color: '#0d9488' },
          { key: 'overallRecovery', name: 'Overall BTX Recovery (%)', color: '#0f2547' },
        ],
        data: compSweep,
      },
      {
        id: 'solvent-perf',
        title: 'Solvent-to-Feed Ratio vs. Extraction Performance',
        subtitle: `Liquid–liquid extraction stage efficiency at ${temperature} °C`,
        xLabel: 'Solvent-to-Feed Mass Ratio',
        yLabel: 'Efficiency / Recovery (%)',
        type: 'line',
        series: [
          { key: 'extractionPerformance', name: 'Extraction Efficiency (%)', color: '#0d9488' },
          { key: 'overallRecovery', name: 'Overall Recovery (%)', color: '#0f2547' },
        ],
        data: solventSweep,
      },
    ],
    summaryResult: `Separated ${feedFlow.toFixed(0)} kg/h BTX mixture (${bPct.toFixed(0)}/${tPct.toFixed(0)}/${xPct.toFixed(0)} wt%) with ${r.overallRecovery.toFixed(1)}% overall recovery and ${r.bPurity.toFixed(2)}% benzene purity.`,
  };
}

/* ============================================================================
 * EXPERIMENT 5: Styrene from Ethylbenzene by Catalytic Dehydrogenation
 * ============================================================================ */
function simulateExp5Styrene(params: SimulationParams): SimulationOutput {
  const temperature = clamp(num(params, 'temperature', 610), 560, 650);
  const pressure = clamp(num(params, 'pressure', 0.8), 0.4, 2.0);
  const steamRatio = clamp(num(params, 'steamToEb', 9.0), 5.0, 14.0);
  const ebFeed = clamp(num(params, 'feedFlowRate', 80), 20, 200); // kmol/h
  const catFactor = clamp(num(params, 'catalystSelectivity', 0.95), 0.8, 1.0);

  const MW_EB = 106.17;
  const MW_STY = 104.15;
  const MW_H2 = 2.016;

  const evalStyrene = (T: number, P: number, sRatio: number, cFac: number) => {
    // Endothermic reaction: favored by high T, low P, and high steam dilution (lowers partial pressure)
    const tempDrive = (T - 560) / 90; // 0..1
    const pressBenefit = clamp(1.08 - P * 0.16, 0.72, 1.04);
    const steamBenefit = clamp(0.86 + (sRatio - 5) * 0.018, 0.86, 1.03);

    const convFrac = clamp((0.36 + 0.44 * tempDrive) * pressBenefit * steamBenefit, 0.22, 0.86);
    // Thermal cracking side-reactions reduce selectivity at very high T and high conversion
    const sideReactionPenalty = Math.max(0, (T - 595) * 0.0014) + Math.max(0, (convFrac - 0.55) * 0.14);
    const selFrac = clamp((0.975 - sideReactionPenalty) * cFac, 0.74, 0.985);

    const ebConsumed = ebFeed * convFrac;
    const styreneMoles = ebConsumed * selFrac;
    const byproductMoles = ebConsumed - styreneMoles;
    const h2Moles = styreneMoles; // 1 mol H2 per mol Styrene formed
    const unreactedEbMoles = ebFeed - ebConsumed;

    const ebMassIn = ebFeed * MW_EB;
    const styMassOut = styreneMoles * MW_STY;
    const h2MassOut = h2Moles * MW_H2;
    const unreactedMassOut = unreactedEbMoles * MW_EB;
    const byproductMassOut = Math.max(0, ebMassIn - styMassOut - h2MassOut - unreactedMassOut);

    const convPct = convFrac * 100;
    const selPct = selFrac * 100;
    const yieldPct = (convPct * selPct) / 100;

    return {
      convPct,
      selPct,
      yieldPct,
      ebConsumed,
      styreneMoles,
      byproductMoles,
      h2Moles,
      unreactedEbMoles,
      ebMassIn,
      styMassOut,
      h2MassOut,
      unreactedMassOut,
      byproductMassOut,
      steamMoles: ebFeed * sRatio,
    };
  };

  const r = evalStyrene(temperature, pressure, steamRatio, catFactor);
  const totalMassOut = r.styMassOut + r.h2MassOut + r.unreactedMassOut + r.byproductMassOut;
  const errPct = ((r.ebMassIn - totalMassOut) / r.ebMassIn) * 100;

  const tempSweep = [560, 575, 590, 605, 620, 635, 650].map((T) => {
    const p = evalStyrene(T, pressure, steamRatio, catFactor);
    return {
      temperature: T,
      conversion: Number(p.convPct.toFixed(2)),
      yield: Number(p.yieldPct.toFixed(2)),
      selectivity: Number(p.selPct.toFixed(2)),
    };
  });

  const steamSweep = [5, 7, 9, 11, 13, 14].map((sr) => {
    const p = evalStyrene(temperature, pressure, sr, catFactor);
    return {
      steamRatio: sr,
      styreneYield: Number(p.yieldPct.toFixed(2)),
      conversion: Number(p.convPct.toFixed(2)),
    };
  });

  const convSelSweep = [560, 580, 600, 620, 640, 650].map((T) => {
    const p = evalStyrene(T, pressure, steamRatio, catFactor);
    return {
      conversion: Number(p.convPct.toFixed(1)),
      selectivity: Number(p.selPct.toFixed(2)),
      yield: Number(p.yieldPct.toFixed(2)),
    };
  });

  return {
    measurements: [
      { key: 'steamMoles', label: 'Superheated Steam Feed', value: r.steamMoles.toFixed(1), unit: 'kmol/h', category: 'calculated' },
      { key: 'convPct', label: 'Ethylbenzene Conversion', value: r.convPct.toFixed(2), unit: '%', category: 'calculated' },
      { key: 'selPct', label: 'Styrene Selectivity', value: r.selPct.toFixed(2), unit: '%', category: 'calculated' },
      { key: 'yieldPct', label: 'Styrene Molar Yield', value: r.yieldPct.toFixed(2), unit: '%', category: 'calculated' },
      { key: 'styreneMoles', label: 'Styrene Molar Flow', value: r.styreneMoles.toFixed(2), unit: 'kmol/h', category: 'measured' },
      { key: 'styMassOut', label: 'Styrene Mass Flow', value: r.styMassOut.toFixed(1), unit: 'kg/h', category: 'calculated' },
      { key: 'h2Moles', label: 'Hydrogen Coproduct', value: r.h2Moles.toFixed(2), unit: 'kmol/h', category: 'measured' },
    ],
    calculations: [
      {
        title: 'Ethylbenzene Conversion',
        formula: 'Conversion (%) = (EB_consumed / EB_fed) × 100',
        substitution: `(${r.ebConsumed.toFixed(2)} / ${ebFeed.toFixed(2)}) × 100`,
        result: `${r.convPct.toFixed(2)} %`,
      },
      {
        title: 'Styrene Selectivity & Yield',
        formula: 'Selectivity = (Styrene_formed / EB_consumed) × 100; Yield = (Conversion × Selectivity) / 100',
        substitution: `Sel = (${r.styreneMoles.toFixed(2)}/${r.ebConsumed.toFixed(2)})×100; Yield = (${r.convPct.toFixed(2)}×${r.selPct.toFixed(2)})/100`,
        result: `Sel = ${r.selPct.toFixed(2)} % | Yield = ${r.yieldPct.toFixed(2)} %`,
      },
      {
        title: 'Hydrocarbon Mass Balance',
        formula: 'm_EB,in = m_Styrene + m_H2 + m_EB,unreacted + m_byproducts',
        substitution: `${r.ebMassIn.toFixed(1)} = ${r.styMassOut.toFixed(1)} + ${r.h2MassOut.toFixed(1)} + ${r.unreactedMassOut.toFixed(1)} + ${r.byproductMassOut.toFixed(1)}`,
        result: `Error = ${errPct.toFixed(3)} %`,
      },
    ],
    assumptions: [
      'Educational equilibrium-informed conversion/selectivity model over iron oxide (Fe2O3-K2O) catalyst.',
      'Steam supplies heat of endothermic reaction, lowers ethylbenzene partial pressure, and suppresses coke deposition.',
      'Selectivity loss represents thermal cracking to benzene/ethylene and toluene/methane.',
    ],
    massBalance: {
      totalIn: Number(r.ebMassIn.toFixed(1)),
      totalOut: Number(totalMassOut.toFixed(1)),
      errorPercent: Number(Math.abs(errPct).toFixed(3)),
      unit: 'kg/h',
    },
    streams: {
      temperature,
      pressure,
      convPct: Number(r.convPct.toFixed(1)),
      selPct: Number(r.selPct.toFixed(1)),
      yieldPct: Number(r.yieldPct.toFixed(1)),
      styreneMoles: Number(r.styreneMoles.toFixed(1)),
      h2Moles: Number(r.h2Moles.toFixed(1)),
      unreactedEbMoles: Number(r.unreactedEbMoles.toFixed(1)),
      byproductMoles: Number(r.byproductMoles.toFixed(1)),
    },
    chartData: [
      {
        id: 'temp-conv-sty',
        title: 'Temperature vs. Conversion & Yield',
        subtitle: `Simulated curve at ${pressure} bar, steam/EB = ${steamRatio}`,
        xLabel: 'Reaction Temperature (°C)',
        yLabel: 'Percentage (%)',
        type: 'line',
        series: [
          { key: 'conversion', name: 'EB Conversion (%)', color: '#0f2547' },
          { key: 'yield', name: 'Styrene Yield (%)', color: '#0d9488' },
        ],
        data: tempSweep,
      },
      {
        id: 'steam-yield',
        title: 'Steam-to-EB Ratio vs. Styrene Yield',
        subtitle: 'Partial pressure dilution effect on equilibrium shift',
        xLabel: 'Steam / Ethylbenzene (mol/mol)',
        yLabel: 'Percentage (%)',
        type: 'line',
        series: [
          { key: 'styreneYield', name: 'Styrene Yield (%)', color: '#0d9488' },
          { key: 'conversion', name: 'EB Conversion (%)', color: '#0f2547' },
        ],
        data: steamSweep,
      },
      {
        id: 'conv-sel',
        title: 'Conversion vs. Product Selectivity',
        subtitle: 'Trade-off between higher conversion and side-reaction cracking',
        xLabel: 'Ethylbenzene Conversion (%)',
        yLabel: 'Percentage (%)',
        type: 'line',
        series: [
          { key: 'selectivity', name: 'Styrene Selectivity (%)', color: '#2563eb' },
          { key: 'yield', name: 'Styrene Yield (%)', color: '#0d9488' },
        ],
        data: convSelSweep,
      },
    ],
    summaryResult: `Dehydrogenation of ${ebFeed} kmol/h ethylbenzene at ${temperature} °C and ${pressure} bar gives ${r.convPct.toFixed(1)}% conversion, ${r.selPct.toFixed(1)}% selectivity, and ${r.styMassOut.toFixed(1)} kg/h styrene.`,
  };
}

/* ============================================================================
 * EXPERIMENT 6: Phenol and Acetone through the Cumene Process
 * ============================================================================ */
function simulateExp6Cumene(params: SimulationParams): SimulationOutput {
  const benzToProp = clamp(num(params, 'benzeneToPropylene', 2.2), 1.0, 4.0);
  const propFeed = clamp(num(params, 'propyleneFlow', 100), 50, 250); // kmol/h
  const alkConv = clamp(num(params, 'alkylationConv', 94), 75, 99);
  const oxConv = clamp(num(params, 'oxidationConv', 85), 60, 96); // effective with recycle
  const cleavConv = clamp(num(params, 'cleavageConv', 97), 85, 99.5);
  const recovery = clamp(num(params, 'productRecovery', 96), 90, 99.5);

  const MW_BENZ = 78.11;
  const MW_PROP = 42.08;
  const MW_CUM = 120.19;
  const MW_O2 = 32.0;
  const MW_CHP = 152.19;
  const MW_PHENOL = 94.11;
  const MW_ACETONE = 58.08;

  const evalCumene = (ratio: number, aC: number, oC: number, cC: number, rec: number) => {
    const benzFeed = propFeed * ratio; // excess benzene recycled
    const limitingReactant = Math.min(propFeed, benzFeed);
    const cumeneFormed = limitingReactant * (aC / 100) * 0.96; // 96% alkylation selectivity
    const chpFormed = cumeneFormed * (oC / 100) * 0.95; // 95% oxidation selectivity
    const phenolCrude = chpFormed * (cC / 100) * 0.985;
    const acetoneCrude = chpFormed * (cC / 100) * 0.985;

    const phenolRecovered = phenolCrude * (rec / 100);
    const acetoneRecovered = acetoneCrude * (rec / 100);

    const phenolMass = phenolRecovered * MW_PHENOL;
    const acetoneMass = acetoneRecovered * MW_ACETONE;
    const cumeneMass = cumeneFormed * MW_CUM;
    const chpMass = chpFormed * MW_CHP;

    const o2Consumed = cumeneFormed * (oC / 100) * MW_O2;
    const benzConsumed = cumeneFormed * MW_BENZ;
    const propConsumed = cumeneFormed * MW_PROP;
    const totalReactantsConsumedMass = benzConsumed + propConsumed + o2Consumed;
    const totalByproductAndLossMass = Math.max(0, totalReactantsConsumedMass - phenolMass - acetoneMass);

    const cumeneYieldPct = (cumeneFormed / limitingReactant) * 100;
    const overallPhenolYieldPct = (phenolRecovered / limitingReactant) * 100;
    const overallAcetoneYieldPct = (acetoneRecovered / limitingReactant) * 100;

    return {
      benzFeed,
      cumeneFormed,
      chpFormed,
      phenolRecovered,
      acetoneRecovered,
      cumeneMass,
      chpMass,
      phenolMass,
      acetoneMass,
      totalReactantsConsumedMass,
      totalByproductAndLossMass,
      cumeneYieldPct,
      overallPhenolYieldPct,
      overallAcetoneYieldPct,
      unreactedBenzRecycle: Math.max(0, benzFeed - cumeneFormed),
      unreactedCumeneRecycle: Math.max(0, cumeneFormed * (1 - oC / 100)),
    };
  };

  const r = evalCumene(benzToProp, alkConv, oxConv, cleavConv, recovery);
  const totalOut = r.phenolMass + r.acetoneMass + r.totalByproductAndLossMass;
  const errPct = ((r.totalReactantsConsumedMass - totalOut) / r.totalReactantsConsumedMass) * 100;

  const ratioSweep = [1.0, 1.5, 2.0, 2.5, 3.0, 3.5, 4.0].map((rt) => {
    const adjAlk = clamp(alkConv - Math.max(0, (1.5 - rt) * 8), 70, 99);
    const p = evalCumene(rt, adjAlk, oxConv, cleavConv, recovery);
    return {
      ratio: rt,
      cumeneYield: Number(p.cumeneYieldPct.toFixed(2)),
      phenolMass: Number(p.phenolMass.toFixed(1)),
    };
  });

  const oxSweep = [60, 68, 76, 84, 90, 96].map((oc) => {
    const p = evalCumene(benzToProp, alkConv, oc, cleavConv, recovery);
    return {
      oxidationConv: oc,
      phenolProduction: Number(p.phenolMass.toFixed(1)),
      phenolYield: Number(p.overallPhenolYieldPct.toFixed(2)),
    };
  });

  const cleavSweep = [85, 88, 91, 94, 97, 99.5].map((cc) => {
    const p = evalCumene(benzToProp, alkConv, oxConv, cc, recovery);
    return {
      cleavageConv: cc,
      acetoneProduction: Number(p.acetoneMass.toFixed(1)),
      acetoneYield: Number(p.overallAcetoneYieldPct.toFixed(2)),
    };
  });

  return {
    measurements: [
      { key: 'benzFeed', label: 'Fresh + Recycle Benzene', value: r.benzFeed.toFixed(1), unit: 'kmol/h', category: 'input' },
      { key: 'cumeneFormed', label: 'Cumene Intermediate', value: r.cumeneFormed.toFixed(2), unit: 'kmol/h', category: 'measured' },
      { key: 'chpFormed', label: 'Cumene Hydroperoxide', value: r.chpFormed.toFixed(2), unit: 'kmol/h', category: 'measured' },
      { key: 'phenolMass', label: 'Phenol Product Rate', value: r.phenolMass.toFixed(1), unit: 'kg/h', category: 'calculated' },
      { key: 'acetoneMass', label: 'Acetone Co-Product Rate', value: r.acetoneMass.toFixed(1), unit: 'kg/h', category: 'calculated' },
      { key: 'overallPhenolYieldPct', label: 'Overall Phenol Yield', value: r.overallPhenolYieldPct.toFixed(2), unit: 'mol%', category: 'calculated' },
      { key: 'overallAcetoneYieldPct', label: 'Overall Acetone Yield', value: r.overallAcetoneYieldPct.toFixed(2), unit: 'mol%', category: 'calculated' },
    ],
    calculations: [
      {
        title: 'Stage 1: Cumene Production (Propylene Limiting)',
        formula: 'n_cumene = n_propylene × (Alkylation Conv / 100) × 0.96 selectivity',
        substitution: `${propFeed.toFixed(1)} × ${(alkConv / 100).toFixed(2)} × 0.96`,
        result: `${r.cumeneFormed.toFixed(2)} kmol/h (${r.cumeneMass.toFixed(1)} kg/h)`,
      },
      {
        title: 'Stage 2 & 3: Phenol & Acetone Stoichiometry',
        formula: '1 mol Cumene → 1 mol CHP → 1 mol Phenol + 1 mol Acetone',
        substitution: `Phenol: ${r.phenolRecovered.toFixed(2)} kmol/h × ${MW_PHENOL}; Acetone: ${r.acetoneRecovered.toFixed(2)} kmol/h × ${MW_ACETONE}`,
        result: `${r.phenolMass.toFixed(1)} kg/h Phenol | ${r.acetoneMass.toFixed(1)} kg/h Acetone`,
      },
      {
        title: 'Net Consumed Reactant Mass Balance',
        formula: 'm_Benz,cons + m_Prop,cons + m_O2,cons = m_Phenol + m_Acetone + m_losses/byproducts',
        substitution: `${r.totalReactantsConsumedMass.toFixed(1)} = ${r.phenolMass.toFixed(1)} + ${r.acetoneMass.toFixed(1)} + ${r.totalByproductAndLossMass.toFixed(1)}`,
        result: `Error = ${errPct.toFixed(3)} %`,
      },
    ],
    assumptions: [
      'Excess benzene (above 1:1) suppresses polyalkylation and is recovered and recycled to the alkylation reactor.',
      'Industrial cumene oxidation operates at low per-pass conversion (~25–30%) for safety; the slider represents effective overall conversion with cumene recycle.',
      'Selectivity factors (96% alkylation, 95% oxidation, 98.5% cleavage) account for minor heavy ends, acetophenone, and alpha-methylstyrene.',
    ],
    massBalance: {
      totalIn: Number(r.totalReactantsConsumedMass.toFixed(1)),
      totalOut: Number(totalOut.toFixed(1)),
      errorPercent: Number(Math.abs(errPct).toFixed(3)),
      unit: 'kg/h',
    },
    streams: {
      benzFeed: Number(r.benzFeed.toFixed(1)),
      propFeed,
      cumeneFormed: Number(r.cumeneFormed.toFixed(1)),
      chpFormed: Number(r.chpFormed.toFixed(1)),
      phenolMass: Number(r.phenolMass.toFixed(1)),
      acetoneMass: Number(r.acetoneMass.toFixed(1)),
      unreactedBenzRecycle: Number(r.unreactedBenzRecycle.toFixed(1)),
      unreactedCumeneRecycle: Number(r.unreactedCumeneRecycle.toFixed(1)),
    },
    chartData: [
      {
        id: 'ratio-cumene',
        title: 'Benzene-to-Propylene Ratio vs. Cumene Yield',
        subtitle: 'Excess benzene improves selectivity and suppresses diisopropylbenzene',
        xLabel: 'Benzene / Propylene Molar Ratio',
        yLabel: 'Cumene Yield (mol%)',
        type: 'line',
        series: [{ key: 'cumeneYield', name: 'Cumene Yield (mol%)', color: '#0f2547' }],
        data: ratioSweep,
      },
      {
        id: 'ox-phenol',
        title: 'Oxidation Conversion vs. Phenol Production',
        subtitle: `Simulated phenol rate at ${propFeed} kmol/h propylene feed`,
        xLabel: 'Effective Oxidation Conversion (%)',
        yLabel: 'Phenol Production (kg/h)',
        type: 'line',
        series: [{ key: 'phenolProduction', name: 'Phenol Production (kg/h)', color: '#0d9488' }],
        data: oxSweep,
      },
      {
        id: 'cleav-acetone',
        title: 'Cleavage Conversion vs. Acetone Production',
        subtitle: 'Acid-catalyzed CHP cleavage conversion impact on acetone output',
        xLabel: 'Cleavage Conversion (%)',
        yLabel: 'Acetone Production (kg/h)',
        type: 'line',
        series: [{ key: 'acetoneProduction', name: 'Acetone Production (kg/h)', color: '#2563eb' }],
        data: cleavSweep,
      },
    ],
    summaryResult: `Three-stage cumene processing of ${propFeed} kmol/h propylene produces ${r.phenolMass.toFixed(1)} kg/h phenol and ${r.acetoneMass.toFixed(1)} kg/h acetone (${r.overallPhenolYieldPct.toFixed(1)}% overall molar yield).`,
  };
}

/* ============================================================================
 * EXPERIMENT 7: Production of PVC from Vinyl Chloride Monomer
 * ============================================================================ */
function simulateExp7Pvc(params: SimulationParams): SimulationOutput {
  const temperature = clamp(num(params, 'temperature', 56), 45, 70);
  const reactionTime = clamp(num(params, 'reactionTime', 5.0), 1.0, 8.0); // h
  const initiatorConc = clamp(num(params, 'initiatorConc', 0.08), 0.02, 0.2); // wt%
  const initialVcm = clamp(num(params, 'initialVcm', 2000), 500, 5000); // kg
  const coolingPerf = clamp(num(params, 'coolingPerf', 90), 60, 100); // %

  const evalPvc = (T: number, time: number, init: number, cooling: number) => {
    // Simplified free-radical Arrhenius rate: k ~ exp(-E/RT) * sqrt([I])
    const arrhenius = Math.exp(0.055 * (T - 55));
    const initFactor = Math.sqrt(init / 0.08);
    const kEff = 0.34 * arrhenius * initFactor;
    // Gel effect accelerates conversion above ~20%, capped at practical industrial batch ~93%
    const rawConv = 1 - Math.exp(-kEff * time * (0.85 + 0.002 * cooling));
    const convFrac = clamp(rawConv * 0.96, 0.05, 0.94);

    const polymerYieldKg = initialVcm * convFrac;
    const unreactedVcmKg = initialVcm - polymerYieldKg;
    const productionRate = polymerYieldKg / time;
    // K-value (molecular weight index) decreases as temperature rises
    const kValue = clamp(82 - (T - 45) * 0.85 - (init - 0.08) * 18, 54, 82);
    const heatLoadKw = (polymerYieldKg * 1540) / (time * 3600); // ~1540 kJ/kg exothermic heat of polymerization

    return {
      convPct: convFrac * 100,
      polymerYieldKg,
      unreactedVcmKg,
      productionRate,
      kValue,
      heatLoadKw,
    };
  };

  const r = evalPvc(temperature, reactionTime, initiatorConc, coolingPerf);
  const totalOut = r.polymerYieldKg + r.unreactedVcmKg;
  const errPct = ((initialVcm - totalOut) / initialVcm) * 100;

  const timeSweep = [1, 2, 3, 4, 5, 6, 7, 8].map((t) => {
    const p = evalPvc(temperature, t, initiatorConc, coolingPerf);
    return {
      reactionTime: t,
      conversion: Number(p.convPct.toFixed(2)),
      pvcYieldKg: Number(p.polymerYieldKg.toFixed(1)),
    };
  });

  const tempSweep = [45, 50, 55, 60, 65, 70].map((T) => {
    const p = evalPvc(T, reactionTime, initiatorConc, coolingPerf);
    return {
      temperature: T,
      conversion: Number(p.convPct.toFixed(2)),
      kValue: Number(p.kValue.toFixed(1)),
    };
  });

  const initSweep = [0.02, 0.05, 0.08, 0.11, 0.14, 0.17, 0.2].map((ic) => {
    const p = evalPvc(temperature, reactionTime, ic, coolingPerf);
    return {
      initiator: ic,
      conversion: Number(p.convPct.toFixed(2)),
      rate: Number(p.productionRate.toFixed(1)),
    };
  });

  return {
    measurements: [
      { key: 'initialVcm', label: 'Initial VCM Charge', value: initialVcm.toFixed(1), unit: 'kg', category: 'input' },
      { key: 'convPct', label: 'Monomer Conversion', value: r.convPct.toFixed(2), unit: '%', category: 'calculated' },
      { key: 'polymerYieldKg', label: 'PVC Polymer Yield', value: r.polymerYieldKg.toFixed(1), unit: 'kg', category: 'calculated' },
      { key: 'unreactedVcmKg', label: 'Unreacted VCM (Recovered)', value: r.unreactedVcmKg.toFixed(1), unit: 'kg', category: 'measured' },
      { key: 'productionRate', label: 'Batch Production Rate', value: r.productionRate.toFixed(1), unit: 'kg/h', category: 'calculated' },
      { key: 'kValue', label: 'Estimated PVC K-Value', value: r.kValue.toFixed(1), unit: 'Fikentscher K', category: 'measured' },
      { key: 'heatLoadKw', label: 'Avg. Exothermic Heat Removal', value: r.heatLoadKw.toFixed(1), unit: 'kW', category: 'measured' },
    ],
    calculations: [
      {
        title: 'Monomer Conversion',
        formula: 'Conversion (%) = ((Initial VCM − Unreacted VCM) / Initial VCM) × 100',
        substitution: `((${initialVcm.toFixed(1)} − ${r.unreactedVcmKg.toFixed(1)}) / ${initialVcm.toFixed(1)}) × 100`,
        result: `${r.convPct.toFixed(2)} %`,
      },
      {
        title: 'Batch PVC Production Rate',
        formula: 'Rate = Polymer Yield / Reaction Time',
        substitution: `${r.polymerYieldKg.toFixed(1)} kg / ${reactionTime.toFixed(1)} h`,
        result: `${r.productionRate.toFixed(1)} kg/h`,
      },
      {
        title: 'Batch Monomer Mass Balance',
        formula: 'm_VCM,initial = m_PVC + m_VCM,unreacted',
        substitution: `${initialVcm.toFixed(1)} = ${r.polymerYieldKg.toFixed(1)} + ${r.unreactedVcmKg.toFixed(1)} kg`,
        result: `Error = ${errPct.toFixed(3)} %`,
      },
    ],
    assumptions: [
      'Simplified pseudo-first-order suspension polymerization kinetics with square-root initiator dependence.',
      'Isothermal control assumed when jacket cooling capacity is adequate; exothermic heat of VCM polymerization ≈ 1540 kJ/kg.',
      'Unreacted VCM is stripped and recovered after batch termination; virtual simulation only (VCM is a toxic/flammable carcinogen).',
    ],
    massBalance: {
      totalIn: Number(initialVcm.toFixed(1)),
      totalOut: Number(totalOut.toFixed(1)),
      errorPercent: Number(Math.abs(errPct).toFixed(3)),
      unit: 'kg',
    },
    streams: {
      temperature,
      reactionTime,
      convPct: Number(r.convPct.toFixed(1)),
      polymerYieldKg: Number(r.polymerYieldKg.toFixed(1)),
      unreactedVcmKg: Number(r.unreactedVcmKg.toFixed(1)),
      kValue: Number(r.kValue.toFixed(1)),
    },
    chartData: [
      {
        id: 'time-conv-pvc',
        title: 'Reaction Time vs. Monomer Conversion',
        subtitle: `Batch profile at ${temperature} °C and ${initiatorConc} wt% initiator`,
        xLabel: 'Reaction Time (h)',
        yLabel: 'Conversion (%)',
        type: 'line',
        series: [{ key: 'conversion', name: 'VCM Conversion (%)', color: '#0d9488' }],
        data: timeSweep,
      },
      {
        id: 'temp-conv-pvc',
        title: 'Temperature vs. Conversion & Molecular K-Value',
        subtitle: 'Higher temperature accelerates polymerization but lowers chain length (K-value)',
        xLabel: 'Reactor Temperature (°C)',
        yLabel: 'Value',
        type: 'line',
        series: [
          { key: 'conversion', name: 'Conversion (%)', color: '#0d9488' },
          { key: 'kValue', name: 'PVC K-Value', color: '#0f2547' },
        ],
        data: tempSweep,
      },
      {
        id: 'init-resp',
        title: 'Initiator Concentration vs. Polymerization Response',
        subtitle: 'Effect of organic peroxide initiator loading on batch rate',
        xLabel: 'Initiator Concentration (wt%)',
        yLabel: 'Conversion (%)',
        type: 'line',
        series: [{ key: 'conversion', name: 'VCM Conversion (%)', color: '#2563eb' }],
        data: initSweep,
      },
    ],
    summaryResult: `Suspension polymerization of ${initialVcm} kg VCM for ${reactionTime} h at ${temperature} °C reaches ${r.convPct.toFixed(1)}% conversion, producing ${r.polymerYieldKg.toFixed(1)} kg PVC (K-value ≈ ${r.kValue.toFixed(1)}).`,
  };
}

/* ============================================================================
 * EXPERIMENT 8: Comparative Production of LDPE, HDPE and Polypropylene
 * ============================================================================ */
function simulateExp8Polyolefins(params: SimulationParams): SimulationOutput {
  const polymerType = str(params, 'polymerType', 'LDPE');
  const temperature = clamp(num(params, 'temperature', polymerType === 'LDPE' ? 220 : 85), 60, 290);
  const pressure = clamp(num(params, 'pressure', polymerType === 'LDPE' ? 1800 : 30), 10, 2600);
  const catalystSystem = str(params, 'catalystSystem', polymerType === 'LDPE' ? 'free_radical' : 'ziegler_natta');
  const monomerFeed = clamp(num(params, 'monomerFeed', 4000), 1000, 8000); // kg/h

  const evalPoly = (pType: string, T: number, P: number, cat: string) => {
    let baseConv = 0.28;
    let density = 0.922;
    let crystallinity = 48;
    let branchingIndex = 28; // branches per 1000 C
    let tm = 110;

    if (pType === 'LDPE') {
      // High-pressure free-radical tubular/autoclave process (typically 18–35% per-pass conversion with recycle)
      const pBoost = clamp((P - 1000) / 1600, 0, 1) * 0.14;
      const tBoost = clamp((T - 160) / 130, 0, 1) * 0.08;
      baseConv = clamp(0.18 + pBoost + tBoost, 0.16, 0.38);
      density = clamp(0.916 + (P > 1800 ? 0.006 : 0) - (T > 240 ? 0.004 : 0), 0.912, 0.929);
      crystallinity = clamp(45 + (density - 0.916) * 600, 42, 56);
      branchingIndex = clamp(24 + (T - 180) * 0.12 - (P - 1500) * 0.004, 18, 38);
      tm = 110;
    } else if (pType === 'HDPE') {
      const catBoost = cat === 'metallocene' ? 0.03 : cat === 'ziegler_natta' ? 0.02 : -0.15;
      baseConv = clamp(0.88 + catBoost - Math.abs(T - 85) * 0.0012, 0.72, 0.98);
      density = clamp(0.952 + (cat === 'ziegler_natta' ? 0.006 : 0.002), 0.945, 0.965);
      crystallinity = clamp(74 + (density - 0.95) * 450, 70, 86);
      branchingIndex = clamp(cat === 'free_radical' ? 12 : 2.5, 1.5, 15);
      tm = 132;
    } else {
      // Polypropylene
      const catBoost = cat === 'metallocene' ? 0.02 : cat === 'ziegler_natta' ? 0.03 : -0.18;
      baseConv = clamp(0.86 + catBoost - Math.abs(T - 75) * 0.0014, 0.7, 0.97);
      density = 0.905;
      crystallinity = clamp(65 + (cat === 'ziegler_natta' ? 4 : 1), 58, 74);
      branchingIndex = 333; // regular methyl pendant groups per 1000 backbone carbons (stereoregular isotactic)
      tm = 165;
    }

    const polymerRate = monomerFeed * baseConv;
    const recycleMonomer = monomerFeed - polymerRate;

    return {
      convPct: baseConv * 100,
      polymerRate,
      recycleMonomer,
      density,
      crystallinity,
      branchingIndex,
      tm,
    };
  };

  const r = evalPoly(polymerType, temperature, pressure, catalystSystem);
  const totalOut = r.polymerRate + r.recycleMonomer;
  const errPct = ((monomerFeed - totalOut) / monomerFeed) * 100;

  const refLdpe = evalPoly('LDPE', 220, 1800, 'free_radical');
  const refHdpe = evalPoly('HDPE', 85, 30, 'ziegler_natta');
  const refPp = evalPoly('PP', 75, 32, 'ziegler_natta');

  const densityChart = [
    { polymer: 'LDPE (High-P)', density: Number(refLdpe.density.toFixed(3)), crystallinity: Number(refLdpe.crystallinity.toFixed(1)), tm: refLdpe.tm },
    { polymer: 'HDPE (Coord.)', density: Number(refHdpe.density.toFixed(3)), crystallinity: Number(refHdpe.crystallinity.toFixed(1)), tm: refHdpe.tm },
    { polymer: 'PP (Isotactic)', density: Number(refPp.density.toFixed(3)), crystallinity: Number(refPp.crystallinity.toFixed(1)), tm: refPp.tm },
  ];

  const condSweep =
    polymerType === 'LDPE'
      ? [1200, 1500, 1800, 2100, 2400].map((P) => {
          const p = evalPoly('LDPE', temperature, P, catalystSystem);
          return { condition: `${P} bar`, conversion: Number(p.convPct.toFixed(2)), yieldRate: Number(p.polymerRate.toFixed(0)) };
        })
      : [60, 75, 90, 105, 120].map((T) => {
          const p = evalPoly(polymerType, T, pressure, catalystSystem);
          return { condition: `${T} °C`, conversion: Number(p.convPct.toFixed(2)), yieldRate: Number(p.polymerRate.toFixed(0)) };
        });

  return {
    measurements: [
      { key: 'polymerType', label: 'Selected Polyolefin', value: polymerType, unit: 'grade', category: 'input' },
      { key: 'convPct', label: 'Per-Pass Conversion', value: r.convPct.toFixed(2), unit: '%', category: 'calculated' },
      { key: 'polymerRate', label: 'Polymer Production Rate', value: r.polymerRate.toFixed(1), unit: 'kg/h', category: 'calculated' },
      { key: 'recycleMonomer', label: 'Unreacted Monomer Recycle', value: r.recycleMonomer.toFixed(1), unit: 'kg/h', category: 'measured' },
      { key: 'density', label: 'Illustrative Resin Density', value: r.density.toFixed(3), unit: 'g/cm³', category: 'measured' },
      { key: 'crystallinity', label: 'Crystallinity (Ref. Model)', value: r.crystallinity.toFixed(1), unit: '%', category: 'measured' },
      { key: 'tm', label: 'Melting Point (Tm)', value: r.tm.toFixed(0), unit: '°C', category: 'measured' },
    ],
    calculations: [
      {
        title: 'Per-Pass Monomer Conversion & Polymer Yield',
        formula: 'm_polymer = m_monomer,in × (Conversion / 100)',
        substitution: `${monomerFeed.toFixed(1)} × ${(r.convPct / 100).toFixed(3)}`,
        result: `${r.polymerRate.toFixed(1)} kg/h (${r.convPct.toFixed(2)}% per-pass)`,
      },
      {
        title: 'Structure–Property Correlation',
        formula: 'Lower Chain Branching → Tighter Chain Packing → Higher Crystallinity & Density',
        substitution: `${polymerType}: Branching = ${r.branchingIndex.toFixed(1)}/1000C → Crystallinity = ${r.crystallinity.toFixed(1)}%`,
        result: `Density = ${r.density.toFixed(3)} g/cm³, Tm = ${r.tm} °C`,
      },
      {
        title: 'Reactor Loop Mass Balance',
        formula: 'm_monomer,in = m_polymer + m_monomer,recycle',
        substitution: `${monomerFeed.toFixed(1)} = ${r.polymerRate.toFixed(1)} + ${r.recycleMonomer.toFixed(1)} kg/h`,
        result: `Error = ${errPct.toFixed(3)} %`,
      },
    ],
    assumptions: [
      'Property values (density, crystallinity, Tm) use scientifically established reference ranges for commercial polyolefins (labeled as illustrative educational data).',
      'LDPE requires high-pressure free-radical polymerization (1000–2500 bar) yielding long & short chain branches; HDPE and isotactic PP use low-pressure coordination catalysts.',
      'For PP, the branching index reflects regular isotactic methyl pendant groups along every second backbone carbon.',
    ],
    massBalance: {
      totalIn: Number(monomerFeed.toFixed(1)),
      totalOut: Number(totalOut.toFixed(1)),
      errorPercent: Number(Math.abs(errPct).toFixed(3)),
      unit: 'kg/h',
    },
    streams: {
      polymerType,
      catalystSystem,
      convPct: Number(r.convPct.toFixed(1)),
      polymerRate: Number(r.polymerRate.toFixed(1)),
      recycleMonomer: Number(r.recycleMonomer.toFixed(1)),
      density: Number(r.density.toFixed(3)),
      crystallinity: Number(r.crystallinity.toFixed(1)),
      branchingIndex: Number(r.branchingIndex.toFixed(1)),
    },
    chartData: [
      {
        id: 'poly-density',
        title: 'Polymer Type vs. Reference Density',
        subtitle: 'Illustrative reference density comparison (g/cm³)',
        xLabel: 'Polymer Grade',
        yLabel: 'Density (g/cm³)',
        type: 'bar',
        series: [{ key: 'density', name: 'Density (g/cm³)', color: '#0f2547' }],
        data: densityChart,
      },
      {
        id: 'poly-cryst',
        title: 'Polymer Type vs. Crystallinity & Melting Point',
        subtitle: 'Illustrative reference structural properties',
        xLabel: 'Polymer Grade',
        yLabel: 'Value (% / °C)',
        type: 'bar',
        series: [
          { key: 'crystallinity', name: 'Crystallinity (%)', color: '#0d9488' },
          { key: 'tm', name: 'Melting Point (°C)', color: '#2563eb' },
        ],
        data: densityChart,
      },
      {
        id: 'cond-conv',
        title: 'Operating Conditions vs. Per-Pass Conversion',
        subtitle: `Sensitivity curve for ${polymerType} process`,
        xLabel: polymerType === 'LDPE' ? 'Reactor Pressure (bar)' : 'Reactor Temperature (°C)',
        yLabel: 'Conversion (%)',
        type: 'line',
        series: [{ key: 'conversion', name: 'Monomer Conversion (%)', color: '#0d9488' }],
        data: condSweep,
      },
    ],
    summaryResult: `${polymerType} module (${catalystSystem.replace('_', ' ')}) runs at ${r.convPct.toFixed(1)}% per-pass conversion (${r.polymerRate.toFixed(0)} kg/h polymer) with illustrative density ${r.density.toFixed(3)} g/cm³ and ${r.crystallinity.toFixed(1)}% crystallinity.`,
  };
}

/* ============================================================================
 * EXPERIMENT 9: Preparation of Nylon 6,10 by Interfacial Polymerization
 * ============================================================================ */
function simulateExp9Nylon(params: SimulationParams): SimulationOutput {
  const hmdaConc = clamp(num(params, 'hmdaConc', 0.5), 0.2, 1.0); // mol/L in 50 mL aqueous
  const sebacoylConc = clamp(num(params, 'sebacoylConc', 0.4), 0.1, 0.8); // mol/L in 50 mL organic
  const reactionTime = clamp(num(params, 'reactionTime', 6.0), 1.0, 15.0); // min
  const interfaceArea = clamp(num(params, 'interfaceArea', 28), 10, 60); // cm2
  const temperature = clamp(num(params, 'temperature', 25), 15, 45); // °C
  const extractionSpeed = clamp(num(params, 'extractionSpeed', 4.0), 1.0, 10.0); // cm/s

  const VOL_L = 0.05; // 50 mL each phase
  const MW_REPEAT_UNIT = 282.42; // g/mol for [-NH-(CH2)6-NH-CO-(CH2)8-CO-]

  const evalNylon = (cH: number, cS: number, tMin: number, area: number, T: number, speed: number) => {
    const molHmda = cH * VOL_L;
    const molSeb = cS * VOL_L;
    const limitingMoles = Math.min(molHmda, molSeb);
    const limitingName = molHmda <= molSeb ? 'Hexamethylenediamine (HMDA)' : 'Sebacoyl Chloride';

    const theoreticalYieldG = limitingMoles * MW_REPEAT_UNIT;

    // Interfacial diffusion & film renewal kinetics
    const areaFactor = clamp(area / 28, 0.5, 1.8);
    const tempFactor = 1 + (T - 25) * 0.012;
    const renewalFactor = clamp(0.75 + speed * 0.035, 0.78, 1.08);
    const kInterfacial = 0.22 * areaFactor * tempFactor * renewalFactor;

    const conversionFrac = clamp(1 - Math.exp(-kInterfacial * tMin), 0.12, 0.92);
    const actualYieldG = theoreticalYieldG * conversionFrac;
    const pctYield = (actualYieldG / theoreticalYieldG) * 100;

    // Fibre characteristics
    const fibreLengthM = (speed * tMin * 60) / 100; // meters wound
    const avgDiameterUm = clamp(140 - speed * 8 + (cS * 20), 45, 160);

    return {
      molHmda,
      molSeb,
      limitingMoles,
      limitingName,
      theoreticalYieldG,
      actualYieldG,
      pctYield,
      fibreLengthM,
      avgDiameterUm,
    };
  };

  const r = evalNylon(hmdaConc, sebacoylConc, reactionTime, interfaceArea, temperature, extractionSpeed);

  const timeSweep = [1, 3, 5, 7, 9, 11, 13, 15].map((t) => {
    const p = evalNylon(hmdaConc, sebacoylConc, t, interfaceArea, temperature, extractionSpeed);
    return {
      reactionTime: t,
      polymerYieldG: Number(p.actualYieldG.toFixed(3)),
      pctYield: Number(p.pctYield.toFixed(1)),
    };
  });

  const concSweep = [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.8].map((cs) => {
    const p = evalNylon(hmdaConc, cs, reactionTime, interfaceArea, temperature, extractionSpeed);
    return {
      sebacoylConc: cs,
      theoreticalYieldG: Number(p.theoreticalYieldG.toFixed(3)),
      actualYieldG: Number(p.actualYieldG.toFixed(3)),
    };
  });

  const speedSweep = [1, 2, 4, 6, 8, 10].map((sp) => {
    const p = evalNylon(hmdaConc, sebacoylConc, reactionTime, interfaceArea, temperature, sp);
    return {
      extractionSpeed: sp,
      fibreLengthM: Number(p.fibreLengthM.toFixed(1)),
      diameterUm: Number(p.avgDiameterUm.toFixed(1)),
    };
  });

  return {
    measurements: [
      { key: 'limitingName', label: 'Limiting Reactant', value: r.limitingName, unit: '50 mL phase', category: 'calculated' },
      { key: 'limitingMoles', label: 'Limiting Reactant Moles', value: r.limitingMoles.toFixed(4), unit: 'mol', category: 'calculated' },
      { key: 'theoreticalYieldG', label: 'Theoretical Polymer Yield', value: r.theoreticalYieldG.toFixed(3), unit: 'g', category: 'calculated' },
      { key: 'actualYieldG', label: 'Simulated Polymer Yield', value: r.actualYieldG.toFixed(3), unit: 'g', category: 'measured' },
      { key: 'pctYield', label: 'Percentage Yield', value: r.pctYield.toFixed(2), unit: '%', category: 'calculated' },
      { key: 'fibreLengthM', label: 'Wound Fibre Length', value: r.fibreLengthM.toFixed(1), unit: 'm', category: 'measured' },
      { key: 'avgDiameterUm', label: 'Simulated Fibre Diameter', value: r.avgDiameterUm.toFixed(1), unit: 'µm', category: 'measured' },
    ],
    calculations: [
      {
        title: 'Limiting Reactant Determination (50 mL each phase)',
        formula: 'n = Molarity × 0.050 L; Limiting = min(n_HMDA, n_Sebacoyl)',
        substitution: `n_HMDA = ${r.molHmda.toFixed(4)} mol; n_Sebacoyl = ${r.molSeb.toFixed(4)} mol`,
        result: `${r.limitingName} (${r.limitingMoles.toFixed(4)} mol)`,
      },
      {
        title: 'Theoretical & Percentage Yield',
        formula: 'W_theo = n_lim × 282.42 g/mol; % Yield = (W_actual / W_theo) × 100',
        substitution: `W_theo = ${r.theoreticalYieldG.toFixed(3)} g; % Yield = (${r.actualYieldG.toFixed(3)} / ${r.theoreticalYieldG.toFixed(3)}) × 100`,
        result: `${r.pctYield.toFixed(2)} %`,
      },
      {
        title: 'Fibre Winding Length',
        formula: 'L_fibre = (Extraction Speed [cm/s] × Time [s]) / 100',
        substitution: `(${extractionSpeed.toFixed(1)} × ${(reactionTime * 60).toFixed(0)}) / 100`,
        result: `${r.fibreLengthM.toFixed(1)} m continuous filament`,
      },
    ],
    assumptions: [
      'Equal 50 mL aqueous (HMDA + NaOH acid scavenger) and 50 mL organic (sebacoyl chloride in hexane/cyclohexane) phase volumes.',
      'Polymerization occurs exclusively at the liquid–liquid interface; film extraction exposes fresh interface for continued reaction.',
      'Repeat unit molar mass of Nylon 6,10 is 282.42 g/mol (with 2 mol HCl eliminated per repeat unit).',
      'Safety: Virtual simulation only; real sebacoyl chloride is corrosive and requires fume hood and PPE.',
    ],
    massBalance: {
      totalIn: Number(r.theoreticalYieldG.toFixed(3)),
      totalOut: Number(r.actualYieldG.toFixed(3)),
      errorPercent: Number((100 - r.pctYield).toFixed(2)),
      unit: 'g polymer basis',
    },
    streams: {
      limitingName: r.limitingName,
      actualYieldG: Number(r.actualYieldG.toFixed(3)),
      pctYield: Number(r.pctYield.toFixed(1)),
      fibreLengthM: Number(r.fibreLengthM.toFixed(1)),
      avgDiameterUm: Number(r.avgDiameterUm.toFixed(1)),
      extractionSpeed,
    },
    chartData: [
      {
        id: 'time-nylon',
        title: 'Reaction Time vs. Simulated Polymer Production',
        subtitle: `Cumulative interfacial nylon mass at ${interfaceArea} cm² interface`,
        xLabel: 'Reaction Time (min)',
        yLabel: 'Polymer Yield (g)',
        type: 'line',
        series: [{ key: 'polymerYieldG', name: 'Simulated Polymer Mass (g)', color: '#0d9488' }],
        data: timeSweep,
      },
      {
        id: 'conc-nylon',
        title: 'Sebacoyl Chloride Conc. vs. Polymer Yield',
        subtitle: `Theoretical vs. simulated yield (HMDA fixed at ${hmdaConc} M)`,
        xLabel: 'Sebacoyl Chloride Conc. (mol/L)',
        yLabel: 'Polymer Mass (g)',
        type: 'line',
        series: [
          { key: 'theoreticalYieldG', name: 'Theoretical Yield (g)', color: '#0f2547' },
          { key: 'actualYieldG', name: 'Simulated Yield (g)', color: '#0d9488' },
        ],
        data: concSweep,
      },
      {
        id: 'speed-fibre',
        title: 'Extraction Speed vs. Simulated Fibre Characteristics',
        subtitle: 'Faster drawing thins filament diameter while increasing wound length',
        xLabel: 'Extraction Speed (cm/s)',
        yLabel: 'Length (m) / Diameter (µm)',
        type: 'line',
        series: [
          { key: 'fibreLengthM', name: 'Wound Length (m)', color: '#0d9488' },
          { key: 'diameterUm', name: 'Simulated Diameter (µm)', color: '#2563eb' },
        ],
        data: speedSweep,
      },
    ],
    summaryResult: `Interfacial polymerization (${r.limitingName} limiting) yields ${r.actualYieldG.toFixed(3)} g of Nylon 6,10 (${r.pctYield.toFixed(1)}% of theoretical ${r.theoreticalYieldG.toFixed(3)} g) wound as ${r.fibreLengthM.toFixed(1)} m filament.`,
  };
}

/* ============================================================================
 * EXPERIMENT 10: Evaluation of Lubricant Viscosity and Additive Performance
 * ============================================================================ */
function simulateExp10Lubricant(params: SimulationParams): SimulationOutput {
  const lubricantType = str(params, 'lubricantType', 'sae10w30');
  const temperature = clamp(num(params, 'temperature', 40), 20, 100); // °C
  const viscometerConstant = clamp(num(params, 'viscometerConstant', 0.15), 0.05, 0.35); // cSt/s
  const baseDensity40 = clamp(num(params, 'oilDensity', 0.865), 0.82, 0.92); // g/cm3 at 40°C
  const additiveType = str(params, 'additiveType', 'vi_improver');
  const additiveConc = clamp(num(params, 'additiveConc', 2.0), 0.0, 8.0); // wt%

  // Reference 40°C and 100°C base oil kinematic viscosities (cSt) for Walther / ASTM D341 correlation
  const oilLibrary: Record<string, { label: string; nu40: number; nu100: number }> = {
    sae10w30: { label: 'Base Oil (SAE 10W-30 Grade)', nu40: 68.0, nu100: 10.6 },
    sae20w50: { label: 'Heavy Grade (SAE 20W-50)', nu40: 158.0, nu100: 18.4 },
    iso_vg46: { label: 'Industrial Hydraulic (ISO VG 46)', nu40: 46.0, nu100: 6.8 },
    synthetic_pao: { label: 'Synthetic PAO Base Oil', nu40: 48.0, nu100: 8.3 },
  };
  const oil = oilLibrary[lubricantType] ?? oilLibrary.sae10w30;

  const evalViscosityAtTemp = (
    o: { nu40: number; nu100: number },
    T_C: number,
    addType: string,
    addWt: number,
    rho40: number
  ) => {
    // Additive modification on 40°C and 100°C reference points
    let mult40 = 1.0;
    let mult100 = 1.0;
    if (addType === 'vi_improver') {
      // Viscosity index improver thickens disproportionately more at high T
      mult40 = 1 + addWt * 0.028;
      mult100 = 1 + addWt * 0.068;
    } else if (addType === 'anti_wear') {
      mult40 = 1 + addWt * 0.008;
      mult100 = 1 + addWt * 0.007;
    } else if (addType === 'antioxidant_detergent') {
      mult40 = 1 + addWt * 0.012;
      mult100 = 1 + addWt * 0.01;
    }

    const nu40Eff = o.nu40 * mult40;
    const nu100Eff = o.nu100 * mult100;

    // Walther / ASTM D341 equation: log10(log10(nu + 0.7)) = A - B * log10(T_K)
    const w40 = Math.log10(Math.log10(nu40Eff + 0.7));
    const w100 = Math.log10(Math.log10(nu100Eff + 0.7));
    const logT40 = Math.log10(40 + 273.15);
    const logT100 = Math.log10(100 + 273.15);

    const B = (w40 - w100) / (logT100 - logT40);
    const A = w40 + B * logT40;

    const wT = A - B * Math.log10(T_C + 273.15);
    const nu = Math.pow(10, Math.pow(10, wT)) - 0.7;

    // Density linear thermal expansion (~0.00065 g/cm3 per °C)
    const rhoT = clamp(rho40 - 0.00065 * (T_C - 40), 0.75, 0.96);
    const mu = rhoT * nu; // dynamic viscosity in cP (mPa·s) = g/cm3 * cSt

    return { nu, mu, rhoT, nu40Eff, nu100Eff };
  };

  const r = evalViscosityAtTemp(oil, temperature, additiveType, additiveConc, baseDensity40);
  const flowTime = r.nu / viscometerConstant; // simulated measured time t (s)
  const calcKinematic = viscometerConstant * flowTime; // nu = C * t
  const calcDynamic = r.rhoT * calcKinematic; // mu = rho * nu

  // Approximate Viscosity Index (ASTM D2270 style educational indicator from 40°C & 100°C values)
  // Validated only because nu40Eff and nu100Eff are explicitly computed on the Walther curve!
  const Y = r.nu100Eff;
  const L_ref = 0.8353 * Y * Y + 14.67 * Y - 216; // approximate L table fit for Y in 2..70 cSt
  const H_ref = 0.1684 * Y * Y + 11.85 * Y - 97; // approximate H table fit
  const viApprox = Y >= 4 ? clamp(((L_ref - r.nu40Eff) / Math.max(1, L_ref - H_ref)) * 100, 40, 220) : null;

  const tempSweep = [20, 30, 40, 50, 60, 70, 80, 90, 100].map((T) => {
    const basePt = evalViscosityAtTemp(oil, T, 'none', 0, baseDensity40);
    const addPt = evalViscosityAtTemp(oil, T, additiveType, additiveConc, baseDensity40);
    return {
      temperature: T,
      baseKinematic: Number(basePt.nu.toFixed(2)),
      additiveKinematic: Number(addPt.nu.toFixed(2)),
      baseDynamic: Number(basePt.mu.toFixed(2)),
      additiveDynamic: Number(addPt.mu.toFixed(2)),
    };
  });

  const sampleComparison = Object.entries(oilLibrary).map(([k, info]) => {
    const p = evalViscosityAtTemp(info, temperature, additiveType, additiveConc, baseDensity40);
    return {
      sample: k === 'sae10w30' ? 'SAE 10W-30' : k === 'sae20w50' ? 'SAE 20W-50' : k === 'iso_vg46' ? 'ISO VG 46' : 'Synth PAO',
      kinematic: Number(p.nu.toFixed(2)),
      dynamic: Number(p.mu.toFixed(2)),
    };
  });

  const additiveSweep = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((c) => {
    const p = evalViscosityAtTemp(oil, temperature, additiveType, c, baseDensity40);
    return {
      additiveConc: c,
      kinematic: Number(p.nu.toFixed(2)),
      dynamic: Number(p.mu.toFixed(2)),
    };
  });

  return {
    measurements: [
      { key: 'flowTime', label: 'Simulated Efflux Time (t)', value: flowTime.toFixed(2), unit: 's', category: 'measured' },
      { key: 'rhoT', label: 'Oil Density at Test Temp (ρ)', value: r.rhoT.toFixed(4), unit: 'g/cm³', category: 'measured' },
      { key: 'calcKinematic', label: 'Kinematic Viscosity (ν)', value: calcKinematic.toFixed(2), unit: 'cSt (mm²/s)', category: 'calculated' },
      { key: 'calcDynamic', label: 'Dynamic Viscosity (μ)', value: calcDynamic.toFixed(2), unit: 'cP (mPa·s)', category: 'calculated' },
      { key: 'nu40Eff', label: 'Reference Viscosity @ 40 °C', value: r.nu40Eff.toFixed(2), unit: 'cSt', category: 'calculated' },
      { key: 'nu100Eff', label: 'Reference Viscosity @ 100 °C', value: r.nu100Eff.toFixed(2), unit: 'cSt', category: 'calculated' },
      {
        key: 'viApprox',
        label: 'Viscosity Index (Model Est.)',
        value: viApprox !== null ? viApprox.toFixed(0) : 'N/A',
        unit: 'VI',
        category: 'calculated',
      },
    ],
    calculations: [
      {
        title: 'Kinematic Viscosity (Capillary Viscometer)',
        formula: 'ν = C × t',
        substitution: `${viscometerConstant.toFixed(3)} cSt/s × ${flowTime.toFixed(2)} s`,
        result: `${calcKinematic.toFixed(2)} cSt (mm²/s)`,
      },
      {
        title: 'Dynamic (Absolute) Viscosity',
        formula: 'μ = ρ × ν',
        substitution: `${r.rhoT.toFixed(4)} g/cm³ × ${calcKinematic.toFixed(2)} cSt`,
        result: `${calcDynamic.toFixed(2)} cP (mPa·s)`,
      },
      {
        title: 'Viscosity Index (Ref. 40 °C & 100 °C)',
        formula: 'VI = ((L − U) / (L − H)) × 100 (Educational Walther/ASTM D2270 fit)',
        substitution: `ν40 = ${r.nu40Eff.toFixed(2)} cSt, ν100 = ${r.nu100Eff.toFixed(2)} cSt`,
        result: viApprox !== null ? `Estimated VI ≈ ${viApprox.toFixed(0)}` : 'Out of correlation range',
      },
    ],
    assumptions: [
      'Educational ASTM D341 (Walther log-log) viscosity–temperature simulation; not an ASTM-certified laboratory test.',
      'Density varies linearly with temperature using thermal expansion coefficient 0.00065 g/(cm³·°C).',
      'VI improver polymers coil at low temperatures and expand at high temperatures, reducing viscosity drop with heating.',
      'Viscosity Index is displayed using simulated 40 °C and 100 °C reference points on the active Walther curve.',
    ],
    massBalance: {
      totalIn: Number(r.rhoT.toFixed(4)),
      totalOut: Number(r.rhoT.toFixed(4)),
      errorPercent: 0,
      unit: 'g/cm³ (closed sample)',
    },
    streams: {
      temperature,
      flowTime: Number(flowTime.toFixed(2)),
      calcKinematic: Number(calcKinematic.toFixed(2)),
      calcDynamic: Number(calcDynamic.toFixed(2)),
      rhoT: Number(r.rhoT.toFixed(4)),
      additiveType,
      additiveConc,
    },
    chartData: [
      {
        id: 'temp-kinematic',
        title: 'Temperature vs. Kinematic Viscosity (Base vs. Additive)',
        subtitle: 'ASTM D341 Walther log-log viscosity–temperature response',
        xLabel: 'Temperature (°C)',
        yLabel: 'Kinematic Viscosity (cSt)',
        type: 'line',
        series: [
          { key: 'baseKinematic', name: 'Base Oil (cSt)', color: '#64748b' },
          { key: 'additiveKinematic', name: 'With Additive (cSt)', color: '#0d9488' },
        ],
        data: tempSweep,
      },
      {
        id: 'temp-dynamic',
        title: 'Temperature vs. Dynamic Viscosity',
        subtitle: 'Dynamic viscosity μ = ρ × ν across temperature range',
        xLabel: 'Temperature (°C)',
        yLabel: 'Dynamic Viscosity (cP)',
        type: 'line',
        series: [
          { key: 'baseDynamic', name: 'Base Oil (cP)', color: '#64748b' },
          { key: 'additiveDynamic', name: 'With Additive (cP)', color: '#0f2547' },
        ],
        data: tempSweep,
      },
      {
        id: 'sample-comp',
        title: 'Lubricant Sample vs. Viscosity',
        subtitle: `Cross-sample comparison at ${temperature} °C`,
        xLabel: 'Lubricant Sample',
        yLabel: 'Viscosity (cSt / cP)',
        type: 'bar',
        series: [
          { key: 'kinematic', name: 'Kinematic (cSt)', color: '#0d9488' },
          { key: 'dynamic', name: 'Dynamic (cP)', color: '#0f2547' },
        ],
        data: sampleComparison,
      },
      {
        id: 'additive-resp',
        title: 'Additive Concentration vs. Viscosity Response',
        subtitle: `Simulated effect of ${additiveType.replace('_', ' ')} at ${temperature} °C`,
        xLabel: 'Additive Concentration (wt%)',
        yLabel: 'Kinematic Viscosity (cSt)',
        type: 'line',
        series: [{ key: 'kinematic', name: 'Kinematic Viscosity (cSt)', color: '#2563eb' }],
        data: additiveSweep,
      },
    ],
    summaryResult: `At ${temperature} °C, ${oil.label} (efflux time ${flowTime.toFixed(2)} s) exhibits ν = ${calcKinematic.toFixed(2)} cSt and μ = ${calcDynamic.toFixed(2)} cP${viApprox ? ` (est. VI ≈ ${viApprox.toFixed(0)})` : ''}.`,
  };
}
