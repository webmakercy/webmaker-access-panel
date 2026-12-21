/* Turns written shorthand into what a person would say, before the text goes to the voice.
   Used only for speech: the page itself is not changed. */
(function (root) {
	'use strict';
	var L = 'A-Za-zÀ-ɏͰ-Ͽἀ-῿';
	var OR = { en: 'or', el: 'ή', it: 'o', pl: 'lub', sv: 'eller', cs: 'nebo' };
	var OVER = { en: 'over', el: 'προς', it: 'su', pl: 'na', sv: 'genom', cs: 'lomeno' };
	/* < > ≤ ≥ in front of a number */
	var SIGN = {
		en: ['less than', 'more than', 'at most', 'at least'], el: ['κάτω από', 'πάνω από', 'το πολύ', 'τουλάχιστον'],
		it: ['meno di', 'più di', 'al massimo', 'almeno'], pl: ['poniżej', 'powyżej', 'co najwyżej', 'co najmniej'],
		sv: ['mindre än', 'mer än', 'högst', 'minst'], cs: ['méně než', 'více než', 'nejvýše', 'nejméně']
	};
	var ABBR = {
		en: [['e\\.\\s?g\\.', 'for example'], ['i\\.\\s?e\\.', 'that is'], ['vs\\.', 'versus'], ['No\\.(?=\\s?\\d)', 'number']],
		el: [['π\\.\\s?χ\\.', 'για παράδειγμα'], ['κ\\.\\s?λ\\.?\\s?π\\.', 'και λοιπά'], ['κ\\.\\s?ά\\.', 'και άλλα'], ['δηλ\\.', 'δηλαδή'], ['(?:No|αρ)\\.(?=\\s?\\d)', 'αριθμός']],
		it: [['ad\\s?es\\.', 'ad esempio'], ['ecc\\.', 'eccetera'], ['n\\.(?=\\s?\\d)', 'numero']],
		pl: [['np\\.', 'na przykład'], ['itp\\.', 'i tym podobne'], ['itd\\.', 'i tak dalej'], ['m\\.\\s?in\\.', 'między innymi'], ['ds\\.', 'do spraw'], ['vs\\.', 'kontra'], ['nr(?=\\s?\\d)', 'numer']],
		sv: [['t\\.\\s?ex\\.', 'till exempel'], ['bl\\.\\s?a\\.', 'bland annat'], ['d\\.\\s?v\\.\\s?s\\.', 'det vill säga'], ['vs\\.', 'mot'], ['nr(?=\\s?\\d)', 'nummer']],
		cs: [['např\\.', 'například'], ['atd\\.', 'a tak dále'], ['tzn\\.', 'to znamená'], ['č\\.(?=\\s?\\d)', 'číslo']]
	};
	var ACCENT = { 'α': 'ά', 'ε': 'έ', 'η': 'ή', 'ι': 'ί', 'ο': 'ό', 'υ': 'ύ', 'ω': 'ώ' };

	/* εκπαιδευ + τριες = εκπαιδεύτριες: the accent moves to the last vowel of the stem */
	function accentLast(stem) {
		if (/[άέήίόύώΐΰ]/i.test(stem)) { return stem; }
		return stem.replace(/([αεηιουω])([^αεηιουω]*)$/, function (m, v, rest) { return ACCENT[v] + rest; });
	}
	/* The full feminine form for "εκπαιδευτές" + "τριες", "διδάσκων" + "ουσα", "πρώτος" + "η". Null when it is not a known pattern. */
	function greekPair(word, end) {
		var m;
		if (/^τρι(α|ας|ες)$/.test(end) && (m = /^(.+)τ(ής|ή|ές|ης|η|ες|ών)$/.exec(word))) { return accentLast(m[1]) + end; }
		if (/^τριών$/.test(end) && (m = /^(.+)τ(ών|ων)$/.exec(word))) { return m[1] + end; }
		if (/^ουσ(α|ας|ες|ών)$/.test(end) && (m = /^(.+?)(ων|οντα|οντος|οντες|όντων)$/.exec(word))) { return m[1] + end; }
		if (/^(η|ή|α|ά|ης|ής|ας|άς|ες|ές|ην|ήν)$/.test(end) && word.length > 3 && (m = /^(.+?)(ος|ός|ου|ού|ους|ούς|οι|οί|ο|ό|ον|όν|ης|ής|ες|ές)$/.exec(word))) { return m[1] + end; }
		return null;
	}
	function greek(s) {
		/* In capitals the World Health Organization looks like the word "που". Skipped when the whole text is in capitals. */
		if (/[α-ω]{3}/.test(s)) {
			s = s.replace(/(^|[^Α-Ωα-ωά-ώ])((?:[Οο]|[Ττ]ον|[Σσ]τον) |\()ΠΟΥ(?![Α-Ωα-ω])/g, function (m, pre, art) { return pre + art + (/ον $/.test(art) ? 'Παγκόσμιο Οργανισμό Υγείας' : 'Παγκόσμιος Οργανισμός Υγείας'); })
				.replace(/(^|[^Α-Ωα-ωά-ώ])ΠΟΥ(?![Α-Ωα-ω])/g, '$1Παγκόσμιου Οργανισμού Υγείας')
				.replace(/(^|[^Α-Ωα-ωά-ώ])ΜΚΟ(?![Α-Ωα-ω])/g, '$1Μι Κάπα Όμικρον');
		}
		/* του/της εκπαιδευτή/τριας → του εκπαιδευτή ή της εκπαιδεύτριας */
		s = s.replace(new RegExp('(^|[^' + L + '])([Α-Ωα-ωά-ώ]{1,5})/([Α-Ωα-ωά-ώ]{1,5})(\\s+)([' + L + ']+)/([' + L + ']+)', 'g'), function (m, pre, a, b, sp, w, e) {
			var f = greekPair(w, e);
			return f ? pre + a + sp + w + ' ή ' + b.toLowerCase() + ' ' + f : m;
		});
		return s.replace(new RegExp('([' + L + ']+)/([' + L + ']+)', 'g'), function (m, w, e) {
			var f = greekPair(w, e);
			return f ? w + ' ή ' + f : m;
		}).replace(/(^|[^Α-Ωα-ωά-ώ])Ο\/Η(?![Α-Ωα-ωά-ώ])/g, '$1Ο ή η');
	}
	function italian(s) {
		return s.replace(new RegExp('([' + L + ']+)tor([ei])/(?:tr)?ic([ei])(?![' + L + '])', 'g'), '$1tor$2 o $1tric$3')
			.replace(new RegExp('([' + L + ']{3,})([oaei])/([aeio])(?![' + L + '])', 'g'), '$1$2 o $1$3');
	}
	/* Site's own list: "word = how to say it", optionally "el: word = …" */
	function own(s, lang, list) {
		String(list || '').split(/\r?\n/).forEach(function (line) {
			var m = /^\s*(?:([a-z]{2}):\s*)?(.+?)\s*=\s*(.+?)\s*$/.exec(line);
			if (!m || (m[1] && m[1] !== lang)) { return; }
			var w = m[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
			s = s.replace(new RegExp('(^|[^' + L + '0-9])' + w + '(?![' + L + '0-9])', 'g'), function (x, pre) { return pre + m[3]; });
		});
		return s;
	}
	root.WMAP_SAY = function (text, language, list) {
		var lang = String(language || 'en').slice(0, 2).toLowerCase(), s = own(' ' + text.replace(/\s+/g, ' ').trim() + ' ', lang, list);
		if (!OR[lang]) { return s.trim(); }
		var links = [];
		s = s.replace(/(?:https?:\/\/|www\.)\S+/g, function (u) { links.push(u); return '\u0001' + (links.length - 1) + '\u0001'; });
		ABBR[lang].forEach(function (a) { s = s.replace(new RegExp('(^|[^' + L + '])' + a[0], 'gi'), function (m, pre) { return pre + a[1]; }); });
		['<', '>', '≤', '≥'].forEach(function (c, i) { s = s.replace(new RegExp(c + '\\s?(?=\\d)', 'g'), SIGN[lang][i] + ' '); });
		s = s.replace(/[→←↑↓•]/g, ' ');
		/* 3/60 is a fraction. Dates, years and anything up to 12 (could be a month) stay as written. */
		s = s.replace(/(^|[^\d\/.,])(\d{1,2})\/(\d{2,3})(?![\d\/]|[.,]\d)/g, function (m, pre, a, b) { return +b > 12 ? pre + a + ' ' + OVER[lang] + ' ' + b : m; });
		if (lang === 'el') { s = greek(s); }
		if (lang === 'it') { s = italian(s); }
		if (lang === 'en') { s = s.replace(/([A-Za-z]{3,})\(s\)/g, '$1s').replace(/\band\/or\b/gi, 'and or'); }
		/* What is left: two words with a slash between them */
		var two = new RegExp('([' + L + ']{2,})-?\\s?/\\s?(?=[' + L + ']{2,})', 'g'), short = new RegExp('(^|[^' + L + '])([οΟ])/(?=[ηΗ](?![' + L + ']))', 'g');
		if (lang === 'el') { s = s.replace(short, '$1$2 ή '); }
		s = s.replace(two, '$1 ' + OR[lang] + ' ');
		if (lang === 'it') { s = s.replace(new RegExp('([' + L + ']{2,})\\s/\\s(?=[' + L + '])', 'g'), '$1 o '); }
		s = s.replace(/\u0001(\d+)\u0001/g, function (m, i) { return links[+i]; });
		return s.replace(/\s+/g, ' ').trim();
	};
})(typeof window === 'undefined' ? globalThis : window);
