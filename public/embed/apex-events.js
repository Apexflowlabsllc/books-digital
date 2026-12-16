/*! Apex first-party funnel tracker (about 2 KB). No cookies, no storage, no third party: it sends small named events with navigator.sendBeacon
   to Apex's own /api/v1/events, where a daily-rotating anonymous hash stands in for the visitor. It sends nothing when the browser says
   Do Not Track or Global Privacy Control, and nothing from pages that hold accounts or admin tools.
   Use:  window.apexTrack('play_open', { game: 'race' })   -   page views, route changes and clicks on links to other Apex sites are automatic.
   Any element with data-track="name" also reports a cta_click with id=name. */
(function () {
  if (window.apexTrack) return;
  var nav = navigator;
  // Consent: a visitor who pressed "Decline optional" on the cookie banner (stored under afl-cookie-choice) is never measured.
  function declined() { try { return localStorage.getItem('afl-cookie-choice') === 'declined'; } catch (e) { return false; } }
  if (declined()) { window.apexTrack = function () {}; return; }
  if (nav.doNotTrack === '1' || window.doNotTrack === '1' || nav.globalPrivacyControl) { window.apexTrack = function () {}; return; }
  var host = location.hostname.toLowerCase();
  var APEX = /(^|\.)apexflowlabs\.com$|(^|\.)apexflowaivideogenerator\.com$|(^|\.)spikercarpetandtilecare\.com$|(^|\.)myshopify\.com$/;
  var PREVIEW = /\.vercel\.app$/.test(host);
  if (!APEX.test(host) && !PREVIEW) { window.apexTrack = function () {}; return; }
  var sameOrigin = /^(www\.)?apexflowlabs\.com$/.test(host);
  var url = (sameOrigin ? '' : 'https://www.apexflowlabs.com') + '/api/v1/events';
  var SKIP = /^\/(admin|auth|account|api|callback|verify|sign-in|sign-up|forgot-password|reset-password)(\/|$)/;
  var q = new URLSearchParams(location.search);
  var site = (window.self !== window.top && q.get('from')) || host;
  var queue = [], timer = 0, lastPath = '';

  function flush() {
    timer = 0;
    if (!queue.length) return;
    var body = JSON.stringify({ events: queue.splice(0, 10) });
    try {
      if (nav.sendBeacon && nav.sendBeacon(url, new Blob([body], { type: 'text/plain' }))) return;
    } catch (e) {}
    try { fetch(url, { method: 'POST', body: body, keepalive: true, mode: 'no-cors', headers: { 'Content-Type': 'text/plain' } }); } catch (e) {}
  }
  function track(name, props) {
    if (SKIP.test(location.pathname) || declined()) return;
    queue.push({ n: name, p: location.pathname, s: site, x: props });
    if (queue.length >= 10) flush(); else if (!timer) timer = setTimeout(flush, 1200);
  }
  function pageView() {
    if (location.pathname === lastPath) return;
    lastPath = location.pathname;
    var utm = {}, k, keys = ['utm_source', 'utm_medium', 'utm_campaign'];
    for (var i = 0; i < keys.length; i++) { k = keys[i]; if (q.get(k)) utm[k.replace('utm_', 'u_')] = q.get(k).slice(0, 60); }
    track('page_view', utm);
  }

  window.apexTrack = track;
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') flush(); });
  window.addEventListener('pagehide', flush);

  // single-page navigations (Next.js and the city) change the path without a reload
  ['pushState', 'replaceState'].forEach(function (m) {
    var orig = history[m];
    history[m] = function () { var r = orig.apply(this, arguments); setTimeout(pageView, 0); return r; };
  });
  window.addEventListener('popstate', function () { setTimeout(pageView, 0); });

  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('[data-track-checkout],[data-track],a[href]') : null;
    if (!t) return;
    if (t.hasAttribute('data-track-checkout')) { track('checkout_start', { entry: 'shopify' }); flush(); return; }
    // A second click closes the preview. Only count opening it.
    if (t.tagName === 'SUMMARY' && t.parentElement && t.parentElement.open) return;
    var id = t.getAttribute('data-track');
    if (id) return track('cta_click', { id: id.slice(0, 40) });
    try {
      var to = new URL(t.href, location.href).hostname.toLowerCase();
      if (to !== host && APEX.test(to)) track('cta_click', { to: to.replace(/^www\./, '') });
    } catch (err) {}
  }, true);

  window.addEventListener('apex:cart-added', function () { track('cta_click', { id: 'cart_added' }); });
  pageView();
})();
