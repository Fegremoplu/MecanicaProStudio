export interface EngineParams {
  boreMm: number;
  strokeMm: number;
  cylinders: number;
  chamberVolumeCc: number;
  gasketThicknessMm: number;
  gasketBoreMm: number;
  deckClearanceMm: number;
  pistonDishCc: number;
  redlineRpm: number;
  volumetricEfficiencyPct: number;
  boostBar: number;
  fuelType: 'gasolina' | 'e85' | 'diesel';
}

export interface DynoPoint {
  rpm: number;
  torqueNm: number;
  torqueLbFt: number;
  powerHp: number;
  powerKw: number;
  bmepBar: number;
}

export interface EngineMetrics {
  singleCylinderCc: number;
  totalDisplacementCc: number;
  totalDisplacementL: number;
  clearanceVolumeCc: number;
  compressionRatio: number;
  boreStrokeRatio: number;
  architectureType: 'Supercuadrado (Alta RPM)' | 'Cuadrado (Equilibrado)' | 'Carrera Larga (Alto Par)';
  meanPistonSpeedMs: number;
  pistonStressLevel: 'Seguro (Uso Continuo)' | 'Alto Rendimiento' | 'Límite Crítico / Competición';
  ottoThermalEfficiencyPct: number;
  peakTorqueNm: number;
  peakTorqueLbFt: number;
  peakTorqueRpm: number;
  peakPowerHp: number;
  peakPowerKw: number;
  peakPowerRpm: number;
  peakBmepBar: number;
  estimatedAirflowGs: number;
  dynoCurve: DynoPoint[];
}

