export interface EngineContextInput {
  displacementL?: number;
  cylinders?: number;
  compressionRatio?: number;
  boostBar?: number;
  fuelType?: string;
  peakPowerHp?: number;
  peakTorqueNm?: number;
  meanPistonSpeedMs?: number;
}

export interface SanitizedDiagnoseInput {
  vehicle: string;
  dtcCode: string;
  symptom: string;
  includeEngineContext: boolean;
  engineContext?: EngineContextInput;
}

export interface ChatTurn {
  role: 'user' | 'model';
  text: string;
}

export interface SanitizedChatInput {
  messages: ChatTurn[];
  diagnosisSummaryContext: string;
}

export interface DiagnosticCause {
  cause: string;
  likelihood: 'Alta' | 'Media' | 'Baja';
  technicalReasoning: string;
}

export interface DiagnosticReport {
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

export interface ApiErrorDetails {
  statusCode: number;
  code: string;
  message: string;
}

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function finiteNumber(value: unknown): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined;
  return value;
}

export function validateDiagnoseInput(
  body: unknown
): { ok: true; data: SanitizedDiagnoseInput } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Solicitud inválida: se esperaba un objeto JSON con los datos del diagnóstico.' };
  }

  const record = body as Record<string, unknown>;
  const vehicle = clampString(record.vehicle, 120);
  const dtcCode = clampString(record.dtcCode, 24).toUpperCase();
  const symptom = clampString(record.symptom, 1500);
  const includeEngineContext = Boolean(record.includeEngineContext);

  if (symptom.length < 4 && dtcCode.length < 4) {
    return {
      ok: false,
      error: 'Describe los síntomas del vehículo (mínimo 4 caracteres) o ingresa un código OBD-II válido antes de consultar al agente.',
    };
  }

  let engineContext: EngineContextInput | undefined;
  if (includeEngineContext && record.engineContext && typeof record.engineContext === 'object' && !Array.isArray(record.engineContext)) {
    const ec = record.engineContext as Record<string, unknown>;
    engineContext = {
      displacementL: finiteNumber(ec.displacementL),
      cylinders: finiteNumber(ec.cylinders),
      compressionRatio: finiteNumber(ec.compressionRatio),
      boostBar: finiteNumber(ec.boostBar),
      fuelType: clampString(ec.fuelType, 40) || undefined,
      peakPowerHp: finiteNumber(ec.peakPowerHp),
      peakTorqueNm: finiteNumber(ec.peakTorqueNm),
      meanPistonSpeedMs: finiteNumber(ec.meanPistonSpeedMs),
    };
  }

  return {
    ok: true,
    data: {
      vehicle,
      dtcCode,
      symptom,
      includeEngineContext,
      engineContext,
    },
  };
}

export function validateChatInput(
  body: unknown
): { ok: true; data: SanitizedChatInput } | { ok: false; error: string } {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { ok: false, error: 'Solicitud inválida para la conversación de seguimiento.' };
  }

  const record = body as Record<string, unknown>;
  if (!Array.isArray(record.messages) || record.messages.length === 0) {
    return { ok: false, error: 'Escribe una pregunta técnica antes de enviarla al agente.' };
  }

  const trimmedMessages = record.messages.slice(-16);
  const sanitized: ChatTurn[] = [];

  for (const item of trimmedMessages) {
    if (!item || typeof item !== 'object') {
      return { ok: false, error: 'Formato de mensaje inválido en el historial.' };
    }
    const turn = item as Record<string, unknown>;
    const role = turn.role === 'model' ? 'model' : turn.role === 'user' ? 'user' : null;
    const text = clampString(turn.text, 2000);
    if (!role || !text) {
      return { ok: false, error: 'Todos los mensajes del historial deben incluir rol válido y texto.' };
    }
    sanitized.push({ role, text });
  }

  const last = sanitized[sanitized.length - 1];
  if (!last || last.role !== 'user' || last.text.length < 2) {
    return { ok: false, error: 'La consulta final debe ser un mensaje de usuario válido.' };
  }

  return {
    ok: true,
    data: {
      messages: sanitized,
      diagnosisSummaryContext: clampString(record.diagnosisSummaryContext, 1200),
    },
  };
}

