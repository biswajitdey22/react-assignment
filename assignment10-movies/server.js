import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from assignment10-movies directory if present
const loadDotEnv = () => {
  const envPath = path.join(__dirname, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIndex = trimmed.indexOf('=');
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
};

loadDotEnv();

const PORT = Number(process.env.OMDB_PROXY_PORT || 3003);
const OMDB_API_KEY = (
  process.env.OMDB_API_KEY ||
  process.env.VITE_OMDB_API_KEY ||
  '39f20217'
).trim();
const OMDB_BASE_URL = 'https://www.omdbapi.com/';

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type'
  });
  res.end(JSON.stringify(payload));
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const parsedUrl = new URL(req.url || '/', `http://localhost:${PORT}`);

  // Health check
  if (parsedUrl.pathname === '/api/health') {
    sendJson(res, 200, { status: 'ok', service: 'cinescope-omdb-proxy' });
    return;
  }

  // Proxy search: GET /api/movies/search?s=...&page=...&type=...&y=...
  if (parsedUrl.pathname === '/api/movies/search' && req.method === 'GET') {
    const s = (parsedUrl.searchParams.get('s') || '').trim();
    const page = parsedUrl.searchParams.get('page') || '1';
    const type = parsedUrl.searchParams.get('type') || '';
    const y = parsedUrl.searchParams.get('y') || '';

    if (!s) {
      sendJson(res, 400, { Response: 'False', Error: 'Missing search query.' });
      return;
    }

    const upstreamParams = new URLSearchParams({
      apikey: OMDB_API_KEY,
      s,
      page
    });
    if (type) upstreamParams.set('type', type);
    if (y) upstreamParams.set('y', y);

    try {
      const upstreamRes = await fetch(`${OMDB_BASE_URL}?${upstreamParams.toString()}`);
      const data = await upstreamRes.json();
      sendJson(res, upstreamRes.status, data);
    } catch (err) {
      sendJson(res, 502, {
        Response: 'False',
        Error: err.message || 'Upstream OMDb request failed.'
      });
    }
    return;
  }

  // Proxy movie details: GET /api/movies/details?i=tt...
  if (parsedUrl.pathname === '/api/movies/details' && req.method === 'GET') {
    const imdbID = (parsedUrl.searchParams.get('i') || '').trim();
    if (!imdbID) {
      sendJson(res, 400, { Response: 'False', Error: 'Missing IMDb ID.' });
      return;
    }

    const upstreamParams = new URLSearchParams({
      apikey: OMDB_API_KEY,
      i: imdbID,
      plot: 'full'
    });

    try {
      const upstreamRes = await fetch(`${OMDB_BASE_URL}?${upstreamParams.toString()}`);
      const data = await upstreamRes.json();
      sendJson(res, upstreamRes.status, data);
    } catch (err) {
      sendJson(res, 502, {
        Response: 'False',
        Error: err.message || 'Upstream OMDb details request failed.'
      });
    }
    return;
  }

  sendJson(res, 404, { Response: 'False', Error: 'Endpoint not found.' });
});

server.listen(PORT, () => {
  console.log(`CineScope OMDb Backend Proxy running on http://localhost:${PORT}`);
});