export function calculateEngineMetrics(raw: EngineParams): EngineMetrics {
  const boreMm = Math.max(30, raw.boreMm);
  const strokeMm = Math.max(30, raw.strokeMm);
  const cylinders = Math.max(1, Math.round(raw.cylinders));
  const chamberVolumeCc = Math.max(5, raw.chamberVolumeCc);
  const gasketThicknessMm = Math.max(0.2, raw.gasketThicknessMm);
  const gasketBoreMm = Math.max(boreMm, raw.gasketBoreMm);
  const deckClearanceMm = Math.max(-2, raw.deckClearanceMm);
  const pistonDishCc = raw.pistonDishCc;
  const redlineRpm = Math.max(2500, Math.min(14000, raw.redlineRpm));
  const vePct = Math.max(45, Math.min(135, raw.volumetricEfficiencyPct));
  const boostBar = Math.max(0, Math.min(3.5, raw.boostBar));

  const boreCm = boreMm / 10;
  const strokeCm = strokeMm / 10;
  const gasketBoreCm = gasketBoreMm / 10;
  const gasketThickCm = gasketThicknessMm / 10;
  const deckCm = deckClearanceMm / 10;

  const singleCylinderCc = (Math.PI * Math.pow(boreCm, 2) / 4) * strokeCm;
  const totalDisplacementCc = singleCylinderCc * cylinders;
  const totalDisplacementL = totalDisplacementCc / 1000;

  const gasketVolumeCc = (Math.PI * Math.pow(gasketBoreCm, 2) / 4) * gasketThickCm;
  const deckVolumeCc = (Math.PI * Math.pow(boreCm, 2) / 4) * deckCm;
  const clearanceVolumeCc = Math.max(2, chamberVolumeCc + gasketVolumeCc + deckVolumeCc + pistonDishCc);

  const compressionRatio = (singleCylinderCc + clearanceVolumeCc) / clearanceVolumeCc;
  const boreStrokeRatio = boreMm / strokeMm;

  let architectureType: EngineMetrics['architectureType'] = 'Cuadrado (Equilibrado)';
  if (boreStrokeRatio > 1.03) {
    architectureType = 'Supercuadrado (Alta RPM)';
  } else if (boreStrokeRatio < 0.97) {
    architectureType = 'Carrera Larga (Alto Par)';
  }

  const meanPistonSpeedMs = (2 * (strokeMm / 1000) * redlineRpm) / 60;
  let pistonStressLevel: EngineMetrics['pistonStressLevel'] = 'Seguro (Uso Continuo)';
  if (meanPistonSpeedMs > 22) {
    pistonStressLevel = 'Límite Crítico / Competición';
  } else if (meanPistonSpeedMs >= 18) {
    pistonStressLevel = 'Alto Rendimiento';
  }

  // Specific heat ratio gamma = 1.35 for realistic combustion gases
  const gamma = raw.fuelType === 'diesel' ? 1.37 : 1.34;
  const ottoThermalEfficiencyPct = (1 - 1 / Math.pow(compressionRatio, gamma - 1)) * 100;

  const pressureRatio = (1.01325 + boostBar) / 1.01325;
  // Intercooler thermal density recovery factor (~86% density ratio)
  const densityMultiplier = boostBar > 0 ? Math.pow(pressureRatio, 0.84) : 1;
  const fuelFactor = raw.fuelType === 'e85' ? 1.07 : raw.fuelType === 'diesel' ? 0.84 : 1.0;

  // Base reference BMEP around 13.2 bar at 100% VE, CR 10.5:1 (typical modern 4-valve DOHC)
  const crBonus = Math.min(1.22, Math.max(0.82, ottoThermalEfficiencyPct / 54.5));
  const basePeakBmepBar = 13.2 * (vePct / 100) * densityMultiplier * crBonus * fuelFactor;

  const startRpm = 1000;
  const step = Math.max(250, Math.round((redlineRpm - startRpm) / 22 / 50) * 50);
  const dynoCurve: DynoPoint[] = [];

  // Peak torque occurs earlier for diesel / long stroke, later for oversquare
  const torqueRatioPos =
    raw.fuelType === 'diesel'
      ? 0.44
      : boreStrokeRatio > 1.05
      ? 0.68
      : 0.58;
  const targetTorquePeakRpm = startRpm + (redlineRpm - startRpm) * torqueRatioPos;

  let peakTorqueNm = 0;
  let peakTorqueLbFt = 0;
  let peakTorqueRpm = startRpm;
  let peakPowerHp = 0;
  let peakPowerKw = 0;
  let peakPowerRpm = startRpm;
  let peakBmepBar = 0;

  for (let rpm = startRpm; rpm <= redlineRpm; rpm += step) {
    const norm = (rpm - startRpm) / (redlineRpm - startRpm);
    const peakNorm = (targetTorquePeakRpm - startRpm) / (redlineRpm - startRpm);

    // Smooth asymmetric torque curve shape
    let shapeFactor: number;
    if (norm <= peakNorm) {
      const ramp = norm / Math.max(0.1, peakNorm);
      const spoolBoost = boostBar > 0.2 ? 0.62 + 0.38 * Math.pow(ramp, 1.35) : 0.76 + 0.24 * Math.sin((ramp * Math.PI) / 2);
      shapeFactor = spoolBoost;
    } else {
      const drop = (norm - peakNorm) / Math.max(0.1, 1 - peakNorm);
      const breathRetention = raw.fuelType === 'diesel' ? 0.34 : boreStrokeRatio > 1.05 ? 0.16 : 0.22;
      shapeFactor = 1 - breathRetention * Math.pow(drop, 1.55);
    }

    const bmepBar = basePeakBmepBar * shapeFactor;
    const torqueNm = (bmepBar * totalDisplacementL * 100) / (4 * Math.PI);
    const torqueLbFt = torqueNm * 0.737562;
    const powerKw = (torqueNm * rpm) / 9549.3;
    const powerHp = powerKw * 1.34102;

    dynoCurve.push({
      rpm,
      torqueNm: Number(torqueNm.toFixed(1)),
      torqueLbFt: Number(torqueLbFt.toFixed(1)),
      powerHp: Number(powerHp.toFixed(1)),
      powerKw: Number(powerKw.toFixed(1)),
      bmepBar: Number(bmepBar.toFixed(2)),
    });

    if (torqueNm > peakTorqueNm) {
      peakTorqueNm = torqueNm;
      peakTorqueLbFt = torqueLbFt;
      peakTorqueRpm = rpm;
      peakBmepBar = bmepBar;
    }
    if (powerHp > peakPowerHp) {
      peakPowerHp = powerHp;
      peakPowerKw = powerKw;
      peakPowerRpm = rpm;
    }
  }

  // Ensure exact redline point is included if step didn't hit it
  if (dynoCurve.length > 0 && dynoCurve[dynoCurve.length - 1].rpm < redlineRpm) {
    const rpm = redlineRpm;
    const breathRetention = raw.fuelType === 'diesel' ? 0.34 : boreStrokeRatio > 1.05 ? 0.16 : 0.22;
    const bmepBar = basePeakBmepBar * (1 - breathRetention);
    const torqueNm = (bmepBar * totalDisplacementL * 100) / (4 * Math.PI);
    const torqueLbFt = torqueNm * 0.737562;
    const powerKw = (torqueNm * rpm) / 9549.3;
    const powerHp = powerKw * 1.34102;
    dynoCurve.push({
      rpm,
      torqueNm: Number(torqueNm.toFixed(1)),
      torqueLbFt: Number(torqueLbFt.toFixed(1)),
      powerHp: Number(powerHp.toFixed(1)),
      powerKw: Number(powerKw.toFixed(1)),
      bmepBar: Number(bmepBar.toFixed(2)),
    });
    if (powerHp > peakPowerHp) {
      peakPowerHp = powerHp;
      peakPowerKw = powerKw;
      peakPowerRpm = rpm;
    }
  }

  // Air mass flow at peak power RPM (4-stroke: 1 intake stroke every 2 revs)
  const airDensityKgM3 = 1.204 * densityMultiplier;
  const volFlowM3s = (totalDisplacementL / 1000) * (peakPowerRpm / 120) * (vePct / 100);
  const estimatedAirflowGs = volFlowM3s * airDensityKgM3 * 1000;

  return {
    singleCylinderCc: Number(singleCylinderCc.toFixed(1)),
    totalDisplacementCc: Number(totalDisplacementCc.toFixed(0)),
    totalDisplacementL: Number(totalDisplacementL.toFixed(2)),
    clearanceVolumeCc: Number(clearanceVolumeCc.toFixed(1)),
    compressionRatio: Number(compressionRatio.toFixed(2)),
    boreStrokeRatio: Number(boreStrokeRatio.toFixed(2)),
    architectureType,
    meanPistonSpeedMs: Number(meanPistonSpeedMs.toFixed(2)),
    pistonStressLevel,
    ottoThermalEfficiencyPct: Number(ottoThermalEfficiencyPct.toFixed(1)),
    peakTorqueNm: Number(peakTorqueNm.toFixed(1)),
    peakTorqueLbFt: Number(peakTorqueLbFt.toFixed(1)),
    peakTorqueRpm,
    peakPowerHp: Number(peakPowerHp.toFixed(1)),
    peakPowerKw: Number(peakPowerKw.toFixed(1)),
    peakPowerRpm,
    peakBmepBar: Number(peakBmepBar.toFixed(2)),
    estimatedAirflowGs: Number(estimatedAirflowGs.toFixed(1)),
    dynoCurve,
  };
}

