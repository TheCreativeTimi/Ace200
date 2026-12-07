/* Ace200 anonymous usage analytics (PostHog capture API).
   No names, no free text, no tutor questions. Each phone gets a random ID.
   Events are queued on the device and sent when online. */
(function () {
  var KEY = 'phc_sFJboywzkWJPfmVvkP2bi93QzSFGRrfSJT6v3WTzZwyC', HOST = '/ingest', QK = 'ace200.q', IK = 'ace200.id', SK = 'ace200.sess', FK = 'ace200.first';
  var debug = /[?&]debug\b/.test(location.search), queue = [], timer = null, errs = 0;
  function rd(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function wr(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function uuid7() {
    var h = Date.now().toString(16).padStart(12, '0'), r = new Uint8Array(10);
    (window.crypto || { getRandomValues: function (a) { for (var i = 0; i < a.length; i++) a[i] = Math.random() * 256; } }).getRandomValues(r);
    r[0] = (r[0] & 15) | 112; r[2] = (r[2] & 63) | 128;
    var x = Array.prototype.map.call(r, function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
    return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + x.slice(0, 4) + '-' + x.slice(4, 8) + '-' + x.slice(8, 20);
  }
  var id = rd(IK); if (!id) { id = uuid7(); wr(IK, id); }
  var first = rd(FK); if (!first) { first = String(Date.now()); wr(FK, first); }
  function session() {
    var s = null; try { s = JSON.parse(rd(SK)); } catch (e) {}
    var now = Date.now();
    if (!s || now - s.t > 30 * 60 * 1000) s = { id: uuid7(), t: now, n: 0 };
    s.t = now; s.n++; wr(SK, JSON.stringify(s)); return s;
  }
  try { queue = JSON.parse(rd(QK) || '[]'); } catch (e) { queue = []; }
  function persist() { wr(QK, JSON.stringify(queue.slice(-200))); }
  function body(items) { return JSON.stringify({ api_key: KEY, batch: items }); }
  function flush() {
    timer = null; if (!queue.length || (navigator.onLine === false)) return;
    var items = queue.slice(0, 50);
    try {
      fetch(HOST + '/batch/', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: body(items), keepalive: true })
        .then(function (r) { if (r.ok) { queue = queue.slice(items.length); persist(); if (queue.length) schedule(); } })
        .catch(function () {});
    } catch (e) {}
  }
  function schedule(ms) { if (!timer) timer = setTimeout(flush, ms || 2500); }
  function capture(name, props) {
    try {
      var s = session(), p = Object.assign({
        distinct_id: id, $session_id: s.id, $lib: 'ace200-web', $lib_version: '1',
        $host: location.host, $current_url: location.origin + ((props && props.$pathname) || '/'),
        $raw_user_agent: navigator.userAgent, $screen_width: screen.width, $screen_height: screen.height,
        $viewport_width: innerWidth, $viewport_height: innerHeight, $language: navigator.language,
        app_version: '2', display_mode: (window.matchMedia && matchMedia('(display-mode: standalone)').matches) ? 'installed' : 'browser',
        theme: document.documentElement.getAttribute('data-theme') || 'light', online: navigator.onLine !== false,
        days_since_first: Math.floor((Date.now() - Number(first)) / 864e5)
      }, props || {});
      var ev = { event: name, properties: p, timestamp: new Date().toISOString(), uuid: uuid7() };
      if (debug) console.log('[ace200 analytics]', name, props || {});
      queue.push(ev); persist(); if (queue.length >= 10) flush(); else schedule();
    } catch (e) {}
  }
  window.aceTrack = capture;
  addEventListener('online', function () { schedule(500); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'hidden' || !queue.length) return;
    try { if (navigator.sendBeacon && navigator.sendBeacon(HOST + '/batch/', new Blob([body(queue.slice(0, 50))], { type: 'text/plain' }))) { queue = queue.slice(50); persist(); } } catch (e) {}
  });
  addEventListener('appinstalled', function () { capture('app_installed'); });
  addEventListener('error', function (e) { if (errs++ < 5) capture('js_error', { message: String(e.message || '').slice(0, 120), where: String(e.filename || '').split('/').pop() + ':' + e.lineno }); });
  if (queue.length) schedule(4000);
})();
