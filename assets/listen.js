/* Reads the page aloud with the browser's own speech voices, paragraph by paragraph. */
(function () {
	'use strict';
	var ui = window.WMAP_UI, synth = window.speechSynthesis;
	if (!ui || !synth || !window.SpeechSynthesisUtterance) { return; }
	var t = ui.text, el = ui.el, RATES = [0.8, 1, 1.25, 1.5], rate = 1, blocks = [], at = 0, part = 0, run = 0, playing = false, marked = null;
	try { rate = RATES.indexOf(+localStorage.getItem('wmap-rate')) < 0 ? 1 : +localStorage.getItem('wmap-rate'); } catch (e) {}
	var SEL = 'h1,h2,h3,h4,h5,h6,p,li,blockquote,figcaption,td,th,dt,dd';
	var SKIP = 'nav,aside,header,footer,form,button,script,style,[hidden],[aria-hidden="true"],[role="navigation"],[role="dialog"],[role="complementary"],.ld-breadcrumbs,.ld-content-actions,.ld-course-status,.ld-section-heading,.screen-reader-text';

	function collect() {
		var area = document.querySelector('.learndash_content_wrap,main,[role="main"],article') || document.body;
		return [].filter.call((area.closest('main') || area).querySelectorAll(SEL), function (n) {
			return !n.closest(SKIP) && !n.querySelector(SEL) && n.getClientRects().length && /[\p{L}\p{N}]/u.test(n.innerText);
		});
	}
	function parts(n, lang) {
		var out = [];
		/* A sentence ends where a space follows, so 338.000 and 4.1% stay whole. */
		(window.WMAP_SAY(n.innerText, lang, window.WMAP.say).match(/.+?(?:[.!?;:…]+["”»)\]]*(?=\s|$)\s*|$)/g) || []).forEach(function (s) {
			while (s.length > 200) { var c = s.lastIndexOf(' ', 200); c = c < 40 ? 200 : c; out.push(s.slice(0, c)); s = s.slice(c); }
			if (out.length && (out[out.length - 1] + s).length < 160) { out[out.length - 1] += s; } else { out.push(s); }
		});
		return out;
	}
	function langOf(n) { var l = n.closest('[lang]'); return (l && l.lang) || 'en'; }
	function voiceFor(lang) {
		var v = synth.getVoices().filter(function (x) { return x.lang.slice(0, 2).toLowerCase() === lang.slice(0, 2).toLowerCase(); });
		var local = v.filter(function (x) { return x.localService; });
		v = local.length ? local : v;
		return v.filter(function (x) { return x.lang.replace('_', '-').toLowerCase() === lang.toLowerCase(); })[0] || v[0];
	}
	function mark(n) {
		if (marked) { marked.removeAttribute('data-wmap-reading'); }
		marked = n;
		if (!n) { return; }
		n.setAttribute('data-wmap-reading', '');
		var r = n.getBoundingClientRect();
		if (r.top < 90 || r.bottom > innerHeight - 90) { n.scrollIntoView({ block: 'center', behavior: 'auto' }); }
	}
	/* Pause is "cancel and remember the place": the built-in pause is unreliable on Android. */
	function hush() { run++; playing = false; synth.cancel(); }
	function speak() {
		var id = ++run, b = blocks[at];
		if (!b) { finish(true); return; }
		var lang = langOf(b), p = parts(b, lang), v = voiceFor(lang);
		if (part >= p.length) { at++; part = 0; speak(); return; }
		if (part === 0 || marked !== b) { mark(b); }
		var u = new SpeechSynthesisUtterance(p[part]);
		u.lang = lang; u.rate = rate; if (v) { u.voice = v; }
		u.onend = function () { if (id === run) { part++; speak(); } };
		u.onerror = function (e) { if (id === run && e.error !== 'canceled' && e.error !== 'interrupted') { finish(false); fail(); } };
		playing = true; speak.keep = u; synth.speak(u); draw();
	}
	function restart() { var on = playing; hush(); if (on) { setTimeout(speak, 60); } }
	function finish(done) { hush(); mark(null); var had = play.contains(play.getRootNode().activeElement); play.hidden = true; start.hidden = false; if (had) { start.focus({ preventScroll: true }); } if (done) { ui.say(t.finished); } }
	function fail() { none.hidden = false; ui.say(t.novoice); }
	function icon(d) { return '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' + d + '</svg>'; }
	var I = { play: icon('<path d="M7 4v16l13-8z"/>'), pause: icon('<path d="M6 4h4v16H6zM14 4h4v16h-4z"/>'), stop: icon('<path d="M5 5h14v14H5z"/>'), prev: icon('<path d="M5 4h3v16H5zM20 4v16L9 12z"/>'), next: icon('<path d="M16 4h3v16h-3zM4 4v16l11-8z"/>') };
	function btn(html, label, fn) { var b = el('button', { type: 'button', 'aria-label': label, title: label }); b.innerHTML = html; b.addEventListener('click', fn); return b; }

	var start = el('button', { type: 'button', 'class': 'l', title: t.listenlong });
	start.innerHTML = I.play; start.append(t.listen);
	var toggle = btn(I.pause, t.pause, function () { if (playing) { hush(); draw(); } else { speak(); } });
	var speed = btn('', t.speed, function () { rate = RATES[(RATES.indexOf(rate) + 1) % RATES.length]; try { localStorage.setItem('wmap-rate', rate); } catch (e) {} draw(); restart(); });
	speed.className = 'rate';
	function jump(d) { at = Math.max(0, Math.min(blocks.length - 1, at + d)); part = 0; mark(blocks[at]); restart(); }
	var play = el('div', { 'class': 'play', role: 'group', 'aria-label': t.listen, hidden: '' }, [
		btn(I.prev, t.prev, function () { jump(-1); }), toggle, btn(I.next, t.next, function () { jump(1); }), speed, btn(I.stop, t.stop, function () { finish(false); })
	]);
	var none = el('p', { 'class': 'none', hidden: '' }, t.novoice);
	function draw() {
		toggle.innerHTML = playing ? I.pause : I.play;
		toggle.setAttribute('aria-label', playing ? t.pause : t.resume); toggle.title = playing ? t.pause : t.resume;
		speed.textContent = rate + '×'; speed.setAttribute('aria-label', t.speed + ' ' + rate + '×');
	}
	start.addEventListener('click', function () {
		blocks = collect(); at = part = 0; none.hidden = true;
		if (!blocks.length) { return; }
		if (synth.getVoices().length && !voiceFor(langOf(blocks[0]))) { fail(); return; }
		start.hidden = true; play.hidden = false; synth.cancel(); speak(); toggle.focus({ preventScroll: true });
	});
	play.addEventListener('keydown', function (e) { if (e.key === 'Escape') { finish(false); } });
	window.addEventListener('pagehide', hush);
	synth.getVoices();

	var words = collect().reduce(function (n, b) { return n + b.innerText.trim().split(/\s+/).length; }, 0);
	if (words >= 40) { ui.bar.append(start, play, none); draw(); }
})();
