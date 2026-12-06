import React, { useMemo, useState } from 'react';
import { DTC_DATABASE, decodeObdCode } from '../data/diagnosticsData';
import { calculateWiringDrop, WiringParams } from '../engine/calculations';
import { Search, Youtube, ExternalLink, Bot } from 'lucide-react';

interface DiagnosticsModuleProps {
  onConsultAgent?: (prefill: { dtcCode: string; symptom: string }) => void;
}

export function DiagnosticsModule({ onConsultAgent }: DiagnosticsModuleProps) {
  const [imgError, setImgError] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCode, setSelectedCode] = useState<string>('P0171');
  const [systemFilter, setSystemFilter] = useState<string>('Todos');

  const [wiring, setWiring] = useState<WiringParams>({
    systemVoltageV: 12.6,
    loadCurrentA: 22,
    oneWayLengthM: 3.5,
    wireAreaMm2: 2.5,
    includeGroundReturn: true,
  });

  const [batteryRestV, setBatteryRestV] = useState<number>(12.55);
  const [crankMinV, setCrankMinV] = useState<number>(10.4);
  const [alternatorChargeV, setAlternatorChargeV] = useState<number>(14.2);

  const wiringMetrics = useMemo(() => calculateWiringDrop(wiring), [wiring]);

  const decodedSearch = useMemo(() => {
    const trimmed = searchTerm.trim();
    if (!trimmed) return null;
    return decodeObdCode(trimmed);
  }, [searchTerm]);

  const filteredCodes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return DTC_DATABASE.filter((dtc) => {
      const matchesSystem = systemFilter === 'Todos' || dtc.system === systemFilter;
      if (!matchesSystem) return false;
      if (!q) return true;
      return (
        dtc.code.toLowerCase().includes(q) ||
        dtc.title.toLowerCase().includes(q) ||
        dtc.description.toLowerCase().includes(q) ||
        dtc.system.toLowerCase().includes(q)
      );
    });
  }, [searchTerm, systemFilter]);

  const activeDtc = useMemo(() => {
    if (decodedSearch?.isValid && decodedSearch.matchedRecord) {
      return decodedSearch.matchedRecord;
    }
    return DTC_DATABASE.find((d) => d.code === selectedCode) ?? DTC_DATABASE[0];
  }, [decodedSearch, selectedCode]);

  const systems = ['Todos', ...Array.from(new Set(DTC_DATABASE.map((d) => d.system)))];

  const batteryDiagnosis = useMemo(() => {
    const soc =
      batteryRestV >= 12.6
        ? '100% Cargada'
        : batteryRestV >= 12.4
        ? '75% Carga'
        : batteryRestV >= 12.2
        ? '50% Carga (Recargar)'
        : 'Descargada / Sulfatada (< 25%)';
    const crankStatus =
      crankMinV >= 10.0
        ? '● Arranque saludable (≥ 10.0 V)'
        : crankMinV >= 9.2
        ? '▲ Batería débil o caída en cables'
        : '✖ Falla crítica de celda o marcha pesada';
    const altStatus =
      alternatorChargeV >= 13.7 && alternatorChargeV <= 14.7
        ? '● Regulador y alternador nominales'
        : alternatorChargeV < 13.7
        ? '✖ Subcarga (escobillas / puente rectificador)'
        : '✖ Sobrecarga (regulador defectuoso, riesgo a ECU)';
    return { soc, crankStatus, altStatus };
  }, [batteryRestV, crankMinV, alternatorChargeV]);

  return (
    <div className="space-y-6">
      {/* Header Split */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        <div className="lg:col-span-8 p-6 flex flex-col justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500">
              Diagnosis Electrónica OBD-II, Red CAN Bus y Eléctrica Automotriz
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Analizador de Códigos DTC y Sistemas Eléctricos
            </h2>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-relaxed">
              Busca fallas OBD-II o decodifica cualquier código ISO/SAE (P, C, B, U) para consultar
              valores eléctricos de osciloscopio, causas raíz, calibración de cableado 12V/24V y
              tutoriales en YouTube.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {systems.map((sys) => (
              <button
                key={sys}
                type="button"
                onClick={() => setSystemFilter(sys)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap ${
                  systemFilter === sys
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {sys}
              </button>
            ))}
          </div>
        </div>
        <div className="lg:col-span-4 bg-slate-900 min-h-[180px]">
          {!imgError ? (
            <img
              src="/src/assets/images/diagnostic_workshop_bay_1796521569015.jpg"
              alt="Bahía de diagnóstico automotriz con osciloscopio digital y herramienta de torque"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center p-6 text-slate-300 text-sm">
              Estación de Diagnóstico con Osciloscopio
            </div>
          )}
        </div>
      </section>

      {/* OBD-II Explorer & Decoder */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <section className="xl:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div>
            <label htmlFor="dtc-search" className="block text-xs font-medium text-slate-700 mb-1.5">
              Buscar o Decodificar Código OBD-II (ej. P0300, P0299, U0100, C0035)
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                id="dtc-search"
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Escribe código DTC o síntoma..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
              />
            </div>
          </div>

          {/* Dynamic Decoder Result if user types any 5-char code */}
          {decodedSearch?.isValid && !decodedSearch.matchedRecord && (
            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-base text-slate-900">
                  Decodificación: {decodedSearch.code}
                </span>
                <a
                  href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                    `diagnostico codigo ${decodedSearch.code} mecanica automotriz`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-800"
                >
                  <Youtube className="w-4 h-4" />
                  <span>Buscar en YouTube</span>
                </a>
              </div>
              <p className="text-xs text-slate-700">
                <strong>Sistema:</strong> {decodedSearch.category}
              </p>
              <p className="text-xs text-slate-700">
                <strong>Norma:</strong> {decodedSearch.standardType}
              </p>
              <p className="text-xs text-slate-700">
                <strong>Subsistema:</strong> {decodedSearch.subsystem}
              </p>
            </div>
          )}

          {/* List of DTCs */}
          <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto pr-1">
            {filteredCodes.length === 0 ? (
              <p className="py-6 text-center text-xs text-slate-500">
                No hay coincidencias locales. Si ingresaste un código de 5 caracteres válido (ej. P0442),
                revisa la decodificación automática arriba o búscalo directamente en YouTube.
              </p>
            ) : (
              filteredCodes.map((dtc) => {
                const isSelected = activeDtc.code === dtc.code;
                return (
                  <button
                    key={dtc.code}
                    type="button"
                    onClick={() => setSelectedCode(dtc.code)}
                    className={`w-full text-left py-3 px-3 rounded-lg transition-colors flex items-start justify-between gap-3 ${
                      isSelected ? 'bg-slate-900 text-white' : 'hover:bg-slate-50 text-slate-900'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-bold">{dtc.code}</span>
                        <span aria-hidden="true">·</span>
                        <span className={isSelected ? 'text-slate-300' : 'text-slate-500'}>
                          {dtc.system}
                        </span>
                      </div>
                      <p className={`mt-0.5 text-sm font-medium truncate ${isSelected ? 'text-white' : 'text-slate-900'}`}>
                        {dtc.title}
                      </p>
                    </div>
                    <span
                      className={`text-xs font-medium shrink-0 ${
                        isSelected
                          ? 'text-amber-300'
                          : dtc.severity === 'Alta'
                          ? 'text-rose-700'
                          : dtc.severity === 'Media'
                          ? 'text-amber-700'
                          : 'text-slate-500'
                      }`}
                    >
                      {dtc.severity}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </section>

        {/* Selected DTC Procedure Detail */}
        <section className="xl:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
            <div>
              <p className="text-xs font-mono text-slate-500">
                {activeDtc.code} · {activeDtc.system} · Severidad {activeDtc.severity}
              </p>
              <h3 className="mt-1 text-xl font-bold text-slate-900">{activeDtc.title}</h3>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onConsultAgent && (
                <button
                  type="button"
                  onClick={() =>
                    onConsultAgent({
                      dtcCode: activeDtc.code,
                      symptom: `${activeDtc.title}. ${activeDtc.description}`,
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-900 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                >
                  <Bot className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>Analizar con Agente IA</span>
                </button>
              )}
              <a
                href={`https://www.youtube.com/results?search_query=${encodeURIComponent(activeDtc.youtubeQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
              >
                <Youtube className="w-4 h-4 text-rose-400" />
                <span>Ver Tutorial de {activeDtc.code} en YouTube</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <p className="text-sm text-slate-700 leading-relaxed">{activeDtc.description}</p>

          <div className="p-3.5 rounded-lg bg-slate-950 text-slate-100 font-mono text-xs tabular-nums">
            <span className="text-slate-400 block mb-1">Parámetros Eléctricos y de Osciloscopio Esperados:</span>
            <span className="text-amber-300">{activeDtc.electricalSpec}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <h4 className="text-xs font-semibold text-slate-900 mb-2">Causas Raíz Probables</h4>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                {activeDtc.rootCauses.map((cause, i) => (
                  <li key={i}>{cause}</li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-slate-900 mb-2">Síntomas en Vehículo</h4>
              <ul className="space-y-1.5 text-xs text-slate-700 list-disc pl-4">
                {activeDtc.symptoms.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200">
            <h4 className="text-xs font-semibold text-slate-900 mb-2">Procedimiento Técnico Paso a Paso</h4>
            <ol className="space-y-2 text-sm text-slate-700 list-decimal pl-5">
              {activeDtc.procedure.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </section>
      </div>

      {/* Electrical Wiring Drop & Battery/Alternator Analyzer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="pb-2 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">
              Calculadora de Caída de Tensión y Calibre de Cable Automotriz
            </h3>
            <p className="text-xs text-slate-500">
              Dimensionamiento eléctrico según corriente DC, longitud de arnés e ida/retorno a masa
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="wire-volt" className="block text-xs font-medium text-slate-700 mb-1">
                Voltaje Sistema (V)
              </label>
              <select
                id="wire-volt"
                value={wiring.systemVoltageV}
                onChange={(e) => setWiring({ ...wiring, systemVoltageV: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white"
              >
                <option value={12.6}>12 V (Turismo)</option>
                <option value={24.0}>24 V (Diésel Pesado)</option>
                <option value={48.0}>48 V (Mild-Hybrid)</option>
              </select>
            </div>
            <div>
              <label htmlFor="wire-amp" className="block text-xs font-medium text-slate-700 mb-1">
                Corriente Carga (A)
              </label>
              <input
                id="wire-amp"
                type="number"
                step={1}
                value={wiring.loadCurrentA}
                onChange={(e) => setWiring({ ...wiring, loadCurrentA: Number(e.target.value) || 1 })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="wire-len" className="block text-xs font-medium text-slate-700 mb-1">
                Longitud (m)
              </label>
              <input
                id="wire-len"
                type="number"
                step={0.5}
                value={wiring.oneWayLengthM}
                onChange={(e) => setWiring({ ...wiring, oneWayLengthM: Number(e.target.value) || 1 })}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="wire-area" className="block text-xs font-medium text-slate-700 mb-1">
                Sección Cable (mm²)
              </label>
              <select
                id="wire-area"
                value={wiring.wireAreaMm2}
                onChange={(e) => setWiring({ ...wiring, wireAreaMm2: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm font-mono border border-slate-300 rounded-lg bg-white"
              >
                <option value={0.5}>0.5 mm² (20 AWG)</option>
                <option value={0.75}>0.75 mm² (18 AWG)</option>
                <option value={1.5}>1.5 mm² (16 AWG)</option>
                <option value={2.5}>2.5 mm² (14 AWG)</option>
                <option value={4.0}>4.0 mm² (12 AWG)</option>
                <option value={6.0}>6.0 mm² (10 AWG)</option>
                <option value={10.0}>10.0 mm² (8 AWG)</option>
                <option value={16.0}>16.0 mm² (6 AWG)</option>
                <option value={25.0}>25.0 mm² (4 AWG)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Caída de Tensión</span>
              <span className="text-lg font-bold font-mono tabular-nums text-slate-900">
                {wiringMetrics.voltageDropV} V ({wiringMetrics.voltageDropPct}%)
              </span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Voltaje en Carga</span>
              <span className="text-lg font-bold font-mono tabular-nums text-slate-900">
                {wiringMetrics.voltageAtLoadV} V
              </span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Estado Circuito</span>
              <span
                className={`text-sm font-semibold ${
                  wiringMetrics.status.startsWith('Crítico')
                    ? 'text-rose-700'
                    : wiringMetrics.status.startsWith('Aceptable')
                    ? 'text-amber-700'
                    : 'text-emerald-700'
                }`}
              >
                {wiringMetrics.status}
              </span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 border border-slate-200">
              <span className="text-xs text-slate-500 block">Calibre Mín. (≤3%)</span>
              <span className="text-base font-bold font-mono tabular-nums text-amber-700">
                {wiringMetrics.recommendedMinMm2} mm² ({wiringMetrics.recommendedAwg})
              </span>
            </div>
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <h3 className="text-base font-semibold text-slate-900 pb-2 border-b border-slate-200">
            Evaluador de Batería 12V y Sistema de Carga
          </h3>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="bat-rest" className="block text-xs font-medium text-slate-700 mb-1">
                Reposo (V)
              </label>
              <input
                id="bat-rest"
                type="number"
                step={0.05}
                value={batteryRestV}
                onChange={(e) => setBatteryRestV(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="bat-crank" className="block text-xs font-medium text-slate-700 mb-1">
                Arranque (V)
              </label>
              <input
                id="bat-crank"
                type="number"
                step={0.1}
                value={crankMinV}
                onChange={(e) => setCrankMinV(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label htmlFor="bat-alt" className="block text-xs font-medium text-slate-700 mb-1">
                Alternador (V)
              </label>
              <input
                id="bat-alt"
                type="number"
                step={0.1}
                value={alternatorChargeV}
                onChange={(e) => setAlternatorChargeV(Number(e.target.value) || 0)}
                className="w-full px-3 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="space-y-2 text-xs pt-1">
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Estado de Carga (SoC):</span>
              <span className="font-semibold text-slate-900">{batteryDiagnosis.soc}</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100">
              <span className="text-slate-500">Caída en Arranque:</span>
              <span className="font-semibold text-slate-900">{batteryDiagnosis.crankStatus}</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-500">Sistema de Carga:</span>
              <span className="font-semibold text-slate-900">{batteryDiagnosis.altStatus}</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
