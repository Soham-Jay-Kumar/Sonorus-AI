import http from 'node:http';
import { explainWithOpenAI } from './explain.js';

const PORT = Number(process.env.PORT ?? 3001);
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const MAX_REQUESTS_PER_HOUR = 60;

const usage = new Map<string, { count: number; resetAt: number }>();

function getPathname(req: http.IncomingMessage): string {
  const url = new URL(req.url ?? '/', `http://${req.headers.host ?? 'localhost'}`);
  const normalized = url.pathname.replace(/\/+$/, '');
  return normalized || '/';
}

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function jsonResponse(
  res: http.ServerResponse,
  status: number,
  body: Record<string, unknown>,
) {
  res.writeHead(status, {
    'Content-Type': 'application/json',
    ...corsHeaders(),
  });
  res.end(JSON.stringify(body));
}

function readBody(req: http.IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function getClientId(req: http.IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string') return forwarded.split(',')[0].trim();
  return req.socket.remoteAddress ?? 'unknown';
}

function checkRateLimit(clientId: string): boolean {
  const now = Date.now();
  const entry = usage.get(clientId);

  if (!entry || now > entry.resetAt) {
    usage.set(clientId, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return true;
  }

  if (entry.count >= MAX_REQUESTS_PER_HOUR) return false;

  entry.count += 1;
  return true;
}

if (!OPENAI_API_KEY) {
  console.error('Missing OPENAI_API_KEY. Create a .env file in the project root.');
  process.exit(1);
}

const server = http.createServer(async (req, res) => {
  const pathname = getPathname(req);

  if (req.method === 'OPTIONS') {
    res.writeHead(204, corsHeaders());
    res.end();
    return;
  }

  if (req.method === 'GET' && pathname === '/health') {
    jsonResponse(res, 200, { ok: true });
    return;
  }

  if (req.method === 'GET' && pathname === '/') {
    jsonResponse(res, 200, {
      name: 'Sonorus AI API',
      explain: 'POST /api/explain',
    });
    return;
  }

  if (req.method === 'POST' && pathname === '/api/explain') {
    const clientId = getClientId(req);

    if (!checkRateLimit(clientId)) {
      jsonResponse(res, 429, {
        error: 'Too many requests. Please wait a bit and try again.',
      });
      return;
    }

    try {
      const raw = await readBody(req);
      const body = JSON.parse(raw) as { text?: string; pageUrl?: string };

      if (!body.text?.trim()) {
        jsonResponse(res, 400, { error: 'Missing highlighted text.' });
        return;
      }

      const explanation = await explainWithOpenAI(
        body.text.trim(),
        body.pageUrl ?? 'unknown page',
        OPENAI_API_KEY,
      );

      jsonResponse(res, 200, { explanation });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to generate explanation';
      jsonResponse(res, 500, { error: message });
    }
    return;
  }

  jsonResponse(res, 404, {
    error: `Not found: ${req.method} ${pathname}`,
  });
});

server.listen(PORT, () => {
  console.log(`Sonorus AI API running at http://localhost:${PORT}`);
});
