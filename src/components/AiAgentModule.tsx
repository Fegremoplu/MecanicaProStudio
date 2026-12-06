import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Bot,
  CheckCircle2,
  Cpu,
  ExternalLink,
  RotateCcw,
  Send,
  Wrench,
  Youtube,
} from 'lucide-react';
import { EngineMetrics, EngineParams } from '../engine/calculations';
import { ModuleId } from './AppShell';

export interface AgentPrefill {
  vehicle?: string;
  dtcCode?: string;
  symptom?: string;
  includeEngineContext?: boolean;
  nonce: number;
}

interface DiagnosticCause {
  cause: string;
  likelihood: 'Alta' | 'Media' | 'Baja';
  technicalReasoning: string;
}

interface DiagnosticReport {
  diagnosisSummary: string;
  severityLevel: 'Crítica' | 'Moderada' | 'Preventiva';
  probableCauses: DiagnosticCause[];
  verificationSteps: string[];
  electricalAndMechanicalChecks: string[];
  safetyWarnings: string[];
  recommendedTools: string[];
  youtubeSearchTopic: string;
  referenceBookTopic: string;
}

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

interface ClinicalPreset {
  id: string;
  label: string;
  vehicle: string;
  dtcCode: string;
  symptom: string;
}

const CLINICAL_PRESETS: ClinicalPreset[] = [
  {
    id: 'p0171',
    label: 'P0171 · Mezcla pobre',
    vehicle: 'Mazda 3 2.5L Skyactiv-G 2019',
    dtcCode: 'P0171',
    symptom:
      'Ralentí inestable en caliente, LTFT +21% en ralentí que baja a +4% a 2,500 RPM, leve silbido cerca del múltiple de admisión.',
  },
  {
    id: 'p0300',
    label: 'P0300 · Misfire múltiple',
    vehicle: 'VW Golf GTI 2.0 TSI EA888',
    dtcCode: 'P0300',
    symptom:
      'Fallo de encendido intermitente bajo carga media en cilindros 2 y 3, tirones al acelerar desde bajas RPM, bujías con 45,000 km.',
  },
  {
    id: 'overheat',
    label: 'Sobrecalentamiento en ralentí',
    vehicle: 'Nissan Frontier 2.5L 2017',
    dtcCode: 'P0117',
    symptom:
      'Temperatura sube a 108 °C detenido en tráfico y desciende a 90 °C en carretera; manguera inferior tibia al tacto.',
  },
  {
    id: 'brakes',
    label: 'Frenos · Pulsación a 100 km/h',
    vehicle: 'Toyota Corolla 1.8L 2020',
    dtcCode: '',
    symptom:
      'Vibración en pedal y volante únicamente al frenar por encima de 90 km/h; pastillas delanteras al 60% y baleros sin holgura perceptible.',
  },
];

interface AiAgentModuleProps {
  engineParams: EngineParams;
  engineMetrics: EngineMetrics;
  prefill: AgentPrefill | null;
  onSelectModule: (id: ModuleId) => void;
}

