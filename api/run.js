// Vercel serverless function: runs C / C++ / Java code for the Code Lab.
// Tries several compilers in order until one answers, so students never get stuck:
//   1. OnlineCompiler.io (env RUN_API_KEY; several keys allowed, comma separated; each key is tried in turn)
//   2. Wandbox  3. Judge0 CE  4. Godbolt  5. Piston (env PISTON_URL to point at your own)
// A provider that fails is skipped for 60 seconds. Optional env: RUN_C_ID, RUN_CPP_ID, RUN_JAVA_ID.
const hits = new Map(); // best-effort per-instance limiter
const LIMIT = +process.env.RUN_DAILY_LIMIT || 500, COOLDOWN = 1000;
const bad = new Map(), cache = new Map(); // provider -> skip-until; code -> recent result
const IDS = {
  c: process.env.RUN_C_ID || 'gcc-15',
  cpp: process.env.RUN_CPP_ID || 'g++-15',
  java: process.env.RUN_JAVA_ID || 'openjdk-25',
};
const clip = s => String(s == null ? '' : s).slice(0, 20000);

async function primary(lang, code, input, key) {
  const r = await fetch('https://api.onlinecompiler.io/api/run-code-sync/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: key },
    body: JSON.stringify({ compiler: IDS[lang], code, input }),
    signal: AbortSignal.timeout(20000),
  });
  const j = await r.json().catch(() => ({}));
  if (r.status === 401 || r.status === 403 || r.status === 429) throw new Error('key rejected or out of quota (' + r.status + ')');
  if (!r.ok && !('output' in j) && !('error' in j)) throw new Error(j.detail || j.message || 'compiler HTTP ' + r.status);
  const err = String(j.error || '');
  return { ok: !err && (j.exit_code === 0 || j.exit_code == null) && j.status !== 'error', stdout: clip(j.output), stderr: clip(err), time: j.time || '' };
}

let wlist = null;
async function wandboxPick(lang) {
  if (!wlist) {
    const r = await fetch('https://wandbox.org/api/list.json', { signal: AbortSignal.timeout(8000) });
    wlist = await r.json();
  }
  const want = lang === 'c' ? 'c' : lang === 'cpp' ? 'c++' : 'java';
  const pool = wlist.filter(c => String(c.language || '').toLowerCase() === want && !/head|beta|trunk/.test(c.name));
  const pick = (pool.length ? pool : wlist.filter(c => String(c.language || '').toLowerCase() === want))[0];
  if (!pick) throw new Error('no compiler');
  return pick.name;
}
async function fallback(lang, code, input) {
  const compiler = await wandboxPick(lang);
  const r = await fetch('https://wandbox.org/api/compile.json', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ compiler, code, stdin: input }), signal: AbortSignal.timeout(20000),
  });
  const j = await r.json();
  const cm = j.compiler_error || j.compiler_message || '';
  const ok = String(j.status || '0') === '0' && !j.compiler_error;
  return { ok, stdout: clip(j.program_output || ''), stderr: clip((ok ? '' : cm) + (j.program_error || '')), time: '' };
}

