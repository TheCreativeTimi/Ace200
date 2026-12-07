// Private stats for the owner. Reads the app's own tracking from PostHog and returns a few simple numbers.
// Env (Vercel): ADMIN_KEY = a passcode you choose; POSTHOG_API_KEY = PostHog personal API key (query read access).
// Optional: POSTHOG_PROJECT_ID (default 781026), POSTHOG_HOST (default https://us.posthog.com).
let cache = { t: 0, data: null };
const pj = () => process.env.POSTHOG_PROJECT_ID || '781026';
const host = () => (process.env.POSTHOG_HOST || 'https://us.posthog.com').replace(/\/$/, '');

async function hogql(q) {
  const r = await fetch(host() + '/api/projects/' + pj() + '/query/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + process.env.POSTHOG_API_KEY },
    body: JSON.stringify({ query: { kind: 'HogQLQuery', query: q } }),
    signal: AbortSignal.timeout(15000),
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error((j.detail || j.error || 'PostHog ' + r.status).toString().slice(0, 160));
  return j.results || [];
}

const Q = {
  online: "select count(distinct distinct_id) from events where timestamp > now() - interval 5 minute",
  uniqToday: "select count(distinct distinct_id) from events where timestamp > now() - interval 1 day",
  uniq7: "select count(distinct distinct_id) from events where timestamp > now() - interval 7 day",
  uniq30: "select count(distinct distinct_id) from events where timestamp > now() - interval 30 day",
  uniqAll: "select count(distinct distinct_id) from events",
  visits: "select count(distinct properties.$session_id) from events where timestamp > now() - interval 1 day",
  visits7: "select count(distinct properties.$session_id) from events where timestamp > now() - interval 7 day",
  daily: "select toString(toDate(toTimeZone(timestamp, 'Africa/Lagos'))) as d, count(distinct distinct_id) as u, count(distinct properties.$session_id) as v from events where timestamp > now() - interval 14 day group by d order by d",
  screens: "select properties.screen as s, count() as c from events where event = '$pageview' and timestamp > now() - interval 7 day group by s order by c desc limit 8",
  actions: "select event, count() as c from events where timestamp > now() - interval 7 day and event in ('code_run','tutor_question','practice_complete','exam_complete','question_answered','past_question_open','run_in_lab','code_suggest') group by event order by c desc",
  topics: "select properties.topic as t, count() as c from events where event in ('practice_complete','question_answered') and timestamp > now() - interval 7 day and properties.topic is not null group by t order by c desc limit 6",
  courses: "select properties.course as c, count(distinct distinct_id) as u from events where event = '$pageview' and timestamp > now() - interval 7 day and properties.course is not null group by c order by u desc",
};

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const admin = process.env.ADMIN_KEY, key = req.headers['x-admin-key'] || '';
  if (!admin || !process.env.POSTHOG_API_KEY) return res.status(503).json({ error: 'Not set up yet. Add ADMIN_KEY and POSTHOG_API_KEY in Vercel.' });
  if (key !== admin) return res.status(401).json({ error: 'Wrong passcode.' });
  if (cache.data && Date.now() - cache.t < 20000) return res.status(200).json(cache.data);
  try {
    const names = Object.keys(Q), problems = [];
    const out = await Promise.all(names.map(n => hogql(Q[n]).catch(e => { problems.push(n + ': ' + e.message); return null; })));
    if (out.every(x => x === null)) throw new Error(problems[0] || 'no data');
    const R = Object.fromEntries(names.map((n, i) => [n, out[i] || []]));
    const n1 = k => (R[k] && R[k][0] && +R[k][0][0]) || 0;
    const data = {
      at: new Date().toISOString(), problems,
      online: n1('online'), today: n1('uniqToday'), week: n1('uniq7'), month: n1('uniq30'), total: n1('uniqAll'),
      visitsToday: n1('visits'), visitsWeek: n1('visits7'),
      daily: R.daily.map(r => ({ d: r[0], users: +r[1], visits: +r[2] })),
      screens: R.screens.map(r => ({ name: r[0] || '(none)', n: +r[1] })),
      actions: R.actions.map(r => ({ name: r[0], n: +r[1] })),
      topics: R.topics.map(r => ({ name: r[0], n: +r[1] })),
      courses: R.courses.map(r => ({ name: r[0], n: +r[1] })),
    };
    cache = { t: Date.now(), data };
    return res.status(200).json(data);
  } catch (e) { return res.status(502).json({ error: 'Could not read the numbers: ' + e.message }); }
};
