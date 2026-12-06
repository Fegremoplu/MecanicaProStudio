import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateEngineMetrics,
  calculateDrivetrainMetrics,
  calculateBrakingMetrics,
  calculateWiringDrop,
  calculateBoltTorque,
} from './calculations';

test('calculateEngineMetrics computes accurate 2.0L 4-cylinder displacement and compression ratio', () => {
  const res = calculateEngineMetrics({
    boreMm: 86,
    strokeMm: 86,
    cylinders: 4,
    chamberVolumeCc: 46,
    gasketThicknessMm: 1.0,
    gasketBoreMm: 87,
    deckClearanceMm: 0.4,
    pistonDishCc: 0,
    redlineRpm: 7200,
    volumetricEfficiencyPct: 95,
    boostBar: 0,
    fuelType: 'gasolina',
  });

  // pi * 4.3^2 * 8.6 * 4 = 1998.2 cc -> 1998 cc / 2.00 L
  assert.ok(res.totalDisplacementCc >= 1995 && res.totalDisplacementCc <= 2002);
  assert.equal(res.totalDisplacementL, 2.0);
  assert.equal(res.architectureType, 'Cuadrado (Equilibrado)');
  assert.ok(res.compressionRatio > 9.5 && res.compressionRatio < 11.5);
  assert.ok(res.meanPistonSpeedMs > 20 && res.meanPistonSpeedMs < 21.5);
  assert.ok(res.dynoCurve.length >= 10);
  assert.ok(res.peakPowerHp > 140 && res.peakPowerHp < 230);
});

test('calculateEngineMetrics scales torque and power with forced induction boost', () => {
  const na = calculateEngineMetrics({
    boreMm: 82.5,
    strokeMm: 92.8,
    cylinders: 4,
    chamberVolumeCc: 48,
    gasketThicknessMm: 1.1,
    gasketBoreMm: 83.5,
    deckClearanceMm: 0.5,
    pistonDishCc: 4,
    redlineRpm: 6800,
    volumetricEfficiencyPct: 92,
    boostBar: 0,
    fuelType: 'gasolina',
  });

  const turbo = calculateEngineMetrics({
    boreMm: 82.5,
    strokeMm: 92.8,
    cylinders: 4,
    chamberVolumeCc: 48,
    gasketThicknessMm: 1.1,
    gasketBoreMm: 83.5,
    deckClearanceMm: 0.5,
    pistonDishCc: 4,
    redlineRpm: 6800,
    volumetricEfficiencyPct: 92,
    boostBar: 1.1,
    fuelType: 'gasolina',
  });

  assert.equal(na.architectureType, 'Carrera Larga (Alto Par)');
  assert.ok(turbo.peakTorqueNm > na.peakTorqueNm * 1.6);
  assert.ok(turbo.peakPowerHp > na.peakPowerHp * 1.6);
});

test('calculateDrivetrainMetrics computes tire geometry and gear speeds accurately', () => {
  const res = calculateDrivetrainMetrics({
    tireWidthMm: 225,
    tireAspectPct: 45,
    rimDiameterIn: 17,
    finalDriveRatio: 3.9,
    gearRatios: [3.62, 2.18, 1.54, 1.15, 0.9, 0.74],
    maxRpm: 6800,
    engineTorqueNm: 320,
    drivetrainEfficiencyPct: 88,
  });

  // 225*0.45*2 + 17*25.4 = 202.5 + 431.8 = 634.3 mm
  assert.equal(res.tireOuterDiameterMm, 634.3);
  assert.equal(res.gears.length, 6);
  assert.ok(res.gears[0].speedAtRedlineKmh < res.gears[5].speedAtRedlineKmh);
  assert.ok(res.gears[0].wheelTorqueNm > res.gears[5].wheelTorqueNm);
  assert.ok(res.gears[0].rpmDropAfterShift !== null && res.gears[0].rpmDropAfterShift > 2000);
  assert.equal(res.gears[5].rpmDropAfterShift, null);
});

test('calculateBrakingMetrics computes downhill vs flat braking distances correctly', () => {
  const flat = calculateBrakingMetrics({
    vehicleMassKg: 1500,
    initialSpeedKmh: 100,
    frictionCoeff: 0.85,
    roadGradePct: 0,
    reactionTimeSec: 1.0,
  });

  const downhill = calculateBrakingMetrics({
    vehicleMassKg: 1500,
    initialSpeedKmh: 100,
    frictionCoeff: 0.85,
    roadGradePct: -10,
    reactionTimeSec: 1.0,
  });

  assert.ok(flat.brakingDistanceM > 40 && flat.brakingDistanceM < 55);
  assert.ok(downhill.brakingDistanceM > flat.brakingDistanceM);
  assert.ok(flat.kineticEnergyKj > 570 && flat.kineticEnergyKj < 590);
});

test('calculateWiringDrop flags critical voltage drop on undersized 12V wiring', () => {
  const badWire = calculateWiringDrop({
    systemVoltageV: 12,
    loadCurrentA: 30,
    oneWayLengthM: 4,
    wireAreaMm2: 1.5,
    includeGroundReturn: true,
  });

  const goodWire = calculateWiringDrop({
    systemVoltageV: 12,
    loadCurrentA: 30,
    oneWayLengthM: 4,
    wireAreaMm2: 16,
    includeGroundReturn: true,
  });

  assert.equal(badWire.status, 'Crítico (> 5%)');
  assert.equal(goodWire.status, 'Óptimo (≤ 3%)');
  assert.ok(badWire.recommendedMinMm2 >= 10);
});

test('calculateBoltTorque computes higher torque for Class 12.9 dry vs Class 8.8 oiled', () => {
  const high = calculateBoltTorque(12, '12.9', 'seco');
  const low = calculateBoltTorque(12, '8.8', 'aceite');

  assert.ok(high.torqueNm > low.torqueNm * 1.8);
  assert.equal(high.pitchMm, 1.75);
});