export function AiAgentModule({
  engineParams,
  engineMetrics,
  prefill,
  onSelectModule,
}: AiAgentModuleProps) {
  const [vehicle, setVehicle] = useState('');
  const [dtcCode, setDtcCode] = useState('');
  const [symptom, setSymptom] = useState('');
  const [includeEngineContext, setIncludeEngineContext] = useState(false);

  const [validationError, setValidationError] = useState<string | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [report, setReport] = useState<DiagnosticReport | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [followUpInput, setFollowUpInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  useEffect(() => {
    if (!prefill) return;
    if (prefill.vehicle !== undefined) setVehicle(prefill.vehicle);
    if (prefill.dtcCode !== undefined) setDtcCode(prefill.dtcCode);
    if (prefill.symptom !== undefined) setSymptom(prefill.symptom);
    if (prefill.includeEngineContext !== undefined) {
      setIncludeEngineContext(prefill.includeEngineContext);
    }
    setValidationError(null);
    setApiError(null);
  }, [prefill]);

  const handleApplyPreset = (preset: ClinicalPreset) => {
    setVehicle(preset.vehicle);
    setDtcCode(preset.dtcCode);
    setSymptom(preset.symptom);
    setValidationError(null);
    setApiError(null);
  };

  const handleReset = () => {
    setVehicle('');
    setDtcCode('');
    setSymptom('');
    setIncludeEngineContext(false);
    setValidationError(null);
    setApiError(null);
    setReport(null);
    setChatHistory([]);
    setFollowUpInput('');
    setChatError(null);
  };

  const handleDiagnoseSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedSymptom = symptom.trim();
    const trimmedDtc = dtcCode.trim().toUpperCase();

    if (trimmedSymptom.length < 4 && trimmedDtc.length < 4) {
      setValidationError(
        'Ingresa un síntoma técnico (mínimo 4 caracteres) o un código OBD-II válido antes de iniciar el análisis.'
      );
      return;
    }

    setValidationError(null);
    setApiError(null);
    setChatError(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/agent/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          vehicle: vehicle.trim(),
          dtcCode: trimmedDtc,
          symptom: trimmedSymptom,
          includeEngineContext,
          engineContext: includeEngineContext
            ? {
                displacementL: Number(engineMetrics.totalDisplacementL.toFixed(2)),
                cylinders: engineParams.cylinders,
                compressionRatio: engineMetrics.compressionRatio,
                boostBar: engineParams.boostBar,
                fuelType: engineParams.fuelType,
                peakPowerHp: engineMetrics.peakPowerHp,
                peakTorqueNm: engineMetrics.peakTorqueNm,
                meanPistonSpeedMs: engineMetrics.meanPistonSpeedMs,
              }
            : undefined,
        }),
      });

      const payload = (await response.json()) as {
        diagnosis?: DiagnosticReport;
        error?: string;
      };

      if (!response.ok || !payload.diagnosis) {
        setApiError(
          payload.error ||
            'No fue posible obtener el dictamen técnico del agente en este momento.'
        );
        return;
      }

      setReport(payload.diagnosis);
      setChatHistory([]);
    } catch {
      setApiError(
        'Error de conexión con el servidor de diagnóstico. Verifica que el servicio esté activo e inténtalo de nuevo.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSendFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const question = followUpInput.trim();
    if (question.length < 2) {
      setChatError('Escribe una pregunta de seguimiento para continuar la consulta.');
      return;
    }

    const nextMessages: ChatMessage[] = [...chatHistory, { role: 'user', text: question }];
    setChatHistory(nextMessages);
    setFollowUpInput('');
    setChatError(null);
    setIsChatLoading(true);

    try {
      const contextSummary = report
        ? `Vehículo: ${vehicle || 'No especificado'}. Código: ${dtcCode || 'Ninguno'}. Síntoma: ${symptom}. Resumen previo: ${report.diagnosisSummary}`
        : `Vehículo: ${vehicle || 'No especificado'}. Código: ${dtcCode || 'Ninguno'}. Síntoma: ${symptom}`;

      const response = await fetch('/api/agent/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages,
          diagnosisSummaryContext: contextSummary,
        }),
      });

      const payload = (await response.json()) as { reply?: string; error?: string };
      if (!response.ok || !payload.reply) {
        setChatError(payload.error || 'El agente no pudo responder la pregunta de seguimiento.');
        setChatHistory(chatHistory);
        setFollowUpInput(question);
        return;
      }

      setChatHistory([...nextMessages, { role: 'model', text: payload.reply }]);
    } catch {
      setChatError('Error de red al consultar al agente. Inténtalo nuevamente.');
      setChatHistory(chatHistory);
      setFollowUpInput(question);
    } finally {
      setIsChatLoading(false);
    }
  };

  const severityToneClass =
    report?.severityLevel === 'Crítica'
      ? 'text-rose-700'
      : report?.severityLevel === 'Moderada'
      ? 'text-amber-700'
      : 'text-emerald-700';

  return (
    <div className="space-y-6">
      {/* Module Header */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-slate-500">
            Asistencia Técnica Especializada · Análisis Estructurado y Seguimiento en Taller
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Agente de Ingeniería y Diagnóstico IA
          </h2>
          <p className="text-sm text-slate-600 max-w-3xl leading-relaxed">
            Describe síntomas, códigos OBD-II o lecturas de sensores para obtener causas raíz
            jerarquizadas, plan de pruebas en bahía, rangos eléctricos de referencia y seguimiento
            conversacional en tiempo real.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelectModule('diagnostico')}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[40px] rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <Cpu className="w-4 h-4 text-slate-600 shrink-0" />
            <span>Ir a Escáner OBD-II</span>
          </button>
        </div>
      </section>

      {/* Main Split: Intake Form + Diagnostic Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Intake Panel */}
        <section className="xl:col-span-5 xl:sticky xl:top-24 bg-white border border-slate-200 rounded-xl p-5 space-y-5 min-w-0">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-200">
            <h3 className="text-base font-semibold text-slate-900">Datos del Caso Técnico</h3>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-slate-900 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Limpiar</span>
            </button>
          </div>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-slate-500">
              Cargar caso clínico de ejemplo:
            </span>
            <div className="flex flex-wrap gap-2">
              {CLINICAL_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-900 hover:text-white hover:border-slate-900 text-slate-800 transition-colors whitespace-nowrap"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleDiagnoseSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="agent-vehicle"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Vehículo / Motor (Opcional)
                </label>
                <input
                  id="agent-vehicle"
                  type="text"
                  maxLength={120}
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  placeholder="Ej. Honda Civic 1.5T 2019"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
                />
              </div>

              <div>
                <label htmlFor="agent-dtc" className="block text-xs font-medium text-slate-700 mb-1">
                  Código OBD-II
                </label>
                <input
                  id="agent-dtc"
                  type="text"
                  maxLength={24}
                  value={dtcCode}
                  onChange={(e) => setDtcCode(e.target.value.toUpperCase())}
                  placeholder="P0171"
                  className="w-full px-3 py-2 text-sm font-mono uppercase border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="agent-symptom"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Síntomas, Lecturas y Condiciones de Falla
              </label>
              <textarea
                id="agent-symptom"
                rows={5}
                maxLength={1500}
                value={symptom}
                onChange={(e) => {
                  setSymptom(e.target.value);
                  if (validationError) setValidationError(null);
                }}
                placeholder="Describe cuándo ocurre la falla (frío/caliente, carga, RPM), lecturas de STFT/LTFT, presión de riel, voltaje de batería o ruidos mecánicos..."
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600 resize-y"
              />
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <label className="flex items-start gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={includeEngineContext}
                  onChange={(e) => setIncludeEngineContext(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 accent-amber-600"
                />
                <span className="text-xs font-medium text-slate-800">
                  Adjuntar configuración activa del Dinamómetro
                </span>
              </label>
              <p className="text-xs font-mono tabular-nums text-slate-500 pl-6">
                {engineMetrics.totalDisplacementL.toFixed(2)} L · {engineParams.cylinders} Cil · CR{' '}
                {engineMetrics.compressionRatio}:1 · Boost {engineParams.boostBar.toFixed(2)} bar ·{' '}
                {engineMetrics.peakPowerHp} HP
              </p>
            </div>

            {validationError && (
              <div
                role="alert"
                className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-start gap-2"
              >
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>{validationError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-sm font-semibold transition-colors whitespace-nowrap"
            >
              <Bot className="w-4 h-4 text-amber-400 shrink-0" />
              <span>{isLoading ? 'Analizando caso técnico...' : 'Analizar con Agente IA'}</span>
            </button>
          </form>
        </section>

        {/* Diagnostic Output & Follow-up Thread */}
        <section className="xl:col-span-7 space-y-6">
          {/* Error Banner */}
          {apiError && (
            <div
              role="alert"
              className="bg-white border border-rose-300 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h4 className="text-sm font-semibold text-rose-900">
                    No se pudo completar el análisis con IA
                  </h4>
                  <p className="text-sm text-rose-800 leading-relaxed">{apiError}</p>
                </div>
              </div>
              <div className="pl-8">
                <button
                  type="button"
                  onClick={handleDiagnoseSubmit}
                  className="px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors whitespace-nowrap"
                >
                  Reintentar análisis
                </button>
              </div>
            </div>
          )}

          {/* Loading Skeleton */}
          {isLoading && (
            <div
              aria-live="polite"
              className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
            >
              <p className="text-xs font-medium text-amber-700">
                Evaluando síntomas, códigos OBD-II y rangos de referencia con el agente técnico...
              </p>
              <div className="space-y-2">
                <div className="h-3.5 w-44 bg-slate-200 rounded animate-pulse" />
                <div className="h-6 w-3/4 bg-slate-200 rounded animate-pulse" />
              </div>
              <div className="space-y-2">
                <div className="h-4 w-full bg-slate-100 rounded animate-pulse" />
                <div className="h-4 w-5/6 bg-slate-100 rounded animate-pulse" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="h-28 bg-slate-100 rounded-lg animate-pulse" />
                <div className="h-28 bg-slate-100 rounded-lg animate-pulse" />
              </div>
            </div>
          )}

          {/* Empty State */}
          {!isLoading && !report && !apiError && (
            <div className="bg-white border border-slate-200 rounded-xl p-8 space-y-5">
              <div className="space-y-2">
                <p className="text-xs font-medium text-slate-500">Dictamen Técnico Listo</p>
                <h3 className="text-xl font-bold text-slate-900">
                  Asistente para Diagnóstico en Bahía e Ingeniería de Motores
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                  Selecciona uno de los casos clínicos de ejemplo a la izquierda o ingresa los
                  datos de tu vehículo para generar un plan de pruebas ordenado por probabilidad y
                  riesgo.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-100 text-xs text-slate-600">
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900">1. Hipótesis Jerarquizadas</p>
                  <p>Causas raíz ordenadas por probabilidad con explicación termodinámica o eléctrica.</p>
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900">2. Rangos de Referencia</p>
                  <p>Valores esperados de multímetro, osciloscopio, vacío, compresión y trims.</p>
                </div>
                <div className="space-y-1">
                  <p className="font-semibold text-slate-900">3. Chat de Seguimiento</p>
                  <p>Reporta tus mediciones reales para ajustar la ruta de diagnóstico paso a paso.</p>
                </div>
              </div>
            </div>
          )}

          {/* Populated Diagnostic Report */}
          {!isLoading && report && (
            <div className="space-y-6">
              <article className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-slate-200">
                  <div className="space-y-1">
                    <p className="text-xs font-mono text-slate-500">
                      <span>{vehicle || 'Plataforma General'}</span>
                      {dtcCode && (
                        <>
                          <span aria-hidden="true"> · </span>
                          <span>{dtcCode}</span>
                        </>
                      )}
                      <span aria-hidden="true"> · </span>
                      <span className={`font-semibold ${severityToneClass}`}>
                        Severidad {report.severityLevel}
                      </span>
                    </p>
                    <h3 className="text-xl font-bold text-slate-900">Dictamen Técnico del Agente</h3>
                  </div>

                  <a
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                      report.youtubeSearchTopic
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <Youtube className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>Ver Tutorial en YouTube</span>
                    <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                  </a>
                </div>

                <p className="text-sm text-slate-800 leading-relaxed">{report.diagnosisSummary}</p>

                {/* Safety Warnings */}
                {report.safetyWarnings.length > 0 && (
                  <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 space-y-1.5">
                    <div className="flex items-center gap-2 text-xs font-semibold text-amber-900">
                      <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                      <span>Precauciones Operativas y Seguridad</span>
                    </div>
                    <ul className="space-y-1 text-xs text-amber-900 list-disc pl-5">
                      {report.safetyWarnings.map((warning, idx) => (
                        <li key={idx}>{warning}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Probable Causes */}
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-slate-900">Causas Raíz Probables</h4>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                    {report.probableCauses.map((item, idx) => (
                      <div key={idx} className="p-4 space-y-1">
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-sm font-semibold text-slate-900">
                            {idx + 1}. {item.cause}
                          </span>
                          <span
                            className={`text-xs font-mono shrink-0 ${
                              item.likelihood === 'Alta'
                                ? 'text-rose-700 font-semibold'
                                : item.likelihood === 'Media'
                                ? 'text-amber-700 font-medium'
                                : 'text-slate-500'
                            }`}
                          >
                            Probabilidad {item.likelihood}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {item.technicalReasoning}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Verification Steps & Electrical/Mechanical Checks */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-900">
                      Plan de Verificación Paso a Paso
                    </h4>
                    <ol className="space-y-2 text-xs text-slate-700 list-decimal pl-4 leading-relaxed">
                      {report.verificationSteps.map((step, idx) => (
                        <li key={idx}>{step}</li>
                      ))}
                    </ol>
                  </div>

                  <div className="space-y-2">
                    <h4 className="text-xs font-semibold text-slate-900">
                      Pruebas Instrumentales y Rangos Esperados
                    </h4>
                    <ul className="space-y-2 text-xs text-slate-700 list-disc pl-4 leading-relaxed">
                      {report.electricalAndMechanicalChecks.map((check, idx) => (
                        <li key={idx}>{check}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Tools & Cross-module Links */}
                <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 text-xs">
                  <div className="flex items-start gap-2 text-slate-600 min-w-0">
                    <Wrench className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
                    <span className="break-words">
                      <strong className="text-slate-800">Instrumentos:</strong>{' '}
                      {report.recommendedTools.join(' · ')}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectModule('biblioteca')}
                    className="inline-flex items-start gap-1.5 font-medium text-amber-700 hover:text-amber-800 text-left max-w-full min-w-0"
                  >
                    <BookOpen className="w-4 h-4 shrink-0 mt-0.5" />
                    <span className="break-words">Consultar libros: {report.referenceBookTopic}</span>
                  </button>
                </div>
              </article>

              {/* Multi-turn Follow-up Q&A */}
              <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="pb-2 border-b border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <h4 className="text-base font-semibold text-slate-900">
                      Seguimiento Técnico con el Agente
                    </h4>
                    <p className="text-xs text-slate-500">
                      Comparte mediciones reales de multímetro, osciloscopio o escáner para refinar el diagnóstico
                    </p>
                  </div>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                </div>

                {chatHistory.length > 0 && (
                  <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                    {chatHistory.map((turn, idx) => (
                      <div
                        key={idx}
                        className={`p-3.5 rounded-lg text-sm leading-relaxed whitespace-pre-line ${
                          turn.role === 'user'
                            ? 'bg-slate-900 text-white ml-6'
                            : 'bg-slate-50 border border-slate-200 text-slate-800 mr-6'
                        }`}
                      >
                        <span className="block text-[11px] font-mono mb-1 opacity-70">
                          {turn.role === 'user' ? 'Técnico / Ingeniero' : 'Agente MecánicaPro'}
                        </span>
                        {turn.text}
                      </div>
                    ))}
                  </div>
                )}

                {chatError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-800"
                  >
                    {chatError}
                  </div>
                )}

                <form onSubmit={handleSendFollowUp} className="flex flex-col sm:flex-row gap-2">
                  <label htmlFor="agent-followup" className="sr-only">
                    Pregunta de seguimiento técnica
                  </label>
                  <input
                    id="agent-followup"
                    type="text"
                    maxLength={1500}
                    value={followUpInput}
                    onChange={(e) => setFollowUpInput(e.target.value)}
                    placeholder="Ej. Medí 0.85 V en señal MAF en ralentí y STFT en +18%, ¿qué verifico ahora?"
                    className="flex-1 px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:border-amber-600"
                  />
                  <button
                    type="submit"
                    disabled={isChatLoading}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" />
                    <span>{isChatLoading ? 'Enviando...' : 'Preguntar'}</span>
                  </button>
                </form>
              </section>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
