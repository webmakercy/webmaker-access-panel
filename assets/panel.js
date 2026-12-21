/* WebMaker Access Panel. No outside requests; choices stay in localStorage on the visitor's device. */
(function () {
	'use strict';
	var cfg = window.WMAP;
	if (!cfg || document.querySelector('wm-access') || window.self !== window.top) { return; }
	var t = cfg.text, root = document.documentElement, KEY = 'wmap', state = {};
	try { state = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; } catch (e) {}

	var host = document.createElement('wm-access');
	host.setAttribute('role', 'region');
	host.setAttribute('aria-label', t.title);
	var sh = host.attachShadow({ mode: 'open' });
	var side = cfg.side === 'right' ? 'right' : 'left';
	var style = document.createElement('style');
	style.textContent = ':host{all:initial;position:fixed;' + side + ':16px;bottom:' + (+cfg.offset || 0) + 'px;z-index:99990;font:16px/1.4 system-ui,"Segoe UI",Arial,sans-serif;--c:' + (/^#[0-9a-f]{3,6}$/i.test(cfg.color) ? cfg.color : '#1F2937') + '}' +
		'*{box-sizing:border-box;font-family:inherit}[hidden]{display:none!important}' +
		'button{font-size:16px;cursor:pointer;color:#1a1a1a;background:#fff;border:1px solid #6b6b6b;border-radius:8px;min-height:44px;padding:8px 12px}' +
		'button:focus-visible,h2:focus-visible{outline:3px solid #fff;outline-offset:0;box-shadow:0 0 0 6px #000}' +
		'.open{width:52px;height:52px;padding:0;border:2px solid #fff;border-radius:14px;background:var(--c);color:#fff;box-shadow:0 2px 10px rgba(0,0,0,.35);display:grid;place-items:center}' +
		'.bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;max-width:calc(100vw - 32px);flex-direction:' + (side === 'right' ? 'row-reverse' : 'row') + '}.bar .l{background:var(--c);color:#fff;border:2px solid #fff;border-radius:14px;height:52px;padding:0 16px;font-weight:600;box-shadow:0 2px 10px rgba(0,0,0,.35);display:flex;align-items:center;gap:8px}' +
		'.play{display:flex;align-items:center;gap:6px;background:#fff;color:#1a1a1a;border:2px solid var(--c);border-radius:14px;padding:4px;box-shadow:0 2px 10px rgba(0,0,0,.35)}.play button{width:44px;height:44px;padding:0;display:grid;place-items:center}.play .rate{width:60px;font-weight:600}.none{background:#fff;color:#1a1a1a;border:2px solid var(--c);border-radius:10px;margin:0;padding:8px 10px;max-width:230px}' +
		'.panel{position:absolute;' + side + ':0;bottom:62px;width:min(330px,calc(100vw - 32px));max-height:calc(100vh - ' + ((+cfg.offset || 0) + 80) + 'px);overflow:auto;background:#fff;color:#1a1a1a;border:2px solid var(--c);border-radius:14px;padding:14px;box-shadow:0 8px 30px rgba(0,0,0,.35)}' +
		'.top,.row{display:flex;align-items:center;justify-content:space-between;gap:8px}h2{font-size:19px;margin:0}' +
		'.row{margin-top:12px}.name{font-weight:600}.step{display:flex;align-items:center;gap:8px}.step button{min-width:44px;font-weight:700}output{min-width:52px;text-align:center}' +
		'.seg{display:flex;gap:6px;margin-top:6px}.seg button{flex:1}.list{display:grid;gap:6px;margin-top:12px}' +
		'.sw{display:flex;justify-content:space-between;align-items:center;text-align:' + 'start;width:100%}.sw i{width:40px;height:22px;border:2px solid #555;border-radius:12px;position:relative;flex:none}.sw i::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:#555}' +
		'[aria-pressed=true]{background:var(--c);color:#fff;border-color:var(--c)}[aria-pressed=true] i{border-color:#fff}[aria-pressed=true] i::after{left:20px;background:#fff}' +
		'button[aria-disabled=true]{color:#595959;border-style:dashed;cursor:default}.reset{width:100%;margin-top:12px;font-weight:600}p{font-size:14px;margin:10px 0 0;color:#444}.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}' +
		'.guide{position:fixed;left:0;right:0;height:44px;border-top:3px solid #ffe45c;border-bottom:3px solid #ffe45c;outline:2px solid #000;pointer-events:none}' +
		'@media (forced-colors:active){[aria-pressed=true]{border-width:4px}}@media (max-height:520px){.panel{bottom:0;' + side + ':60px;max-height:calc(100vh - ' + ((+cfg.offset || 0) + 12) + 'px)}}';
	function el(tag, attrs, kids) {
		var n = document.createElement(tag);
		Object.keys(attrs || {}).forEach(function (k) { n.setAttribute(k, attrs[k]); });
		[].concat(kids || []).forEach(function (k) { n.append(k); });
		return n;
	}
	var opener = el('button', { type: 'button', 'class': 'open', 'aria-expanded': 'false', 'aria-controls': 'p', 'aria-label': t.open, title: t.open });
	opener.innerHTML = '<svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20 8.5 6 14 20M5 15.5h7"/><circle cx="21.5" cy="15.5" r="4.5"/><path d="M26 11v9M4 26.5h24"/></svg>';
	var title = el('h2', { tabindex: '-1' }, t.title);
	var close = el('button', { type: 'button' }, t.close);
	var live = el('div', { 'class': 'sr', role: 'status' });
	var out = el('output', {});
	var minus = el('button', { type: 'button', 'aria-label': t.smaller }, '−');
	var plus = el('button', { type: 'button', 'aria-label': t.larger }, '+');
	var seg = el('div', { 'class': 'seg', role: 'group', 'aria-labelledby': 'cl' });
	var list = el('div', { 'class': 'list' });
	var guide = el('div', { 'class': 'guide', 'aria-hidden': 'true', hidden: '' });
	var PCT = ['100%', '115%', '130%', '150%'], buttons = [];

	function choice(parent, key, value, label, sw) {
		var b = el('button', { type: 'button', 'aria-pressed': 'false' }, sw ? [label, el('i', { 'aria-hidden': 'true' })] : label);
		if (sw) { b.className = 'sw'; }
		b.addEventListener('click', function () { set(key, sw ? (state[key] ? 0 : 1) : value); });
		buttons.push([b, key, value]);
		parent.append(b);
	}
	choice(seg, 'contrast', 0, t.off); choice(seg, 'contrast', 'dark', t.dark); choice(seg, 'contrast', 'light', t.light);
	['spacing', 'font', 'links', 'motion', 'cursor', 'guide'].forEach(function (k) { choice(list, k, 1, t[k], true); });
	var reset = el('button', { type: 'button', 'class': 'reset' }, t.reset);

	var panel = el('div', { id: 'p', 'class': 'panel', hidden: '' }, [
		el('div', { 'class': 'top' }, [title, close]),
		el('div', { 'class': 'row' }, [el('span', { 'class': 'name' }, t.size), el('div', { 'class': 'step' }, [minus, out, plus])]),
		el('div', { 'class': 'row name', id: 'cl' }, t.contrast), seg, list, reset, el('p', {}, t.note)
	]);

	function draw() {
		['size', 'contrast', 'spacing', 'font', 'links', 'motion', 'cursor', 'guide'].forEach(function (k) {
			if (state[k]) { root.setAttribute('data-wmap-' + k, state[k]); } else { root.removeAttribute('data-wmap-' + k); }
		});
		var s = Math.min(3, Math.max(0, +state.size || 0));
		out.textContent = PCT[s];
		minus.setAttribute('aria-disabled', s === 0); plus.setAttribute('aria-disabled', s === 3);
		buttons.forEach(function (b) { b[0].setAttribute('aria-pressed', String((state[b[1]] || 0) === b[2])); });
		guide.hidden = !state.guide;
	}
	function set(k, v) {
		if (v) { state[k] = v; } else { delete state[k]; }
		try { if (Object.keys(state).length) { localStorage.setItem(KEY, JSON.stringify(state)); } else { localStorage.removeItem(KEY); } } catch (e) {}
		draw();
		window.dispatchEvent(new Event('resize'));
	}
	function show(on, refocus) {
		panel.hidden = !on; opener.setAttribute('aria-expanded', String(on));
		if (on) { title.focus(); } else if (refocus) { opener.focus(); }
	}
	minus.addEventListener('click', function () { set('size', Math.max(0, (+state.size || 0) - 1)); });
	plus.addEventListener('click', function () { set('size', Math.min(3, (+state.size || 0) + 1)); });
	reset.addEventListener('click', function () { state = {}; set('size', 0); live.textContent = ''; setTimeout(function () { live.textContent = t.done; }, 100); });
	opener.addEventListener('click', function () { show(panel.hidden, true); });
	close.addEventListener('click', function () { show(false, true); });
	host.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); show(false, true); } });
	document.addEventListener('pointerdown', function (e) { if (!panel.hidden && e.composedPath().indexOf(host) < 0) { show(false, false); } });
	function moveGuide(y) { if (state.guide) { guide.style.top = Math.max(0, y - 22) + 'px'; } }
	document.addEventListener('pointermove', function (e) { moveGuide(e.clientY); }, { passive: true });
	document.addEventListener('focusin', function (e) { if (e.target !== host && e.target.getBoundingClientRect) { var r = e.target.getBoundingClientRect(); moveGuide(r.top + r.height / 2); } });

	var bar = el('div', { 'class': 'bar' }, opener);
	sh.append(style, bar, panel, live, guide);
	guide.style.top = '40%';
	draw();
	document.body.append(host);
	window.WMAP_UI = { el: el, bar: bar, text: t, say: function (m) { live.textContent = ''; setTimeout(function () { live.textContent = m; }, 100); } };
})();