export interface DrivetrainParams {
  tireWidthMm: number;
  tireAspectPct: number;
  rimDiameterIn: number;
  finalDriveRatio: number;
  gearRatios: number[];
  maxRpm: number;
  engineTorqueNm: number;
  drivetrainEfficiencyPct: number;
}

export interface GearSpeedRow {
  gearNumber: number;
  ratio: number;
  overallRatio: number;
  speedAtRedlineKmh: number;
  speedAtRedlineMph: number;
  speedAtCruiseKmh: number; // at 2500 RPM
  wheelTorqueNm: number;
  tractiveForceN: number;
  rpmDropAfterShift: number | null;
}

export interface DrivetrainMetrics {
  tireSidewallMm: number;
  tireOuterDiameterMm: number;
  tireCircumferenceM: number;
  tireRevsPerKm: number;
  gears: GearSpeedRow[];
  theoreticalTopSpeedKmh: number;
}

export function calculateDrivetrainMetrics(raw: DrivetrainParams): DrivetrainMetrics {
  const width = Math.max(125, raw.tireWidthMm);
  const aspect = Math.max(25, raw.tireAspectPct);
  const rimIn = Math.max(12, raw.rimDiameterIn);
  const finalDrive = Math.max(2.0, raw.finalDriveRatio);
  const maxRpm = Math.max(3000, raw.maxRpm);
  const eff = Math.max(0.65, Math.min(0.98, raw.drivetrainEfficiencyPct / 100));

  const tireSidewallMm = width * (aspect / 100);
  const rimMm = rimIn * 25.4;
  const tireOuterDiameterMm = 2 * tireSidewallMm + rimMm;
  const tireRadiusM = tireOuterDiameterMm / 2000;
  const tireCircumferenceM = Math.PI * (tireOuterDiameterMm / 1000);
  const tireRevsPerKm = 1000 / tireCircumferenceM;

  const gears: GearSpeedRow[] = raw.gearRatios.map((ratio, idx) => {
    const safeRatio = Math.max(0.4, ratio);
    const overallRatio = safeRatio * finalDrive;
    const speedAtRedlineKmh = (maxRpm * 60 * tireCircumferenceM) / (overallRatio * 1000);
    const speedAtRedlineMph = speedAtRedlineKmh * 0.621371;
    const speedAtCruiseKmh = (2500 * 60 * tireCircumferenceM) / (overallRatio * 1000);
    const wheelTorqueNm = raw.engineTorqueNm * overallRatio * eff;
    const tractiveForceN = wheelTorqueNm / tireRadiusM;

    let rpmDropAfterShift: number | null = null;
    if (idx < raw.gearRatios.length - 1) {
      const nextRatio = Math.max(0.4, raw.gearRatios[idx + 1]);
      rpmDropAfterShift = Math.round(maxRpm * (1 - nextRatio / safeRatio));
    }

    return {
      gearNumber: idx + 1,
      ratio: Number(safeRatio.toFixed(2)),
      overallRatio: Number(overallRatio.toFixed(2)),
      speedAtRedlineKmh: Number(speedAtRedlineKmh.toFixed(1)),
      speedAtRedlineMph: Number(speedAtRedlineMph.toFixed(1)),
      speedAtCruiseKmh: Number(speedAtCruiseKmh.toFixed(1)),
      wheelTorqueNm: Number(wheelTorqueNm.toFixed(0)),
      tractiveForceN: Number(tractiveForceN.toFixed(0)),
      rpmDropAfterShift,
    };
  });

  const theoreticalTopSpeedKmh =
    gears.length > 0 ? Math.max(...gears.map((g) => g.speedAtRedlineKmh)) : 0;

  return {
    tireSidewallMm: Number(tireSidewallMm.toFixed(1)),
    tireOuterDiameterMm: Number(tireOuterDiameterMm.toFixed(1)),
    tireCircumferenceM: Number(tireCircumferenceM.toFixed(3)),
    tireRevsPerKm: Number(tireRevsPerKm.toFixed(1)),
    gears,
    theoreticalTopSpeedKmh: Number(theoreticalTopSpeedKmh.toFixed(1)),
  };
}

