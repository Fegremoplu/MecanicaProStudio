import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import {
  buildDiagnosticPrompt,
  extractApiError,
  parseDiagnosticJson,
  validateChatInput,
  validateDiagnoseInput,
} from './src/server/agentHelpers.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MODEL_NAME = 'gemini-4-hydrogen';

const ENGINEER_SYSTEM_INSTRUCTION = `Eres el Agente Técnico Principal de MecánicaPro Studio, especialista en ingeniería mecánica automotriz, termodinámica de motores, sistemas de inyección electrónica OBD-II, redes CAN Bus, transmisión, frenado y metrología de taller.
Responde siempre en español técnico claro, preciso y verificable para mecánicos e ingenieros.
Reglas técnicas obligatorias:
1. Prioriza seguridad operativa antes de recomendar pruebas invasivas (combustible a alta presión, circuitos híbridos/EV, sistemas de enfriamiento presurizados, gatos y torres).
2. Incluye rangos de medición concretos (voltios, ohmios, bar/psi, mm, grados, STFT/LTFT %) cuando sean pertinentes.
3. Si el caso requiere confirmación en banco o vehículo, indica exactamente cómo aislar el componente sin cambiar piezas a ciegas.
4. No inventes especificaciones específicas de fabricante si no fueron proporcionadas; indica rangos típicos de ingeniería cuando corresponda.
5. Mantén las listas concisas y accionables (máximo 3 causas probables, 4 pasos de verificación y 3–4 mediciones instrumentales clave).`;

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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      configured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    });
  });

  app.post('/api/agent/diagnose', async (req, res) => {
    const validation = validateDiagnoseInput(req.body);
    if (!validation.ok) {
      res.status(400).json({ code: 'VALIDATION_ERROR', error: validation.error });
      return;
    }

    const ai = createAiClient();
    if (!ai) {
      res.status(400).json({
        code: 'API_KEY_MISSING',
        error:
          'No se detectó GEMINI_API_KEY en el servidor. Configura tu clave en el panel Settings > Secrets de AI Studio.',
      });
      return;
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
      res.json({ diagnosis, model: MODEL_NAME });
    } catch (err) {
      const details = extractApiError(err);
      res.status(details.statusCode).json({
        code: details.code,
        error: details.message,
      });
    }
  });

  app.post('/api/agent/chat', async (req, res) => {
    const validation = validateChatInput(req.body);
    if (!validation.ok) {
      res.status(400).json({ code: 'VALIDATION_ERROR', error: validation.error });
      return;
    }

    const ai = createAiClient();
    if (!ai) {
      res.status(400).json({
        code: 'API_KEY_MISSING',
        error:
          'No se detectó GEMINI_API_KEY en el servidor. Configura tu clave en el panel Settings > Secrets de AI Studio.',
      });
      return;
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
        res.status(502).json({
          code: 'EMPTY_RESPONSE',
          error: 'El agente no devolvió contenido en esta respuesta. Intenta reformular la consulta.',
        });
        return;
      }

      res.json({ reply, model: MODEL_NAME });
    } catch (err) {
      const details = extractApiError(err);
      res.status(details.statusCode).json({
        code: details.code,
        error: details.message,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`MecánicaPro Studio server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start MecánicaPro Studio server:', err);
  process.exit(1);
});
