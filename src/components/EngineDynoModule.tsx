import React, { useMemo, useState } from 'react';
import { calculateEngineMetrics, EngineParams } from '../engine/calculations';
import { ENGINE_PRESETS } from '../data/workshopSpecsData';
import { Youtube, Bot } from 'lucide-react';

interface EngineDynoModuleProps {
  engineParams: EngineParams;
  onChangeEngineParams: (next: EngineParams) => void;
  onApplyPreset: (presetId: string) => void;
  onOpenTutorials: (categoryFilter?: string) => void;
  onConsultAgent?: () => void;
}

export function EngineDynoModule({
  engineParams,
  onChangeEngineParams,
  onApplyPreset,
  onOpenTutorials,
  onConsultAgent,
}: EngineDynoModuleProps) {
  const [imgError, setImgError] = useState(false);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const metrics = useMemo(() => calculateEngineMetrics(engineParams), [engineParams]);

  const updateField = <K extends keyof EngineParams>(key: K, value: EngineParams[K]) => {
    onChangeEngineParams({ ...engineParams, [key]: value });
  };

  // SVG Chart dimensions
  const chartW = 720;
  const chartH = 300;
  const padL = 54;
  const padR = 54;
  const padT = 24;
  const padB = 38;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;

  const curve = metrics.dynoCurve;
  const minRpm = curve[0]?.rpm ?? 1000;
  const maxRpm = curve[curve.length - 1]?.rpm ?? 7000;
  const maxTorque = Math.max(100, Math.ceil((metrics.peakTorqueNm * 1.15) / 50) * 50);
  const maxPower = Math.max(100, Math.ceil((metrics.peakPowerHp * 1.15) / 50) * 50);

  const mapX = (rpm: number) =>
    padL + ((rpm - minRpm) / Math.max(1, maxRpm - minRpm)) * plotW;
  const mapYTorque = (t: number) => padT + plotH - (t / maxTorque) * plotH;
  const mapYPower = (p: number) => padT + plotH - (p / maxPower) * plotH;

  const torquePath = curve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.rpm).toFixed(1)} ${mapYTorque(pt.torqueNm).toFixed(1)}`)
    .join(' ');
  const powerPath = curve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${mapX(pt.rpm).toFixed(1)} ${mapYPower(pt.powerHp).toFixed(1)}`)
    .join(' ');

  const activePoint = hoverIndex !== null && curve[hoverIndex] ? curve[hoverIndex] : curve[Math.floor(curve.length * 0.7)] ?? curve[0];

  const stressColorClass =
    metrics.pistonStressLevel === 'Límite Crítico / Competición'
      ? 'text-rose-700'
      : metrics.pistonStressLevel === 'Alto Rendimiento'
      ? 'text-amber-700'
      : 'text-emerald-700';

  return (
    <div className="space-y-6">
      {/* Hero Banner Split */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-7 p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Termodinámica y Geometría de Combustión Interna
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Banco de Ingeniería de Motores y Dinamómetro
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-relaxed">
              Calcula cilindrada real, relación de compresión estática, velocidad media del pistón,
              eficiencia del ciclo Otto y curvas de par y potencia con corrección por presión de turbo.
            </p>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-500">
              Cargar configuración de motor de referencia:
            </span>
            <div className="flex flex-wrap gap-2">
              {ENGINE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onApplyPreset(preset.id)}
                  className="px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-900 hover:text-white hover:border-slate-900 text-slate-800 transition-colors whitespace-nowrap"
                >
                  {preset.name.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-slate-900 relative min-h-[200px]">
          {!imgError ? (
            <img
              src="/src/assets/images/engine_technical_cutaway_1796521566456.jpg"
              alt="Corte técnico CAD de motor de cuatro cilindros DOHC turbocargado"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-slate-300 text-sm">
              Diagrama técnico de bloque DOHC 4 cilindros
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent p-4">
            <p className="text-xs font-mono text-slate-200 tabular-nums">
              {metrics.totalDisplacementL.toFixed(2)} L · {engineParams.cylinders} Cil · CR {metrics.compressionRatio}:1
            </p>
          </div>
        </div>
      </section>

      {/* Primary KPI Strip */}
      <section aria-label="Resultados clave del motor" className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Cilindrada Total</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.totalDisplacementCc.toLocaleString('es-MX')}
            <span className="text-xs font-normal text-slate-500 ml-1">cc</span>
          </p>
          <p className="mt-1 text-xs font-mono text-slate-600 tabular-nums">
            {metrics.totalDisplacementL.toFixed(2)} L ({metrics.singleCylinderCc} cc/cil)
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Relación de Compresión</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.compressionRatio}:1
          </p>
          <p className="mt-1 text-xs font-mono text-slate-600 tabular-nums">
            η Otto ideal: {metrics.ottoThermalEfficiencyPct}%
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Potencia Máxima</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-amber-700">
            {metrics.peakPowerHp}
            <span className="text-xs font-normal text-slate-500 ml-1">HP</span>
          </p>
          <p className="mt-1 text-xs font-mono text-slate-600 tabular-nums">
            {metrics.peakPowerKw} kW @ {metrics.peakPowerRpm} RPM
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Par Motor Máximo</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-sky-700">
            {metrics.peakTorqueNm}
            <span className="text-xs font-normal text-slate-500 ml-1">Nm</span>
          </p>
          <p className="mt-1 text-xs font-mono text-slate-600 tabular-nums">
            {metrics.peakTorqueLbFt} lb-ft @ {metrics.peakTorqueRpm} RPM
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">Velocidad Media Pistón</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.meanPistonSpeedMs}
            <span className="text-xs font-normal text-slate-500 ml-1">m/s</span>
          </p>
          <p className={`mt-1 text-xs font-medium ${stressColorClass}`}>
            {metrics.pistonStressLevel}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <p className="text-xs text-slate-500">BMEP y Flujo Másico</p>
          <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-slate-900">
            {metrics.peakBmepBar}
            <span className="text-xs font-normal text-slate-500 ml-1">bar</span>
          </p>
          <p className="mt-1 text-xs font-mono text-slate-600 tabular-nums">
            MAF est.: {metrics.estimatedAirflowGs} g/s
          </p>
        </div>
      </section>

      {/* Main Split: Parameter Inputs + Interactive SVG Dyno */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Parameter Controls */}
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">Parámetros Geométricos y Carga</h3>
            <span className="text-xs text-slate-500">{metrics.architectureType}</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="bore-mm" className="block text-xs font-medium text-slate-700 mb-1">
                Diámetro Pistón / Bore (mm)
              </label>
              <input
                id="bore-mm"
                type="number"
                min={40}
                max={140}
                step={0.5}
                value={engineParams.boreMm}
                onChange={(e) => updateField('boreMm', Number(e.target.value) || 80)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label htmlFor="stroke-mm" className="block text-xs font-medium text-slate-700 mb-1">
                Carrera / Stroke (mm)
              </label>
              <input
                id="stroke-mm"
                type="number"
                min={40}
                max={150}
                step={0.5}
                value={engineParams.strokeMm}
                onChange={(e) => updateField('strokeMm', Number(e.target.value) || 80)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label htmlFor="cylinders-count" className="block text-xs font-medium text-slate-700 mb-1">
                Número de Cilindros
              </label>
              <select
                id="cylinders-count"
                value={engineParams.cylinders}
                onChange={(e) => updateField('cylinders', Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-amber-600"
              >
                {[1, 2, 3, 4, 5, 6, 8, 10, 12].map((c) => (
                  <option key={c} value={c}>
                    {c} {c === 1 ? 'Cilindro' : 'Cilindros'}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="fuel-type" className="block text-xs font-medium text-slate-700 mb-1">
                Combustible / Ciclo
              </label>
              <select
                id="fuel-type"
                value={engineParams.fuelType}
                onChange={(e) => updateField('fuelType', e.target.value as EngineParams['fuelType'])}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:border-amber-600"
              >
                <option value="gasolina">Gasolina (Ciclo Otto)</option>
                <option value="e85">Etanol E85 (Alto Octanaje)</option>
                <option value="diesel">Diésel Common-Rail</option>
              </select>
            </div>

            <div>
              <label htmlFor="chamber-cc" className="block text-xs font-medium text-slate-700 mb-1">
                Cámara de Culata (cc)
              </label>
              <input
                id="chamber-cc"
                type="number"
                min={10}
                max={120}
                step={0.5}
                value={engineParams.chamberVolumeCc}
                onChange={(e) => updateField('chamberVolumeCc', Number(e.target.value) || 40)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label htmlFor="gasket-mm" className="block text-xs font-medium text-slate-700 mb-1">
                Espesor Empaque Culata (mm)
              </label>
              <input
                id="gasket-mm"
                type="number"
                min={0.4}
                max={3.0}
                step={0.05}
                value={engineParams.gasketThicknessMm}
                onChange={(e) => updateField('gasketThicknessMm', Number(e.target.value) || 1.0)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label htmlFor="piston-dish" className="block text-xs font-medium text-slate-700 mb-1">
                Cavidad Pistón / Dish (+) o Domo (-) cc
              </label>
              <input
                id="piston-dish"
                type="number"
                min={-15}
                max={45}
                step={0.5}
                value={engineParams.pistonDishCc}
                onChange={(e) => updateField('pistonDishCc', Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>

            <div>
              <label htmlFor="redline-rpm" className="block text-xs font-medium text-slate-700 mb-1">
                Límite de Giro / Redline (RPM)
              </label>
              <input
                id="redline-rpm"
                type="number"
                min={3000}
                max={12000}
                step={100}
                value={engineParams.redlineRpm}
                onChange={(e) => updateField('redlineRpm', Number(e.target.value) || 6500)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>
          </div>

          {/* Fine Sliders */}
          <div className="space-y-4 pt-2 border-t border-slate-200">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="boost-slider" className="font-medium text-slate-700">
                  Presión de Sobrealimentación (Boost)
                </label>
                <span className="font-mono tabular-nums text-slate-900 font-semibold">
                  {engineParams.boostBar.toFixed(2)} bar ({(engineParams.boostBar * 14.5038).toFixed(1)} psi)
                </span>
              </div>
              <input
                id="boost-slider"
                type="range"
                min={0}
                max={2.6}
                step={0.05}
                value={engineParams.boostBar}
                onChange={(e) => updateField('boostBar', Number(e.target.value))}
                className="w-full accent-amber-600"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <label htmlFor="ve-slider" className="font-medium text-slate-700">
                  Eficiencia Volumétrica Pico (VE %)
                </label>
                <span className="font-mono tabular-nums text-slate-900 font-semibold">
                  {engineParams.volumetricEfficiencyPct}%
                </span>
              </div>
              <input
                id="ve-slider"
                type="range"
                min={65}
                max={120}
                step={1}
                value={engineParams.volumetricEfficiencyPct}
                onChange={(e) => updateField('volumetricEfficiencyPct', Number(e.target.value))}
                className="w-full accent-amber-600"
              />
            </div>
          </div>
        </section>

        {/* Interactive Dyno Chart Viewport */}
        <section className="xl:col-span-7 bg-slate-950 text-slate-100 border border-slate-800 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-800">
            <div>
              <h3 className="text-base font-semibold text-white">
                Curva de Dinamómetro (Par vs Potencia)
              </h3>
              <p className="text-xs text-slate-400">
                Desliza el cursor sobre la gráfica para inspeccionar telemetría por RPM
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="flex items-center gap-1.5 text-amber-400">
                <span className="w-3 h-0.5 bg-amber-400 inline-block" aria-hidden="true" />
                Potencia (HP)
              </span>
              <span className="flex items-center gap-1.5 text-sky-400">
                <span className="w-3 h-0.5 bg-sky-400 inline-block" aria-hidden="true" />
                Par Motor (Nm)
              </span>
            </div>
          </div>

          {/* Live Crosshair Readout Bar */}
          {activePoint && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-900 border border-slate-800 rounded-lg p-3 text-xs font-mono tabular-nums">
              <div>
                <span className="text-slate-400 block">Régimen</span>
                <span className="text-white text-sm font-semibold">{activePoint.rpm} RPM</span>
              </div>
              <div>
                <span className="text-slate-400 block">Potencia</span>
                <span className="text-amber-400 text-sm font-semibold">
                  {activePoint.powerHp} HP / {activePoint.powerKw} kW
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Par Motor</span>
                <span className="text-sky-400 text-sm font-semibold">
                  {activePoint.torqueNm} Nm ({activePoint.torqueLbFt} lb-ft)
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">BMEP</span>
                <span className="text-emerald-400 text-sm font-semibold">{activePoint.bmepBar} bar</span>
              </div>
            </div>
          )}

          {/* Dual Axis SVG Chart */}
          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-auto min-w-[480px] select-none cursor-crosshair"
              role="img"
              aria-label="Gráfica de curva de par motor y potencia en dinamómetro"
              onMouseLeave={() => setHoverIndex(null)}
            >
              {/* Horizontal Grid Lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                const y = padT + plotH * (1 - frac);
                return (
                  <g key={frac}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="#1e293b"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 8}
                      y={y + 4}
                      textAnchor="end"
                      fill="#38bdf8"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {Math.round(maxTorque * frac)}
                    </text>
                    <text
                      x={chartW - padR + 8}
                      y={y + 4}
                      textAnchor="start"
                      fill="#fbbf24"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {Math.round(maxPower * frac)}
                    </text>
                  </g>
                );
              })}

              {/* Axis titles */}
              <text x={padL - 8} y={14} textAnchor="end" fill="#38bdf8" fontSize="10" fontFamily="JetBrains Mono, monospace">
                Nm
              </text>
              <text x={chartW - padR + 8} y={14} textAnchor="start" fill="#fbbf24" fontSize="10" fontFamily="JetBrains Mono, monospace">
                HP
              </text>

              {/* X axis labels */}
              {curve
                .filter((_, idx) => idx % Math.max(1, Math.floor(curve.length / 6)) === 0 || idx === curve.length - 1)
                .map((pt) => (
                  <text
                    key={pt.rpm}
                    x={mapX(pt.rpm)}
                    y={chartH - 12}
                    textAnchor="middle"
                    fill="#94a3b8"
                    fontSize="10"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {pt.rpm}
                  </text>
                ))}

              {/* Torque & Power Curves */}
              <path d={torquePath} fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinejoin="round" />
              <path d={powerPath} fill="none" stroke="#fbbf24" strokeWidth="2.5" strokeLinejoin="round" />

              {/* Crosshair */}
              {activePoint && (
                <g>
                  <line
                    x1={mapX(activePoint.rpm)}
                    y1={padT}
                    x2={mapX(activePoint.rpm)}
                    y2={padT + plotH}
                    stroke="#475569"
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <circle
                    cx={mapX(activePoint.rpm)}
                    cy={mapYTorque(activePoint.torqueNm)}
                    r="4.5"
                    fill="#38bdf8"
                    stroke="#0f172a"
                    strokeWidth="2"
                  />
                  <circle
                    cx={mapX(activePoint.rpm)}
                    cy={mapYPower(activePoint.powerHp)}
                    r="4.5"
                    fill="#fbbf24"
                    stroke="#0f172a"
                    strokeWidth="2"
                  />
                </g>
              )}

              {/* Hover Hit Strips */}
              {curve.map((pt, idx) => {
                const segW = plotW / Math.max(1, curve.length);
                return (
                  <rect
                    key={pt.rpm}
                    x={mapX(pt.rpm) - segW / 2}
                    y={padT}
                    width={segW}
                    height={plotH}
                    fill="transparent"
                    onMouseEnter={() => setHoverIndex(idx)}
                  />
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800 text-xs text-slate-400">
            <span>
              Relación Diámetro/Carrera: <strong className="text-slate-200 font-mono">{metrics.boreStrokeRatio}</strong> · Vol. Cámara Total: <strong className="text-slate-200 font-mono">{metrics.clearanceVolumeCc} cc</strong>
            </span>
            <div className="flex flex-wrap items-center gap-4">
              {onConsultAgent && (
                <button
                  type="button"
                  onClick={onConsultAgent}
                  className="inline-flex items-center gap-1.5 text-sky-400 hover:text-sky-300 font-medium transition-colors whitespace-nowrap"
                >
                  <Bot className="w-4 h-4 shrink-0" />
                  <span>Evaluar motor con Agente IA</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => onOpenTutorials('Ingeniería Termodinámica')}
                className="inline-flex items-center gap-1.5 text-amber-400 hover:text-amber-300 font-medium transition-colors whitespace-nowrap"
              >
                <Youtube className="w-4 h-4 shrink-0" />
                <span>Ver tutoriales de termodinámica y distribución</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
