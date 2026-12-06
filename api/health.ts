import type { IncomingMessage, ServerResponse } from 'node:http';
import { getHealthStatus } from '../src/server/agentService.ts';

export default function handler(req: IncomingMessage, res: ServerResponse) {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ code: 'METHOD_NOT_ALLOWED', error: 'Método no permitido.' }));
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(getHealthStatus()));
}
