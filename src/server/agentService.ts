import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildDiagnosticPrompt,
  DiagnosticReport,
  extractApiError,
  parseDiagnosticJson,
  validateChatInput,
  validateDiagnoseInput,
} from './agentHelpers.ts';

export const MODEL_NAME = 'gemini-4-hydrogen';

export const ENGINEER_SYSTEM_INSTRUCTION = `Eres el Agente Técnico Principal de MecánicaPro Studio, especialista en ingeniería mecánica automotriz, termodinámica de motores, sistemas de inyección electrónica OBD-II, redes CAN Bus, transmisión, frenado y metrología de taller.
Responde siempre en español técnico claro, preciso y verificable para mecánicos e ingenieros.
Reglas técnicas obligatorias:
1. Prioriza seguridad operativa antes de recomendar pruebas invasivas (combustible a alta presión, circuitos híbridos/EV, sistemas de enfriamiento presurizados, gatos y torres).
2. Incluye rangos de medición concretos (voltios, ohmios, bar/psi, mm, grados, STFT/LTFT %) cuando sean pertinentes.
3. Si el caso requiere confirmación en banco o vehículo, indica exactamente cómo aislar el componente sin cambiar piezas a ciegas.
4. No inventes especificaciones específicas de fabricante si no fueron proporcionadas; indica rangos típicos de ingeniería cuando corresponda.
5. Mantén las listas concisas y accionables (máximo 3 causas probables, 4 pasos de verificación y 3–4 mediciones instrumentales clave).`;

export interface AgentActionResult<T> {
  statusCode: number;
  body: T | { code: string; error: string };
}

function createAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function isRetryableError(err: unknown): boolean {
  if (typeof err === 'object' && err !== null && 'status' in err) {
    const status = (err as { status?: unknown }).status;
    if (typeof status === 'number') {
      return status >= 500 || status === 503;
    }
  }
  const msg = err instanceof Error ? err.message.toUpperCase() : '';
  return msg.includes('UNAVAILABLE') || msg.includes('ETIMEDOUT') || msg.includes('ECONNRESET');
}

async function withBackoff<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let attempt = 0;
  while (true) {
    try {
      return await fn();
    } catch (err) {
      if (attempt >= maxRetries || !isRetryableError(err)) {
        throw err;
      }
      const delayMs = 400 * Math.pow(2, attempt);
      await new Promise((resolve) => setTimeout(resolve, delayMs));
      attempt += 1;
    }
  }
}

export function getHealthStatus(): { ok: true; configured: boolean } {
  return {
    ok: true,
    configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
  };
}

export async function runDiagnosticAgent(
  rawBody: unknown
): Promise<AgentActionResult<{ diagnosis: DiagnosticReport; model: string }>> {
  const validation = validateDiagnoseInput(rawBody);
  if (!validation.ok) {
    return {
      statusCode: 400,
      body: { code: 'VALIDATION_ERROR', error: validation.error },
    };
  }

  const ai = createAiClient();
  if (!ai) {
    return {
      statusCode: 400,
      body: {
        code: 'API_KEY_MISSING',
        error:
          'No se detectó GEMINI_API_KEY en el servidor. Configura tu clave en el panel Settings > Secrets (o en Environment Variables de tu hosting).',
      },
    };
  }

  try {
    const prompt = buildDiagnosticPrompt(validation.data);
    const response = await withBackoff(() =>
      ai.models.generateContent({
        model: MODEL_NAME,
        contents: prompt,
        config: {
          systemInstruction: ENGINEER_SYSTEM_INSTRUCTION,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              diagnosisSummary: {
                type: Type.STRING,
                description: 'Resumen técnico ejecutivo del problema en 2-4 oraciones.',
              },
              severityLevel: {
                type: Type.STRING,
                description: 'Severidad operativa: Crítica, Moderada o Preventiva.',
              },
              probableCauses: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    cause: { type: Type.STRING },
                    likelihood: { type: Type.STRING, description: 'Alta, Media o Baja' },
                    technicalReasoning: { type: Type.STRING },
                  },
                },
              },
              verificationSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Pasos ordenados de inspección en taller.',
              },
              electricalAndMechanicalChecks: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Pruebas instrumentales con rangos de referencia.',
              },
              safetyWarnings: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Precauciones de seguridad y torque.',
              },
              recommendedTools: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              youtubeSearchTopic: {
                type: Type.STRING,
                description: 'Consulta breve en español para buscar procedimiento en YouTube.',
              },
              referenceBookTopic: {
                type: Type.STRING,
                description: 'Tema o disciplina teórica recomendada para consulta en biblioteca.',
              },
            },
            required: [
              'diagnosisSummary',
              'severityLevel',
              'probableCauses',
              'verificationSteps',
              'electricalAndMechanicalChecks',
              'safetyWarnings',
              'recommendedTools',
              'youtubeSearchTopic',
              'referenceBookTopic',
            ],
          },
        },
      })
    );

    const diagnosis = parseDiagnosticJson(response.text ?? '');
    return {
      statusCode: 200,
      body: { diagnosis, model: MODEL_NAME },
    };
  } catch (err) {
    const details = extractApiError(err);
    return {
      statusCode: details.statusCode,
      body: {
        code: details.code,
        error: details.message,
      },
    };
  }
}

export async function runDiagnosticChat(
  rawBody: unknown
): Promise<AgentActionResult<{ reply: string; model: string }>> {
  const validation = validateChatInput(rawBody);
  if (!validation.ok) {
    return {
      statusCode: 400,
      body: { code: 'VALIDATION_ERROR', error: validation.error },
    };
  }

  const ai = createAiClient();
  if (!ai) {
    return {
      statusCode: 400,
      body: {
        code: 'API_KEY_MISSING',
        error:
          'No se detectó GEMINI_API_KEY en el servidor. Configura tu clave en el panel Settings > Secrets (o en Environment Variables de tu hosting).',
      },
    };
  }

  try {
    const { messages, diagnosisSummaryContext } = validation.data;
    const priorMessages = messages.slice(0, -1);
    const latestUserMessage = messages[messages.length - 1];

    const systemWithContext = diagnosisSummaryContext
      ? `${ENGINEER_SYSTEM_INSTRUCTION}\n\nContexto activo del caso en evaluación:\n${diagnosisSummaryContext}`
      : ENGINEER_SYSTEM_INSTRUCTION;

    const chat = ai.chats.create({
      model: MODEL_NAME,
      config: {
        systemInstruction: systemWithContext,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      },
      history: priorMessages.map((m) => ({
        role: m.role,
        parts: [{ text: m.text }],
      })),
    });

    const response = await withBackoff(() =>
      chat.sendMessage({ message: latestUserMessage.text })
    );

    const reply = (response.text ?? '').trim();
    if (!reply) {
      return {
        statusCode: 502,
        body: {
          code: 'EMPTY_RESPONSE',
          error: 'El agente no devolvió contenido en esta respuesta. Intenta reformular la consulta.',
        },
      };
    }

    return {
      statusCode: 200,
      body: { reply, model: MODEL_NAME },
    };
  } catch (err) {
    const details = extractApiError(err);
    return {
      statusCode: details.statusCode,
      body: {
        code: details.code,
        error: details.message,
      },
    };
  }
}