export function buildDiagnosticPrompt(input: SanitizedDiagnoseInput): string {
  const sections: string[] = [
    'Realiza un análisis técnico de diagnóstico automotriz e ingeniería mecánica en español profesional.',
  ];

  if (input.vehicle) {
    sections.push(`Vehículo / Plataforma: ${input.vehicle}`);
  }
  if (input.dtcCode) {
    sections.push(`Código(s) OBD-II reportado(s): ${input.dtcCode}`);
  }
  if (input.symptom) {
    sections.push(`Síntomas, mediciones o consulta técnica:\n${input.symptom}`);
  }

  if (input.includeEngineContext && input.engineContext) {
    const ec = input.engineContext;
    const telemetryParts: string[] = [];
    if (ec.displacementL !== undefined) telemetryParts.push(`Cilindrada: ${ec.displacementL} L`);
    if (ec.cylinders !== undefined) telemetryParts.push(`Cilindros: ${ec.cylinders}`);
    if (ec.compressionRatio !== undefined) telemetryParts.push(`Relación de compresión: ${ec.compressionRatio}:1`);
    if (ec.boostBar !== undefined) telemetryParts.push(`Presión de sobrealimentación: ${ec.boostBar} bar`);
    if (ec.fuelType) telemetryParts.push(`Combustible: ${ec.fuelType}`);
    if (ec.peakPowerHp !== undefined) telemetryParts.push(`Potencia calculada: ${ec.peakPowerHp} HP`);
    if (ec.peakTorqueNm !== undefined) telemetryParts.push(`Par calculado: ${ec.peakTorqueNm} Nm`);
    if (ec.meanPistonSpeedMs !== undefined) telemetryParts.push(`Velocidad media pistón: ${ec.meanPistonSpeedMs} m/s`);

    if (telemetryParts.length > 0) {
      sections.push(`Telemetría activa del Dinamómetro:\n- ${telemetryParts.join('\n- ')}`);
    }
  }

  sections.push(
    'Entrega causas raíz ordenadas por probabilidad, procedimiento secuencial en bahía de taller, valores de referencia eléctricos/mecánicos reales, advertencias de seguridad (temperatura, presión de riel, alto voltaje, torque) y un término de búsqueda técnico para YouTube.'
  );

  return sections.join('\n\n');
}

function normalizeLikelihood(val: unknown): 'Alta' | 'Media' | 'Baja' {
  if (val === 'Alta' || val === 'Media' || val === 'Baja') return val;
  return 'Media';
}

function normalizeSeverity(val: unknown): 'Crítica' | 'Moderada' | 'Preventiva' {
  if (val === 'Crítica' || val === 'Moderada' || val === 'Preventiva') return val;
  return 'Moderada';
}

function toStringArray(val: unknown, fallback: string[]): string[] {
  if (!Array.isArray(val)) return fallback;
  const cleaned = val
    .map((item) => (typeof item === 'string' ? item.trim() : ''))
    .filter((item) => item.length > 0);
  return cleaned.length > 0 ? cleaned : fallback;
}

