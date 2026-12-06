import React, { useMemo, useState } from 'react';
import {
  calculateDrivetrainMetrics,
  calculateBrakingMetrics,
  DrivetrainParams,
  BrakingParams,
} from '../engine/calculations';
import { Youtube } from 'lucide-react';

interface DrivetrainBrakingModuleProps {
  drivetrain: DrivetrainParams;
  onChangeDrivetrain: (next: DrivetrainParams) => void;
  onOpenTutorials: (category?: string) => void;
}

export function DrivetrainBrakingModule({
  drivetrain,
  onChangeDrivetrain,
  onOpenTutorials,
}: DrivetrainBrakingModuleProps) {
  const [imgError, setImgError] = useState(false);
  const [braking, setBraking] = useState<BrakingParams>({
    vehicleMassKg: 1480,
    initialSpeedKmh: 100,
    frictionCoeff: 0.85,
    roadGradePct: 0,
    reactionTimeSec: 0.9,
  });

  const driveMetrics = useMemo(() => calculateDrivetrainMetrics(drivetrain), [drivetrain]);
  const brakeMetrics = useMemo(() => calculateBrakingMetrics(braking), [braking]);

  const updateGearRatio = (idx: number, val: number) => {
    const next = [...drivetrain.gearRatios];
    next[idx] = val;
    onChangeDrivetrain({ ...drivetrain, gearRatios: next });
  };

  // Speed vs RPM SVG Chart
  const svgW = 640;
  const svgH = 250;
  const padL = 48;
  const padR = 24;
  const padT = 20;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxSpeedAxis = Math.max(200, Math.ceil(driveMetrics.theoreticalTopSpeedKmh / 40) * 40);
  const gearColors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#0ea5e9', '#6366f1'];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Cinemática Vehicular, Relaciones de Transmisión y Dinámica de Frenado
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Transmisión, Neumáticos y Física de Frenado
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-relaxed">
              Calcula el diámetro real de rodadura, velocidad por marcha hasta corte de inyección,
              fuerza de tracción en rueda, distancia de detención y disipación térmica en discos de freno.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 text-xs font-mono tabular-nums text-slate-700 pt-2 border-t border-slate-100">
            <span>Diámetro Llanta: <strong>{driveMetrics.tireOuterDiameterMm} mm</strong></span>
            <span>Circunferencia: <strong>{driveMetrics.tireCircumferenceM} m</strong></span>
            <span>Vueltas/km: <strong>{driveMetrics.tireRevsPerKm}</strong></span>
            <span>Vel. Teórica Tope: <strong className="text-amber-700">{driveMetrics.theoreticalTopSpeedKmh} km/h</strong></span>
          </div>
        </div>
        <div className="lg:col-span-4 bg-slate-100 min-h-[180px]">
          {!imgError ? (
            <img
              src="/src/assets/images/brake_caliper_assembly_1796521568497.jpg"
              alt="Conjunto de freno de disco ventilado perforado, caliper multipistón y suspensión coilover"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-slate-500 text-sm">
              Conjunto de Freno y Suspensión
            </div>
          )}
        </div>
      </section>

      {/* Section 1: Drivetrain & Gear Ratios */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-semibold text-slate-900 pb-2 border-b border-slate-200">
            Neumático y Caja de Velocidades
          </h3>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="tire-width" className="block text-xs font-medium text-slate-700 mb-1">
                Ancho (mm)
              </label>
              <input
                id="tire-width"
                type="number"
                value={drivetrain.tireWidthMm}
                onChange={(e) => onChangeDrivetrain({ ...drivetrain, tireWidthMm: Number(e.target.value) || 205 })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="tire-aspect" className="block text-xs font-medium text-slate-700 mb-1">
                Perfil (%)
              </label>
              <input
                id="tire-aspect"
                type="number"
                value={drivetrain.tireAspectPct}
                onChange={(e) => onChangeDrivetrain({ ...drivetrain, tireAspectPct: Number(e.target.value) || 55 })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="tire-rim" className="block text-xs font-medium text-slate-700 mb-1">
                Rin (pulg)
              </label>
              <input
                id="tire-rim"
                type="number"
                value={drivetrain.rimDiameterIn}
                onChange={(e) => onChangeDrivetrain({ ...drivetrain, rimDiameterIn: Number(e.target.value) || 16 })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="final-drive" className="block text-xs font-medium text-slate-700 mb-1">
                Relación Diferencial (Final)
              </label>
              <input
                id="final-drive"
                type="number"
                step={0.05}
                value={drivetrain.finalDriveRatio}
                onChange={(e) => onChangeDrivetrain({ ...drivetrain, finalDriveRatio: Number(e.target.value) || 3.9 })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="drive-rpm" className="block text-xs font-medium text-slate-700 mb-1">
                RPM Máximas Corte
              </label>
              <input
                id="drive-rpm"
                type="number"
                step={100}
                value={drivetrain.maxRpm}
                onChange={(e) => onChangeDrivetrain({ ...drivetrain, maxRpm: Number(e.target.value) || 6500 })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-slate-700 mb-2">Relaciones por Marcha</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {drivetrain.gearRatios.map((ratio, idx) => (
                <div key={idx}>
                  <label htmlFor={`gear-${idx}`} className="block text-[11px] font-mono text-slate-500 mb-1">
                    {idx + 1}ª
                  </label>
                  <input
                    id={`gear-${idx}`}
                    type="number"
                    step={0.02}
                    value={ratio}
                    onChange={(e) => updateGearRatio(idx, Number(e.target.value) || 1.0)}
                    className="w-full px-2 py-1.5 text-xs font-mono tabular-nums border border-slate-300 rounded-md"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Speed Chart + Table */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">
              Mapa de Velocidad vs RPM por Marcha
            </h3>
            <span className="text-xs font-mono text-slate-500 tabular-nums">
              Par entrada: {drivetrain.engineTorqueNm} Nm · Eficiencia: {drivetrain.drivetrainEfficiencyPct}%
            </span>
          </div>

          {/* Dark Chart Canvas */}
          <div className="bg-slate-950 rounded-lg p-3 overflow-x-auto">
            <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full h-auto min-w-[440px]" role="img" aria-label="Curvas de velocidad contra RPM por marcha">
              {[0, 0.25, 0.5, 0.75, 1].map((f) => {
                const y = padT + plotH * (1 - f);
                return (
                  <g key={f}>
                    <line x1={padL} y1={y} x2={svgW - padR} y2={y} stroke="#1e293b" strokeWidth="1" />
                    <text x={padL - 8} y={y + 4} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                      {Math.round(maxSpeedAxis * f)}
                    </text>
                  </g>
                );
              })}
              <text x={padL - 8} y={13} textAnchor="end" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                km/h
              </text>

              {[1000, Math.round(drivetrain.maxRpm * 0.5), drivetrain.maxRpm].map((rpm) => {
                const x = padL + ((rpm - 1000) / Math.max(1, drivetrain.maxRpm - 1000)) * plotW;
                return (
                  <text key={rpm} x={x} y={svgH - 10} textAnchor="middle" fill="#94a3b8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                    {rpm} RPM
                  </text>
                );
              })}

              {driveMetrics.gears.map((g, idx) => {
                const yStart = padT + plotH - ((g.speedAtRedlineKmh * (1000 / drivetrain.maxRpm)) / maxSpeedAxis) * plotH;
                const yEnd = padT + plotH - (g.speedAtRedlineKmh / maxSpeedAxis) * plotH;
                const color = gearColors[idx % gearColors.length];
                return (
                  <g key={g.gearNumber}>
                    <line
                      x1={padL}
                      y1={yStart}
                      x2={svgW - padR}
                      y2={yEnd}
                      stroke={color}
                      strokeWidth="2.5"
                    />
                    <text
                      x={svgW - padR - 4}
                      y={yEnd - 5}
                      textAnchor="end"
                      fill={color}
                      fontSize="10"
                      fontWeight="600"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {g.gearNumber}ª ({g.speedAtRedlineKmh} km/h)
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Marcha</th>
                  <th className="py-2 px-3 font-medium text-right">Relación</th>
                  <th className="py-2 px-3 font-medium text-right">2,500 RPM</th>
                  <th className="py-2 px-3 font-medium text-right">Al Corte</th>
                  <th className="py-2 px-3 font-medium text-right">Par Rueda</th>
                  <th className="py-2 pl-3 font-medium text-right">Caída RPM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono tabular-nums">
                {driveMetrics.gears.map((g) => (
                  <tr key={g.gearNumber} className="hover:bg-slate-50">
                    <td className="py-2 pr-3 font-semibold text-slate-900">{g.gearNumber}ª Velocidad</td>
                    <td className="py-2 px-3 text-right text-slate-700">{g.ratio}:1</td>
                    <td className="py-2 px-3 text-right text-slate-700">{g.speedAtCruiseKmh} km/h</td>
                    <td className="py-2 px-3 text-right font-semibold text-amber-700">{g.speedAtRedlineKmh} km/h</td>
                    <td className="py-2 px-3 text-right text-slate-700">{g.wheelTorqueNm} Nm</td>
                    <td className="py-2 pl-3 text-right text-slate-500">
                      {g.rpmDropAfterShift !== null ? `-${g.rpmDropAfterShift}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      {/* Section 2: Braking Dynamics */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-200">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Ingeniería de Frenado, Distancia de Detención y Carga Térmica
            </h3>
            <p className="text-xs text-slate-500">
              Análisis dinámico considerando masa, pendiente de vía y coeficiente de fricción neumático-asfalto
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenTutorials('Frenos y Suspensión')}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-700 hover:text-amber-800"
          >
            <Youtube className="w-4 h-4" />
            <span>Ver tutoriales de frenos y suspensión</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="brake-mass" className="block text-xs font-medium text-slate-700 mb-1">
                Masa del Vehículo (kg)
              </label>
              <input
                id="brake-mass"
                type="number"
                step={20}
                value={braking.vehicleMassKg}
                onChange={(e) => setBraking({ ...braking, vehicleMassKg: Number(e.target.value) || 1200 })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="brake-speed" className="block text-xs font-medium text-slate-700 mb-1">
                Velocidad Inicial (km/h)
              </label>
              <input
                id="brake-speed"
                type="number"
                step={5}
                value={braking.initialSpeedKmh}
                onChange={(e) => setBraking({ ...braking, initialSpeedKmh: Number(e.target.value) || 80 })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="brake-surface" className="block text-xs font-medium text-slate-700 mb-1">
                Superficie / Adherencia (μ)
              </label>
              <select
                id="brake-surface"
                value={braking.frictionCoeff}
                onChange={(e) => setBraking({ ...braking, frictionCoeff: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value={1.05}>Neumático Deportivo / Asfalto Seco (μ = 1.05)</option>
                <option value={0.85}>Asfalto Seco Estándar (μ = 0.85)</option>
                <option value={0.55}>Asfalto Mojado (μ = 0.55)</option>
                <option value={0.30}>Grava / Tierra Suelta (μ = 0.30)</option>
              </select>
            </div>

            <div>
              <label htmlFor="brake-grade" className="block text-xs font-medium text-slate-700 mb-1">
                Pendiente (%) [- bajada / + subida]
              </label>
              <input
                id="brake-grade"
                type="number"
                min={-20}
                max={20}
                step={1}
                value={braking.roadGradePct}
                onChange={(e) => setBraking({ ...braking, roadGradePct: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">Distancia Frenado</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {brakeMetrics.brakingDistanceM} m
              </p>
              <p className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
                + {brakeMetrics.reactionDistanceM} m reacción
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">Detención Total</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-amber-700">
                {brakeMetrics.totalStoppingDistanceM} m
              </p>
              <p className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
                Tiempo: {brakeMetrics.stoppingTimeSec} s
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">Desaceleración</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
                {brakeMetrics.decelerationMs2} m/s²
              </p>
              <p className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
                {brakeMetrics.decelerationG} G
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200">
              <p className="text-xs text-slate-500">Energía Disipada</p>
              <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-rose-700">
                {brakeMetrics.kineticEnergyKj} kJ
              </p>
              <p className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
                Pico: {brakeMetrics.peakThermalPowerKw} kW
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
