import React, { useMemo, useState } from 'react';
import { calculateBoltTorque } from '../engine/calculations';
import {
  TORQUE_SEQUENCES,
  FLUID_SPECS,
  MAINTENANCE_SCHEDULE,
} from '../data/workshopSpecsData';
import { Youtube } from 'lucide-react';

interface WorkshopSpecsModuleProps {
  onOpenTutorials: (category?: string) => void;
}

export function WorkshopSpecsModule({ onOpenTutorials }: WorkshopSpecsModuleProps) {
  const [diameterMm, setDiameterMm] = useState<number>(10);
  const [propertyClass, setPropertyClass] = useState<'8.8' | '10.9' | '12.9'>('10.9');
  const [lubrication, setLubrication] = useState<'seco' | 'aceite' | 'antigripante'>('aceite');

  const [selectedSeqId, setSelectedSeqId] = useState<string>(TORQUE_SEQUENCES[0].id);
  const [activeBoltStep, setActiveBoltStep] = useState<number>(1);
  const [selectedKm, setSelectedKm] = useState<number>(60000);

  const torqueResult = useMemo(
    () => calculateBoltTorque(diameterMm, propertyClass, lubrication),
    [diameterMm, propertyClass, lubrication]
  );

  const activeSequence =
    TORQUE_SEQUENCES.find((s) => s.id === selectedSeqId) ?? TORQUE_SEQUENCES[0];

  const activeMaintenance =
    MAINTENANCE_SCHEDULE.find((m) => m.km === selectedKm) ?? MAINTENANCE_SCHEDULE[0];

  return (
    <div className="space-y-6">
      {/* Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Ingeniería de Sujeción ISO 898-1, Secuencias de Apriete y Lubricación
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">
            Pares de Apriete, Secuencias de Culata y Fluidos
          </h2>
        </div>
        <button
          type="button"
          onClick={() => onOpenTutorials('Motor y Distribución')}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 self-start md:self-auto"
        >
          <Youtube className="w-4 h-4 text-rose-400" />
          <span>Ver tutoriales de torque y distribución</span>
        </button>
      </section>

      {/* Bolt Torque Calculator + Sequence Diagram */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
          <div className="pb-2 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">
              Calculadora de Torque para Pernos Métricos
            </h3>
            <p className="text-xs text-slate-500">
              Cálculo al 75% de carga de prueba con factor de fricción K
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="bolt-diam" className="block text-xs font-medium text-slate-700 mb-1">
                Diámetro Rosca
              </label>
              <select
                id="bolt-diam"
                value={diameterMm}
                onChange={(e) => setDiameterMm(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white"
              >
                {[6, 8, 10, 12, 14, 16, 18, 20].map((d) => (
                  <option key={d} value={d}>
                    M{d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="bolt-class" className="block text-xs font-medium text-slate-700 mb-1">
                Grado / Clase
              </label>
              <select
                id="bolt-class"
                value={propertyClass}
                onChange={(e) => setPropertyClass(e.target.value as '8.8' | '10.9' | '12.9')}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white"
              >
                <option value="8.8">Clase 8.8</option>
                <option value="10.9">Clase 10.9</option>
                <option value="12.9">Clase 12.9</option>
              </select>
            </div>

            <div>
              <label htmlFor="bolt-lub" className="block text-xs font-medium text-slate-700 mb-1">
                Condición Rosca
              </label>
              <select
                id="bolt-lub"
                value={lubrication}
                onChange={(e) => setLubrication(e.target.value as 'seco' | 'aceite' | 'antigripante')}
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
              >
                <option value="seco">Seco (K=0.20)</option>
                <option value="aceite">Aceitado (K=0.15)</option>
                <option value="antigripante">Moly (K=0.12)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="p-4 rounded-lg bg-slate-950 text-white">
              <span className="text-xs text-slate-400 block">Torque Recomendado</span>
              <span className="mt-1 text-3xl font-bold font-mono tabular-nums text-amber-400 block">
                {torqueResult.torqueNm} Nm
              </span>
              <span className="text-xs font-mono text-slate-300 tabular-nums">
                {torqueResult.torqueLbFt} lb-ft
              </span>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 text-xs font-mono tabular-nums">
              <div className="flex justify-between">
                <span className="text-slate-500">Paso grueso:</span>
                <span className="text-slate-900 font-semibold">{torqueResult.pitchMm} mm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Área esfuerzo:</span>
                <span className="text-slate-900 font-semibold">{torqueResult.stressAreaMm2} mm²</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Precarga axial:</span>
                <span className="text-slate-900 font-semibold">{torqueResult.preloadKn} kN</span>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Sequence Visualizer */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                Visualizador de Secuencia de Apriete
              </h3>
              <p className="text-xs text-slate-500">{activeSequence.subtitle}</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {TORQUE_SEQUENCES.map((seq) => (
                <button
                  key={seq.id}
                  type="button"
                  onClick={() => {
                    setSelectedSeqId(seq.id);
                    setActiveBoltStep(1);
                  }}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                    selectedSeqId === seq.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {seq.name.split(' (')[0]}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            <div className="md:col-span-7 bg-slate-950 rounded-lg p-4">
              <svg
                viewBox={activeSequence.viewBox}
                className="w-full h-auto max-h-[210px]"
                role="img"
                aria-label={`Diagrama interactivo de secuencia para ${activeSequence.name}`}
              >
                {/* Outline of head or hub */}
                {activeSequence.id === 'rueda_5_birlos' ? (
                  <circle cx="130" cy="110" r="94" fill="#0f172a" stroke="#334155" strokeWidth="2" />
                ) : (
                  <rect
                    x="18"
                    y="18"
                    width={activeSequence.id === 'culata_4l' ? 384 : 324}
                    height="144"
                    rx="10"
                    fill="#0f172a"
                    stroke="#334155"
                    strokeWidth="2"
                  />
                )}

                {/* Connecting sequence path */}
                <polyline
                  fill="none"
                  stroke="#475569"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  points={[...activeSequence.bolts]
                    .sort((a, b) => a.step - b.step)
                    .map((b) => `${b.x},${b.y}`)
                    .join(' ')}
                />

                {activeSequence.bolts.map((bolt) => {
                  const isCurrent = bolt.step === activeBoltStep;
                  const isDone = bolt.step < activeBoltStep;
                  return (
                    <g
                      key={bolt.step}
                      onClick={() => setActiveBoltStep(bolt.step)}
                      className="cursor-pointer"
                    >
                      <circle
                        cx={bolt.x}
                        cy={bolt.y}
                        r={isCurrent ? 18 : 15}
                        fill={isCurrent ? '#d97706' : isDone ? '#059669' : '#1e293b'}
                        stroke={isCurrent ? '#fde68a' : '#64748b'}
                        strokeWidth="2"
                      />
                      <text
                        x={bolt.x}
                        y={bolt.y + 4}
                        textAnchor="middle"
                        fill="#ffffff"
                        fontSize="12"
                        fontWeight="700"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {bolt.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300 font-mono">
                <span className="whitespace-nowrap">Perno #{activeBoltStep} / {activeSequence.bolts.length}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setActiveBoltStep((s) => Math.max(1, s - 1))}
                    className="px-2.5 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-white whitespace-nowrap shrink-0"
                  >
                    Anterior
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActiveBoltStep((s) => (s >= activeSequence.bolts.length ? 1 : s + 1))
                    }
                    className="px-3 py-1.5 rounded bg-amber-600 hover:bg-amber-700 text-white whitespace-nowrap shrink-0"
                  >
                    Siguiente
                  </button>
                </div>
              </div>
            </div>

            <div className="md:col-span-5 space-y-2.5">
              <h4 className="text-xs font-semibold text-slate-900">Etapas de Apriete</h4>
              <ul className="space-y-1.5 text-xs text-slate-700">
                {activeSequence.stages.map((st, idx) => (
                  <li key={idx} className="leading-relaxed">
                    {st}
                  </li>
                ))}
              </ul>
              <p className="pt-2 border-t border-slate-200 text-xs text-slate-500 leading-relaxed">
                {activeSequence.notes}
              </p>
            </div>
          </div>
        </section>
      </div>

      {/* Fluids & Preventive Maintenance */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-3">
          <h3 className="text-base font-semibold text-slate-900 pb-2 border-b border-slate-200">
            Matriz Técnica de Lubricantes y Fluidos Automotrices
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-3 font-medium">Sistema</th>
                  <th className="py-2 px-3 font-medium">Viscosidad / Tipo</th>
                  <th className="py-2 px-3 font-medium">Norma</th>
                  <th className="py-2 pl-3 font-medium text-right">Intervalo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {FLUID_SPECS.map((f) => (
                  <tr key={f.system} className="hover:bg-slate-50 align-top">
                    <td className="py-2.5 pr-3 font-semibold text-slate-900">
                      {f.system}
                      <span className="block font-normal text-slate-500 mt-0.5">{f.notes}</span>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-slate-800 whitespace-nowrap">{f.specName}</td>
                    <td className="py-2.5 px-3 font-mono text-slate-600">{f.standard}</td>
                    <td className="py-2.5 pl-3 font-mono text-right text-amber-700 whitespace-nowrap">
                      {f.intervalKm}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="pb-2 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">
              Plan de Mantenimiento Preventivo por Kilometraje
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {MAINTENANCE_SCHEDULE.map((m) => (
              <button
                key={m.km}
                type="button"
                onClick={() => setSelectedKm(m.km)}
                className={`px-3 py-1.5 text-xs font-mono font-medium rounded-lg transition-colors ${
                  selectedKm === m.km
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {(m.km / 1000).toFixed(0)}k km
              </button>
            ))}
          </div>
          <div>
            <h4 className="text-sm font-semibold text-slate-900">{activeMaintenance.title}</h4>
            <ul className="mt-2 space-y-2 text-xs text-slate-700 list-disc pl-4">
              {activeMaintenance.tasks.map((task, idx) => (
                <li key={idx}>{task}</li>
              ))}
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
