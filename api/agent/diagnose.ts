import type { IncomingMessage, ServerResponse } from 'node:http';
import { runDiagnosticAgent } from '../../src/server/agentService.ts';

type VercelRequest = IncomingMessage & { body?: unknown };

async function readJsonBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return req.body.trim() ? JSON.parse(req.body) : {};
    }
    return req.body;
  }
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req: VercelRequest, res: ServerResponse) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ code: 'METHOD_NOT_ALLOWED', error: 'Método no permitido. Usa POST.' }));
    return;
  }

  let body: unknown;
  try {
    body = await readJsonBody(req);
  } catch {
    res.statusCode = 400;
    res.end(JSON.stringify({ code: 'INVALID_JSON', error: 'El cuerpo JSON enviado no es válido.' }));
    return;
  }

  const result = await runDiagnosticAgent(body);
  res.statusCode = result.statusCode;
  res.end(JSON.stringify(result.body));
}