export interface BrakingParams {
  vehicleMassKg: number;
  initialSpeedKmh: number;
  frictionCoeff: number;
  roadGradePct: number; // positive = uphill, negative = downhill
  reactionTimeSec: number;
}

export interface BrakingMetrics {
  decelerationMs2: number;
  decelerationG: number;
  reactionDistanceM: number;
  brakingDistanceM: number;
  totalStoppingDistanceM: number;
  stoppingTimeSec: number;
  kineticEnergyKj: number;
  peakThermalPowerKw: number;
}

export function calculateBrakingMetrics(raw: BrakingParams): BrakingMetrics {
  const mass = Math.max(400, raw.vehicleMassKg);
  const speedKmh = Math.max(5, raw.initialSpeedKmh);
  const mu = Math.max(0.15, Math.min(1.4, raw.frictionCoeff));
  const gradePct = Math.max(-25, Math.min(25, raw.roadGradePct));
  const reactionTimeSec = Math.max(0.2, Math.min(3.0, raw.reactionTimeSec));

  const g = 9.80665;
  const speedMs = speedKmh / 3.6;
  const theta = Math.atan(gradePct / 100);
  const decelerationMs2 = Math.max(0.5, g * (mu * Math.cos(theta) + Math.sin(theta)));
  const decelerationG = decelerationMs2 / g;

  const reactionDistanceM = speedMs * reactionTimeSec;
  const brakingDistanceM = Math.pow(speedMs, 2) / (2 * decelerationMs2);
  const totalStoppingDistanceM = reactionDistanceM + brakingDistanceM;
  const stoppingTimeSec = speedMs / decelerationMs2;
  const kineticEnergyKj = (0.5 * mass * Math.pow(speedMs, 2)) / 1000;
  const avgPowerKw = kineticEnergyKj / Math.max(0.1, stoppingTimeSec);
  const peakThermalPowerKw = avgPowerKw * 2;

  return {
    decelerationMs2: Number(decelerationMs2.toFixed(2)),
    decelerationG: Number(decelerationG.toFixed(2)),
    reactionDistanceM: Number(reactionDistanceM.toFixed(1)),
    brakingDistanceM: Number(brakingDistanceM.toFixed(1)),
    totalStoppingDistanceM: Number(totalStoppingDistanceM.toFixed(1)),
    stoppingTimeSec: Number(stoppingTimeSec.toFixed(2)),
    kineticEnergyKj: Number(kineticEnergyKj.toFixed(1)),
    peakThermalPowerKw: Number(peakThermalPowerKw.toFixed(1)),
  };
}

export interface WiringParams {
  systemVoltageV: number;
  loadCurrentA: number;
  oneWayLengthM: number;
  wireAreaMm2: number;
  includeGroundReturn: boolean;
}