export function parseDiagnosticJson(rawText: string): DiagnosticReport {
  const trimmed = rawText.trim();
  if (!trimmed) {
    throw new Error('El modelo devolvió una respuesta vacía.');
  }

  const parsed = JSON.parse(trimmed) as Record<string, unknown>;
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('La respuesta estructurada no tiene el formato JSON esperado.');
  }

  const summary = clampString(parsed.diagnosisSummary, 1600);
  if (!summary) {
    throw new Error('Falta el resumen técnico del diagnóstico en la respuesta.');
  }

  const rawCauses = Array.isArray(parsed.probableCauses) ? parsed.probableCauses : [];
  const probableCauses: DiagnosticCause[] = rawCauses
    .map((entry) => {
      if (!entry || typeof entry !== 'object') return null;
      const obj = entry as Record<string, unknown>;
      const cause = clampString(obj.cause, 240);
      const technicalReasoning = clampString(obj.technicalReasoning, 600);
      if (!cause) return null;
      return {
        cause,
        likelihood: normalizeLikelihood(obj.likelihood),
        technicalReasoning: technicalReasoning || 'Requiere verificación física e instrumental en bahía.',
      };
    })
    .filter((item): item is DiagnosticCause => item !== null);

  return {
    diagnosisSummary: summary,
    severityLevel: normalizeSeverity(parsed.severityLevel),
    probableCauses:
      probableCauses.length > 0
        ? probableCauses
        : [
            {
              cause: 'Inspección inicial requerida',
              likelihood: 'Media',
              technicalReasoning: 'Verificar códigos completos con escáner bidireccional y datos congelados.',
            },
          ],
    verificationSteps: toStringArray(parsed.verificationSteps, [
      'Conectar escáner OBD-II y registrar datos congelados (Freeze Frame).',
    ]),
    electricalAndMechanicalChecks: toStringArray(parsed.electricalAndMechanicalChecks, [
      'Medir tensión de batería en reposo y arranque junto con masas principales.',
    ]),
    safetyWarnings: toStringArray(parsed.safetyWarnings, [
      'Desconectar el negativo de batería antes de intervenir sensores o líneas de alta presión.',
    ]),
    recommendedTools: toStringArray(parsed.recommendedTools, ['Escáner OBD-II', 'Multímetro automotriz']),
    youtubeSearchTopic:
      clampString(parsed.youtubeSearchTopic, 140) || 'diagnostico mecanica automotriz osciloscopio',
    referenceBookTopic:
      clampString(parsed.referenceBookTopic, 140) || 'Termodinámica y diagnóstico electrónico Bosch',
  };
}

export function extractApiError(err: unknown): ApiErrorDetails {
  const rawMessage =
    err instanceof Error
      ? err.message
      : typeof err === 'string'
      ? err
      : 'Error desconocido al comunicarse con Gemini API.';

  const upper = rawMessage.toUpperCase();
  const statusHint =
    typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status?: unknown }).status === 'number'
      ? (err as { status: number }).status
      : undefined;

  if (
    statusHint === 400 ||
    upper.includes('API_KEY_INVALID') ||
    upper.includes('API KEY NOT VALID') ||
    upper.includes('INVALID_ARGUMENT')
  ) {
    return {
      statusCode: 400,
      code: 'API_KEY_INVALID',
      message:
        'La clave GEMINI_API_KEY fue rechazada o es inválida. Verifica tu clave en el panel Settings > Secrets.',
    };
  }

  if (statusHint === 403 || upper.includes('PERMISSION_DENIED')) {
    return {
      statusCode: 403,
      code: 'PERMISSION_DENIED',
      message:
        'Permiso denegado por la API de Gemini. Revisa la clave y permisos asignados en Settings > Secrets.',
    };
  }

  if (statusHint === 429 || upper.includes('RESOURCE_EXHAUSTED') || upper.includes('QUOTA')) {
    return {
      statusCode: 429,
      code: 'RESOURCE_EXHAUSTED',
      message:
        'Se alcanzó el límite de cuota o solicitudes de Gemini API. Revisa tu cuota o clave con facturación en Settings > Secrets.',
    };
  }

  if (statusHint === 404 || upper.includes('NOT_FOUND')) {
    return {
      statusCode: 404,
      code: 'MODEL_NOT_FOUND',
      message:
        'El modelo configurado no estuvo disponible en este punto de enlace. Intenta nuevamente en unos segundos.',
    };
  }

  return {
    statusCode: statusHint && statusHint >= 400 && statusHint < 600 ? statusHint : 502,
    code: 'GEMINI_UPSTREAM_ERROR',
    message: `No se pudo completar la consulta técnica con Gemini API (${rawMessage.slice(0, 180)}).`,
  };
}
