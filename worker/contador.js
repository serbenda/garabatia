// Garabatia — "Arcoíris para Lucas" counter, a Cloudflare Worker at https://api.garabatia.com
//   GET  /arcoiris  → {"total": n}
//   POST /arcoiris  → adds one rainbow and returns {"total": n}
// It stores two things in D1: the running total, and per visitor and day a hash of IP + date + secret
// salt (never the IP itself) to cap how many rainbows one connection can add in a day.
const ORIGINS = ['https://garabatia.com', 'http://localhost:8000'];
const PER_DAY = 40;

function cors(origin) {
  return {
    'Access-Control-Allow-Origin': ORIGINS.includes(origin) ? origin : ORIGINS[0],
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Vary': 'Origin',
    'Cache-Control': 'no-store',
    'Content-Type': 'application/json; charset=utf-8'
  };
}

async function digest(text) {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hash).slice(0, 16), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function total(env) {
  const row = await env.DB.prepare("SELECT n FROM contador WHERE id = 'arcoiris'").first();
  return row ? row.n : 0;
}

export default {
  async fetch(req, env) {
    const url = new URL(req.url);
    const origin = req.headers.get('Origin') || '';
    const headers = cors(origin);
    const reply = (body, status = 200) => new Response(JSON.stringify(body), { status, headers });

    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
    if (url.pathname !== '/arcoiris') return reply({ error: 'not found' }, 404);
    if (req.method === 'GET') return reply({ total: await total(env) });
    if (req.method !== 'POST') return reply({ error: 'method' }, 405);
    if (!ORIGINS.includes(origin)) return reply({ error: 'origin' }, 403);

    const day = new Date().toISOString().slice(0, 10);
    const ip = req.headers.get('CF-Connecting-IP') || '';
    const key = await digest(ip + '|' + day + '|' + (env.SALT || ''));
    const seen = await env.DB
      .prepare('INSERT INTO visitas (clave, dia, n) VALUES (?1, ?2, 1) ON CONFLICT(clave) DO UPDATE SET n = n + 1 RETURNING n')
      .bind(key, day).first();
    if (seen && seen.n > PER_DAY) return reply({ total: await total(env), limited: true });

    const row = await env.DB.prepare("UPDATE contador SET n = n + 1 WHERE id = 'arcoiris' RETURNING n").first();
    if (Math.random() < 0.02) await env.DB.prepare('DELETE FROM visitas WHERE dia < ?1').bind(day).run();
    return reply({ total: row ? row.n : 0 });
  }
};