export interface WiringMetrics {
  voltageDropV: number;
  voltageDropPct: number;
  voltageAtLoadV: number;
  powerLossW: number;
  status: 'Óptimo (≤ 3%)' | 'Aceptable (3–5%)' | 'Crítico (> 5%)';
  recommendedMinMm2: number;
  recommendedAwg: string;
}

const METRIC_TO_AWG: Array<{ mm2: number; awg: string }> = [
  { mm2: 0.5, awg: '20 AWG' },
  { mm2: 0.75, awg: '18 AWG' },
  { mm2: 1.5, awg: '16 AWG' },
  { mm2: 2.5, awg: '14 AWG' },
  { mm2: 4.0, awg: '12 AWG' },
  { mm2: 6.0, awg: '10 AWG' },
  { mm2: 10.0, awg: '8 AWG' },
  { mm2: 16.0, awg: '6 AWG' },
  { mm2: 25.0, awg: '4 AWG' },
  { mm2: 35.0, awg: '2 AWG' },
  { mm2: 50.0, awg: '1/0 AWG' },
];

export function calculateWiringDrop(raw: WiringParams): WiringMetrics {
  const vSys = Math.max(5, raw.systemVoltageV);
  const current = Math.max(0.1, raw.loadCurrentA);
  const len = Math.max(0.2, raw.oneWayLengthM);
  const area = Math.max(0.35, raw.wireAreaMm2);
  const totalLen = raw.includeGroundReturn ? len * 2 : len;

  // Copper resistivity at ~20°C = 0.0172 ohm*mm^2/m
  const resistance = (0.0172 * totalLen) / area;
  const voltageDropV = current * resistance;
  const voltageDropPct = (voltageDropV / vSys) * 100;
  const voltageAtLoadV = Math.max(0, vSys - voltageDropV);
  const powerLossW = Math.pow(current, 2) * resistance;

  let status: WiringMetrics['status'] = 'Óptimo (≤ 3%)';
  if (voltageDropPct > 5) {
    status = 'Crítico (> 5%)';
  } else if (voltageDropPct > 3) {
    status = 'Aceptable (3–5%)';
  }

  // Target <= 3% voltage drop
  const maxAllowedDropV = vSys * 0.03;
  const requiredMm2 = (current * 0.0172 * totalLen) / maxAllowedDropV;
  const matched =
    METRIC_TO_AWG.find((g) => g.mm2 >= requiredMm2) ??
    METRIC_TO_AWG[METRIC_TO_AWG.length - 1];

  return {
    voltageDropV: Number(voltageDropV.toFixed(2)),
    voltageDropPct: Number(voltageDropPct.toFixed(2)),
    voltageAtLoadV: Number(voltageAtLoadV.toFixed(2)),
    powerLossW: Number(powerLossW.toFixed(1)),
    status,
    recommendedMinMm2: matched.mm2,
    recommendedAwg: matched.awg,
  };
}

export interface BoltTorqueResult {
  pitchMm: number;
  stressAreaMm2: number;
  preloadKn: number;
  torqueNm: number;
  torqueLbFt: number;
}

const COARSE_METRIC_PITCH: Record<number, number> = {
  6: 1.0,
  8: 1.25,
  10: 1.5,
  12: 1.75,
  14: 2.0,
  16: 2.0,
  18: 2.5,
  20: 2.5,
};

const PROOF_STRESS_MPA: Record<'8.8' | '10.9' | '12.9', number> = {
  '8.8': 600,
  '10.9': 830,
  '12.9': 970,
};

export function calculateBoltTorque(
  diameterMm: number,
  propertyClass: '8.8' | '10.9' | '12.9',
  lubrication: 'seco' | 'aceite' | 'antigripante'
): BoltTorqueResult {
  const d = COARSE_METRIC_PITCH[diameterMm] ? diameterMm : 10;
  const pitchMm = COARSE_METRIC_PITCH[d];
  const stressAreaMm2 = (Math.PI / 4) * Math.pow(d - 0.9382 * pitchMm, 2);
  const proofMpa = PROOF_STRESS_MPA[propertyClass];
  const preloadN = 0.75 * stressAreaMm2 * proofMpa;

  const kFactor = lubrication === 'seco' ? 0.2 : lubrication === 'aceite' ? 0.15 : 0.12;
  const torqueNm = kFactor * (d / 1000) * preloadN;
  const torqueLbFt = torqueNm * 0.737562;

  return {
    pitchMm,
    stressAreaMm2: Number(stressAreaMm2.toFixed(1)),
    preloadKn: Number((preloadN / 1000).toFixed(1)),
    torqueNm: Number(torqueNm.toFixed(1)),
    torqueLbFt: Number(torqueLbFt.toFixed(1)),
  };
}