const J0 = { c: 103, cpp: 105, java: 91 };
async function judge0(lang, code, input) {
  const base = process.env.JUDGE0_URL || 'https://ce.judge0.com';
  const r = await fetch(base + '/submissions?base64_encoded=false&wait=true', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ source_code: code, language_id: J0[lang], stdin: input }), signal: AbortSignal.timeout(20000) });
  const j = await r.json();
  if (!j.status) throw new Error(j.error || 'judge0 bad reply');
  const ok = j.status.id === 3;
  return { ok, stdout: clip(j.stdout), stderr: clip((j.compile_output || '') + (j.stderr || '') + (ok ? '' : (j.compile_output || j.stderr ? '' : j.status.description))), time: j.time ? j.time + 's' : '' };
}
const GB = { c: process.env.GODBOLT_C_ID || 'cg142', cpp: process.env.GODBOLT_CPP_ID || 'g142' };
async function godbolt(lang, code, input) {
  if (!GB[lang]) throw new Error('no godbolt for ' + lang);
  const r = await fetch('https://godbolt.org/api/compiler/' + GB[lang] + '/compile', {
    method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({ source: code, options: { userArguments: '', executeParameters: { args: [], stdin: input }, compilerOptions: { executorRequest: true }, filters: { execute: true } } }),
    signal: AbortSignal.timeout(20000) });
  const j = await r.json();
  const txt = a => (a || []).map(x => x.text).join('\n');
  const built = j.buildResult || {};
  if (j.code === undefined && !j.stdout) throw new Error('godbolt bad reply');
  const compErr = (built.code !== undefined && built.code !== 0) || (j.didExecute === false);
  const ok = !compErr && (j.code === 0 || j.code === undefined);
  return { ok, stdout: clip(txt(j.stdout)), stderr: clip((compErr ? txt(built.stderr) || txt(j.stderr) : txt(j.stderr))), time: '' };
}
const PL = { c: 'c', cpp: 'c++', java: 'java' };
async function piston(lang, code, input) {
  const r = await fetch(process.env.PISTON_URL || 'https://emkc.org/api/v2/piston/execute', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: PL[lang], version: '*', files: [{ name: lang === 'java' ? 'Main.java' : undefined, content: code }], stdin: input }), signal: AbortSignal.timeout(20000) });
  const j = await r.json();
  if (!j.run) throw new Error(j.message || 'piston bad reply');
  const cerr = (j.compile && j.compile.code !== 0) ? (j.compile.stderr || j.compile.output || '') : '';
  const ok = !cerr && j.run.code === 0;
  return { ok, stdout: clip(j.run.stdout), stderr: clip(cerr || j.run.stderr), time: '' };
}

function providers() {
  const keys = (process.env.RUN_API_KEY || '').split(',').map(k => k.trim()).filter(Boolean), list = [];
  keys.forEach((k, i) => list.push(['online' + i, (l, c, n) => primary(l, c, n, k)]));
  list.push(['wandbox', fallback], ['judge0', judge0], ['godbolt', godbolt], ['piston', piston]);
  return list;
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  let b = req.body; if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = {}; } } b = b || {};
  const lang = String(b.lang || ''), code = String(b.code || ''), input = String(b.input || '');
  if (!IDS[lang]) return res.status(400).json({ error: 'Choose C, C++ or Java.' });
  if (!code.trim()) return res.status(400).json({ error: 'Write some code first.' });
  if (code.length > 20000) return res.status(400).json({ error: 'Code is too long (max 20,000 characters).' });
  if (input.length > 2000) return res.status(400).json({ error: 'Input is too long (max 2,000 characters).' });

  const ip = (req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x', day = new Date().toISOString().slice(0, 10), now = Date.now();
  const h = hits.get(ip) || { day, n: 0, last: 0 };
  if (h.day !== day) { h.day = day; h.n = 0; }
  if (now - h.last < COOLDOWN) return res.status(429).json({ error: 'Easy there. Wait a second and run again.' });
  if (h.n >= LIMIT) return res.status(429).json({ error: 'You have reached today\'s run limit. Try again tomorrow.' });
  h.n++; h.last = now; hits.set(ip, h);
  if (hits.size > 5000) hits.clear();

  const ck = lang + '\u0000' + input + '\u0000' + code, hit = cache.get(ck);
  if (hit && now - hit.t < 600000) return res.status(200).json(hit.r);
  const errs = [], started = Date.now();
  let list = providers(); const live = list.filter(p => !(bad.get(p[0]) > now)); if (live.length) list = live;
  for (const [name, fn] of list) {
    if (Date.now() - started > 24000) break;
    try {
      const out = await fn(lang, code, input);
      if (cache.size > 300) cache.clear(); cache.set(ck, { t: Date.now(), r: out });
      return res.status(200).json(out);
    } catch (e) { errs.push(name + ': ' + e.message); bad.set(name, Date.now() + 60000); }
  }
  return res.status(502).json({ error: 'The compilers are busy right now. Try again in a moment.', detail: process.env.RUN_DEBUG ? errs.join(' | ') : undefined });
};
