// src/query.ts
var e = /* @__PURE__ */ "via.viale.piazza.piazzale.piazzetta.corso.largo.vicolo.strada.contrada.traversa.lungomare.borgata.localita.vico.cascina.vocabolo.podere.frazione.cortile.regione.salita.corte.borgo.vicoletto.rione.villaggio.contra.nucleo.galleria.discesa.stradello.calle.chiasso.rampa".split("."), t = {
	"v.le": "viale",
	"p.zza": "piazza",
	"p.le": "piazzale",
	"c.so": "corso",
	"l.go": "largo",
	"v.": "via",
	v: "via"
};
function n(e) {
	let n = /^(v\.le|p\.zza|p\.le|c\.so|l\.go|v\.?)(?=\s+\S|$)/i.exec(e.trim());
	if (!n) return e.trim();
	let r = n[1].toLowerCase();
	if ((r === "v" || r === "v.") && n[0].length === e.trim().length) return e.trim();
	let i = t[r];
	return (n[1] === n[1].toUpperCase() ? i.toUpperCase() : i) + e.trim().slice(n[0].length);
}
var r = /^(?:[a-z]|bis|ter|quater|quinquies|sexies)$/i, i = /^(\d+)(?:\/?([a-z]+)|\/(\d+))?$/i, a = [
	"rosso",
	"bis",
	"ter",
	"quater",
	"quinquies",
	"sexies"
];
function o(e) {
	let t = e.toLowerCase();
	return t.length >= 2 && a.some((e) => e.length > t.length && e.startsWith(t));
}
function s(e) {
	let t = e.trim().replace(/[,;]+$/, "").replace(/(\d)\s*\/\s*/g, "$1/").replace(/(\d)\/$/, "$1").split(/\s+/).filter(Boolean), n = { street: t.join(" ") }, a = t.length;
	if (a === 0) return n;
	let c = t[a - 1];
	if (a > 1 && /^km\.?$/i.test(c)) return { street: t.slice(0, a - 1).join(" ") };
	if (a > 1 && o(c)) {
		let e = s(t.slice(0, a - 1).join(" "));
		if (e.number !== void 0) return e;
	}
	let l = /^km\.?(\d+(?:[.,]\d+)?)$/i.exec(c);
	if (l && a > 1) return {
		street: t.slice(0, a - 1).join(" "),
		metrico: l[1]
	};
	if (a > 2 && /^km\.?$/i.test(t[a - 2]) && /^\d+(?:[.,]\d+)?$/.test(c)) return {
		street: t.slice(0, a - 2).join(" "),
		metrico: c
	};
	let u = a, d, f;
	u > 1 && /^(?:r|rosso)$/i.test(t[u - 1]) && /^\d+/.test(t[u - 2]) && (d = "R", u--), u > 1 && r.test(t[u - 1]) && /^\d+$/.test(t[u - 2]) && (f = t[u - 1].toUpperCase(), u--);
	let p = i.exec(t[u - 1]);
	if (!p) return n;
	let m = p[2] && !o(p[2]) ? p[2].toUpperCase() : void 0;
	if (p[3] !== void 0) {
		if (f) return n;
		f = p[3];
	} else if (m) {
		if (f) return n;
		if (m === "R" || m === "ROSSO") {
			if (d) return n;
			d = "R";
		} else if (r.test(m)) f = m;
		else return n;
	}
	let h = {
		street: t.slice(0, u - 1).join(" "),
		number: Number(p[1])
	};
	return f && (h.suffix = f), d && (h.specificita = d), h;
}
// src/fuzzy.ts
function c(e, t) {
	if (e === t) return 1;
	if (!e.length || !t.length) return 0;
	let n = Math.max(0, Math.floor(Math.max(e.length, t.length) / 2) - 1), r = Array(e.length).fill(!1), i = Array(t.length).fill(!1), a = 0;
	for (let o = 0; o < e.length; o++) {
		let s = Math.max(0, o - n), c = Math.min(t.length - 1, o + n);
		for (let n = s; n <= c; n++) if (!i[n] && e[o] === t[n]) {
			r[o] = !0, i[n] = !0, a++;
			break;
		}
	}
	if (a === 0) return 0;
	let o = 0, s = 0;
	for (let n = 0; n < e.length; n++) if (r[n]) {
		for (; !i[s];) s++;
		e[n] !== t[s] && o++, s++;
	}
	let c = a, l = (c / e.length + c / t.length + (c - o / 2) / c) / 3, u = 0;
	for (; u < 4 && u < e.length && u < t.length && e[u] === t[u];) u++;
	return l + u * .1 * (1 - l);
}
function l(e, t, n) {
	if (Math.abs(e.length - t.length) > n) return n + 1;
	let r = [], i = Array.from({ length: t.length + 1 }, (e, t) => t);
	for (let a = 1; a <= e.length; a++) {
		let o = [a], s = a;
		for (let n = 1; n <= t.length; n++) {
			let c = e[a - 1] === t[n - 1] ? 0 : 1, l = Math.min(i[n] + 1, o[n - 1] + 1, i[n - 1] + c);
			a > 1 && n > 1 && e[a - 1] === t[n - 2] && e[a - 2] === t[n - 1] && (l = Math.min(l, r[n - 2] + 1)), o.push(l), l < s && (s = l);
		}
		if (s > n && Math.min(...i) > n) return n + 1;
		r = i, i = o;
	}
	return Math.min(i[t.length], n + 1);
}
function u(e) {
	return e.length < 4 ? 0 : e.length < 8 ? 1 : 2;
}
function d(e, t, n) {
	let r = e.length, i = t.length, a = (i, a) => {
		let o = e[i], s = u(o), c = l(o, n.lastIsPrefix && i === r - 1 ? t[a].slice(0, o.length) : t[a], s);
		return c <= s ? c : null;
	}, o = Array.from({ length: r + 1 }, () => Array(i + 1).fill(null));
	for (let e = 0; e <= i; e++) o[r][e] = 0;
	for (let e = r - 1; e >= 0; e--) for (let t = i - 1; t >= 0; t--) {
		let n = o[e][t + 1], r = a(e, t), i = o[e + 1][t + 1];
		r !== null && i !== null && (n === null || r + i < n) && (n = r + i), o[e][t] = n;
	}
	let s = o[0][0];
	return s === null ? null : { errors: s };
}
function f(t) {
	let n = null, r = 2, i = !1;
	for (let a of e) {
		let e = l(t, a, 1);
		e > 1 || (e < r ? (r = e, n = a, i = !1) : e === r && (i = !0));
	}
	return i ? null : n;
}
// src/normalize.ts
function p(e) {
	return e.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N} '-]/gu, "").replace(/\s+/g, " ").trim();
}
function m(e) {
	return e.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N} -]/gu, " ").replace(/\s+/g, " ").trim();
}
var h = (e) => e.replace(/’/g, "'").replace(/[ßẞ]/g, "ss"), g = (e) => p(h(e)), _ = (e) => m(h(e)), v = [
	"exact",
	"prefix",
	"wordPrefix",
	"substring",
	"fuzzy"
], y = /* @__PURE__ */ new Set([
	" ",
	"-",
	"'"
]);
function b(e, t) {
	if (!t) return;
	if (e === t) return "exact";
	if (e.startsWith(t)) return "prefix";
	let n = e.indexOf(t, 1);
	if (!(n < 0)) {
		for (; n > 0; n = e.indexOf(t, n + 1)) if (y.has(e[n - 1])) return "wordPrefix";
		return "substring";
	}
}
function x(e, t) {
	let n = v.indexOf(e.rank.matchClass) - v.indexOf(t.rank.matchClass);
	if (n) return n;
	if (e.rank.matchClass === "fuzzy") {
		let n = (t.rank.similarity ?? 1) - (e.rank.similarity ?? 1);
		if (n) return n;
	}
	return (e.count !== void 0 && t.count !== void 0 ? t.count - e.count : 0) || e.name.length - t.name.length || S(e.id, t.id);
}
function S(e, t) {
	let [n, r] = typeof e == "string" || typeof t == "string" ? [String(e), String(t)] : [e, t];
	return n < r ? -1 : +(n > r);
}
var C = {
	exact: 1,
	prefix: .8,
	wordPrefix: .6,
	substring: .4,
	fuzzy: .2
};
function w(e) {
	let t = C[e.matchClass];
	return e.matchClass === "fuzzy" ? t * (e.similarity ?? 1) : t;
}
// src/geocoder.ts
var T = 3, E = .94, D = 10;
function O({ gazetteer: e, addresses: t }) {
	let n = async (t, n) => {
		let r = await e.search(t, {
			limit: D,
			signal: n
		});
		if (A(t) < 2 || j(t)) return {
			comuni: r.filter((e) => e.rank.matchClass === "exact"),
			offers: []
		};
		let i = r[0];
		if (!i) return {
			comuni: [],
			offers: []
		};
		let { matchClass: a, similarity: o = 1 } = i.rank;
		if (a === "exact" || a === "prefix") return {
			comuni: r.filter((e) => e.rank.matchClass === a),
			offers: []
		};
		if (a === "fuzzy") {
			let e = r.filter((e) => e.name === i.name);
			if (e.length === r.length || o >= E) return {
				comuni: e,
				offers: []
			};
		}
		return {
			comuni: [],
			offers: r
		};
	}, r = async (e, t) => {
		let r = e.split(",").map((e) => e.trim()).filter(Boolean);
		if (r.length < 2) return {
			readings: [],
			offers: []
		};
		let i = [[r[0], r.slice(1).join(", ")], [r.at(-1), r.slice(0, -1).join(", ")]], a = [];
		for (let [e, r] of i) g(e) && _(r) && a.push({
			...await n(e, t),
			address: r
		});
		let o = a.flatMap((e) => e.comuni.map(k)), s = Math.min(...o), c = a.flatMap(({ comuni: e, address: t }) => e.filter((e) => k(e) === s).map((e) => ({
			comune: e,
			address: t
		})));
		return {
			readings: c,
			offers: c.length ? [] : a.flatMap((e) => e.offers)
		};
	}, i = async (t, n) => {
		let r = t.split(/\s+/);
		for (let t = r.length - 1; t >= 1; t--) {
			let i = r.slice(t).join(" ");
			if (!j(i)) continue;
			let a = (await e.search(r.slice(0, t).join(" "), {
				limit: D,
				signal: n
			})).filter((e) => e.rank.matchClass === "exact");
			if (a.length) return a.map((e) => ({
				comune: e,
				address: i
			}));
		}
		return [];
	}, a = async (t, n) => {
		if (!j(t)) return [];
		let r = t.split(/\s+/);
		for (let t = 2; t < r.length; t++) {
			if (A(r[t]) === 0) continue;
			let i = (await e.search(r.slice(t).join(" "), {
				limit: D,
				signal: n
			})).filter((e) => e.rank.matchClass === "exact"), a = r.slice(0, t).join(" ");
			if (i.length) return i.map((e) => ({
				comune: e,
				address: a
			}));
		}
		return [];
	}, o = async (e, n, r, i) => {
		let a = (await Promise.all(e.map((e) => t.suggest(e.comune.featureId, e.address, {
			limit: r,
			signal: i
		})))).map((t, r) => {
			let { comune: i, address: a } = e[r], o = ne(t, a);
			return t.map((e, t) => ({
				result: te(e, i, n.has(i.name)),
				tier: o[t]
			}));
		}), o = /* @__PURE__ */ new Set(), s = [];
		for (let e of ie(a)) {
			let t = `${e.type}|${e.codiceIstat}|${e.streetId}|${e.label}`;
			if (!o.has(t) && (o.add(t), s.push(e), s.length === r)) break;
		}
		return s;
	}, s = async (e, t, n) => {
		let r = M(e), i = r.slice(0, T), a = await o(i, ee(r), t, n);
		return a.length ? a : N(i.map((e) => e.comune)).slice(0, t);
	}, c = async (t, n, o) => {
		if (t.includes(",")) {
			let { readings: e, offers: i } = await r(t, o);
			if (e.length) return s(e, n, o);
			if (i.length) return N(i).slice(0, n);
		}
		let c = await e.search(t, {
			limit: n,
			signal: o
		}), l = c[0]?.rank.matchClass;
		if (l === "exact" || l === "prefix") return c;
		let u = await i(t, o);
		return u.length || (u = await a(t, o)), u.length ? s(u, n, o) : c;
	};
	return { async suggest(e, { limit: t = 10, signal: n } = {}) {
		n?.throwIfAborted();
		let r = e.trim();
		if (!g(r) || !(t > 0)) return [];
		let i = await c(r, t, n);
		return n?.throwIfAborted(), i;
	} };
}
var k = (e) => v.indexOf(e.rank.matchClass), A = (e) => g(e).replace(/[^\p{L}]/gu, "").length;
function j(t) {
	let r = _(n(t)).split(/[ -]+/)[0];
	return !!r && (e.includes(r) || f(r) !== null);
}
function M(e) {
	let t = /* @__PURE__ */ new Set();
	return e.filter((e) => {
		let n = `${e.comune.featureId}|${_(e.address)}`;
		return !t.has(n) && (t.add(n), !0);
	});
}
function ee(e) {
	let t = /* @__PURE__ */ new Map();
	for (let { comune: n } of e) t.set(n.name, (t.get(n.name) ?? /* @__PURE__ */ new Set()).add(n.featureId));
	return new Set([...t].filter(([, e]) => e.size > 1).map(([e]) => e));
}
function N(e) {
	let t = /* @__PURE__ */ new Set();
	return e.filter((e) => !t.has(e.featureId) && !!t.add(e.featureId));
}
function te(e, t, n) {
	let r = n ? `${t.name} (${t.parentName ?? t.featureId})` : t.name;
	return {
		...e,
		comune: e.comune ?? t.name,
		label: `${e.label}, ${r}`,
		comuneMatch: { ...t.rank }
	};
}
function ne(e, t) {
	let r = s(n(t)), i = 0;
	return e.map((e) => i = Math.max(i, re(e, r)));
}
function re(e, t) {
	return e.type === "street" ? 0 : e.rank.matchClass === "fuzzy" ? 2 : (t.metrico === void 0 ? e.number === t.number : e.metrico === t.metrico) ? 0 : 1;
}
function ie(e) {
	let t = e.map(() => 0), n = (n) => e[n][t[n]], r = (e) => ({
		rank: n(e).result.rank,
		name: "",
		id: 0
	}), i = (e, i) => (n(e).tier - n(i).tier || x(r(e), r(i)) || t[e] - t[i]) < 0, a = [];
	for (;;) {
		let n = -1;
		for (let r = 0; r < e.length; r++) t[r] >= e[r].length || (n < 0 || i(r, n)) && (n = r);
		if (n < 0) return a;
		a.push(e[n][t[n]++].result);
	}
}
// ../../node_modules/hyparquet/src/constants.js
var ae = [
	"BOOLEAN",
	"INT32",
	"INT64",
	"INT96",
	"FLOAT",
	"DOUBLE",
	"BYTE_ARRAY",
	"FIXED_LEN_BYTE_ARRAY"
], P = [
	"PLAIN",
	"GROUP_VAR_INT",
	"PLAIN_DICTIONARY",
	"RLE",
	"BIT_PACKED",
	"DELTA_BINARY_PACKED",
	"DELTA_LENGTH_BYTE_ARRAY",
	"DELTA_BYTE_ARRAY",
	"RLE_DICTIONARY",
	"BYTE_STREAM_SPLIT",
	"ALP"
], oe = [
	"REQUIRED",
	"OPTIONAL",
	"REPEATED"
], se = [
	"UTF8",
	"MAP",
	"MAP_KEY_VALUE",
	"LIST",
	"ENUM",
	"DECIMAL",
	"DATE",
	"TIME_MILLIS",
	"TIME_MICROS",
	"TIMESTAMP_MILLIS",
	"TIMESTAMP_MICROS",
	"UINT_8",
	"UINT_16",
	"UINT_32",
	"UINT_64",
	"INT_8",
	"INT_16",
	"INT_32",
	"INT_64",
	"JSON",
	"BSON",
	"INTERVAL"
], F = [
	"UNCOMPRESSED",
	"SNAPPY",
	"GZIP",
	"LZO",
	"BROTLI",
	"LZ4",
	"ZSTD",
	"LZ4_RAW"
], I = [
	"DATA_PAGE",
	"INDEX_PAGE",
	"DICTIONARY_PAGE",
	"DATA_PAGE_V2"
], ce = [
	"UNORDERED",
	"ASCENDING",
	"DESCENDING"
], le = [
	"SPHERICAL",
	"VINCENTY",
	"THOMAS",
	"ANDOYER",
	"KARNEY"
];
// ../../node_modules/hyparquet/src/wkb.js
function L(e) {
	let t = R(e);
	if (t.type === 1) return {
		type: "Point",
		coordinates: ue(e, t)
	};
	if (t.type === 2) return {
		type: "LineString",
		coordinates: de(e, t)
	};
	if (t.type === 3) return {
		type: "Polygon",
		coordinates: fe(e, t)
	};
	if (t.type === 4) {
		let n = [];
		for (let r = 0; r < t.count; r++) n.push(ue(e, R(e)));
		return {
			type: "MultiPoint",
			coordinates: n
		};
	}
	if (t.type === 5) {
		let n = [];
		for (let r = 0; r < t.count; r++) n.push(de(e, R(e)));
		return {
			type: "MultiLineString",
			coordinates: n
		};
	}
	if (t.type === 6) {
		let n = [];
		for (let r = 0; r < t.count; r++) n.push(fe(e, R(e)));
		return {
			type: "MultiPolygon",
			coordinates: n
		};
	}
	if (t.type === 7) {
		let n = [];
		for (let r = 0; r < t.count; r++) n.push(L(e));
		return {
			type: "GeometryCollection",
			geometries: n
		};
	}
	throw Error(`Unsupported geometry type: ${t.type}`);
}
function R(e) {
	let { view: t } = e, n = t.getUint8(e.offset++) === 1, r = t.getUint32(e.offset, n);
	e.offset += 4;
	let i = r % 1e3, a = Math.floor(r / 1e3), o = 0;
	i > 1 && i <= 7 && (o = t.getUint32(e.offset, n), e.offset += 4);
	let s = 2;
	return a && s++, a === 3 && s++, {
		littleEndian: n,
		type: i,
		dim: s,
		count: o
	};
}
function ue(e, t) {
	let n = [];
	for (let r = 0; r < t.dim; r++) {
		let r = e.view.getFloat64(e.offset, t.littleEndian);
		e.offset += 8, n.push(r);
	}
	return n;
}
function de(e, t) {
	let n = [];
	for (let r = 0; r < t.count; r++) n.push(ue(e, t));
	return n;
}
function fe(e, t) {
	let { view: n } = e, r = [];
	for (let i = 0; i < t.count; i++) {
		let i = n.getUint32(e.offset, t.littleEndian);
		e.offset += 4, r.push(de(e, {
			...t,
			count: i
		}));
	}
	return r;
}
// ../../node_modules/hyparquet/src/convert.js
var pe = new TextDecoder("utf-8", { ignoreBOM: !0 }), me = new TextDecoder(), he = {
	timestampFromMilliseconds(e) {
		return new Date(Number(e));
	},
	timestampFromMicroseconds(e) {
		return new Date(Number(e / 1000n));
	},
	timestampFromNanoseconds(e) {
		return new Date(Number(e / 1000000n));
	},
	dateFromDays(e) {
		return /* @__PURE__ */ new Date(e * 864e5);
	},
	stringFromBytes(e) {
		return e && pe.decode(e);
	},
	jsonFromBytes(e) {
		return e && JSON.parse(me.decode(e));
	},
	geometryFromBytes(e) {
		return e && L({
			view: new DataView(e.buffer, e.byteOffset, e.byteLength),
			offset: 0
		});
	},
	geographyFromBytes(e) {
		return e && L({
			view: new DataView(e.buffer, e.byteOffset, e.byteLength),
			offset: 0
		});
	},
	uuidFromBytes(e) {
		if (!e) return;
		let t = Array.from(e, (e) => e.toString(16).padStart(2, "0")).join("");
		return t.slice(0, 8) + "-" + t.slice(8, 12) + "-" + t.slice(12, 16) + "-" + t.slice(16, 20) + "-" + t.slice(20, 32);
	}
};
function ge(e, t, n, r) {
	if (t && n.endsWith("_DICTIONARY")) {
		let n = e;
		e instanceof Uint8Array && !(t instanceof Uint8Array) && (n = new t.constructor(e.length));
		for (let r = 0; r < e.length; r++) n[r] = t[e[r]];
		return n;
	}
	return _e(e, r);
}
function _e(e, t) {
	let { element: n, parsers: r, utf8: i = !0, schemaPath: a } = t, { type: o, converted_type: s, logical_type: c } = n, l = n.repetition_type !== "REQUIRED";
	if (o === "BYTE_ARRAY" && n.name === "inline" && a?.at(-2)?.element.logical_type?.type === "FILE" || a?.some((e) => e.element.logical_type?.type === "VARIANT") && o === "BYTE_ARRAY" && s !== "UTF8" && c?.type !== "STRING") return e;
	if (s === "DECIMAL") {
		let t = n.scale || 0, r = 10 ** t, i = Array(e.length);
		for (let n = 0; n < i.length; n++) e[n] instanceof Uint8Array ? i[n] = t > 308 ? ve(e[n]) * 10 ** -t : ve(e[n]) / r : i[n] = Number(e[n]) / r;
		return i;
	}
	if (!s && o === "INT96") return Array.from(e).map((e) => r.timestampFromNanoseconds(ye(e)));
	if (s === "DATE") return Array.from(e).map((e) => r.dateFromDays(e));
	if (s === "TIMESTAMP_MILLIS") return Array.from(e).map((e) => r.timestampFromMilliseconds(e));
	if (s === "TIMESTAMP_MICROS") return Array.from(e).map((e) => r.timestampFromMicroseconds(e));
	if (s === "JSON") return e.map((e) => r.jsonFromBytes(e));
	if (s === "BSON") throw Error("parquet bson not supported");
	if (s === "INTERVAL") throw Error("parquet interval not supported");
	if (c?.type === "GEOMETRY") return e.map((e) => r.geometryFromBytes(e));
	if (c?.type === "GEOGRAPHY") return e.map((e) => r.geographyFromBytes(e));
	if (c?.type === "UUID") return e.map((e) => r.uuidFromBytes(e));
	if (s === "UTF8" || c?.type === "STRING" || i && o === "BYTE_ARRAY") return e.map((e) => r.stringFromBytes(e));
	if (s === "UINT_64" || c?.type === "INTEGER" && c.bitWidth === 64 && !c.isSigned) {
		if (e instanceof BigInt64Array) return new BigUint64Array(e.buffer, e.byteOffset, e.length);
		let t = l ? Array(e.length) : new BigUint64Array(e.length);
		for (let n = 0; n < t.length; n++) t[n] = e[n];
		return t;
	}
	if (s === "UINT_32" || c?.type === "INTEGER" && c.bitWidth === 32 && !c.isSigned) {
		if (e instanceof Int32Array) return new Uint32Array(e.buffer, e.byteOffset, e.length);
		let t = l ? Array(e.length) : new Uint32Array(e.length);
		for (let n = 0; n < t.length; n++) t[n] = e[n] < 0 ? 4294967296 + e[n] : e[n];
		return t;
	}
	if (c?.type === "FLOAT16") return Array.from(e).map(be);
	if (c?.type === "TIMESTAMP") {
		let { unit: t } = c, n = r.timestampFromMilliseconds;
		t === "MICROS" && (n = r.timestampFromMicroseconds), t === "NANOS" && (n = r.timestampFromNanoseconds);
		let i = Array(e.length);
		for (let t = 0; t < i.length; t++) i[t] = n(e[t]);
		return i;
	}
	return e;
}
function ve(e) {
	if (!e.length) return 0;
	let t = 0n;
	for (let n of e) t = t * 256n + BigInt(n);
	let n = e.length * 8;
	return t >= 2n ** BigInt(n - 1) && (t -= 2n ** BigInt(n)), Number(t);
}
function ye(e) {
	let t = (e >> 64n) - 2440588n, n = e & 18446744073709551615n;
	return t * 86400000000000n + n;
}
function be(e) {
	if (!e) return;
	let t = e[1] << 8 | e[0], n = t >> 15 ? -1 : 1, r = t >> 10 & 31, i = t & 1023;
	return r === 0 ? n * 2 ** -14 * (i / 1024) : r === 31 ? i ? NaN : n * Infinity : n * 2 ** (r - 15) * (1 + i / 1024);
}
// ../../node_modules/hyparquet/src/schema.js
function xe(e, t, n) {
	let r = e[t], i = [], a = 1;
	if (r.num_children) for (; i.length < r.num_children;) {
		let r = e[t + a], o = xe(e, t + a, [...n, r.name]);
		a += o.count, i.push(o);
	}
	return {
		count: a,
		element: r,
		children: i,
		path: n
	};
}
function Se(e, t) {
	return Ce(xe(e, 0, []), t);
}
function Ce(e, t) {
	let n = [e];
	for (let r of t) {
		let i = e.children.find((e) => e.element.name === r);
		if (!i) throw Error(`parquet schema element not found: ${t}`);
		n.push(i), e = i;
	}
	return n;
}
function we(e) {
	let t = [];
	function n(e) {
		if (e.children.length) for (let t of e.children) n(t);
		else t.push(e.path.join("."));
	}
	return n(e), t;
}
function Te(e) {
	let t = 0;
	for (let { element: n } of e) n.repetition_type === "REPEATED" && t++;
	return t;
}
function Ee(e) {
	let t = 0;
	for (let { element: n } of e.slice(1)) n.repetition_type !== "REQUIRED" && t++;
	return t;
}
function De(e) {
	if (!e || e.element.converted_type !== "LIST" || e.children.length > 1) return !1;
	let t = e.children[0];
	return !(t.children.length > 1 || t.element.repetition_type !== "REPEATED");
}
function Oe(e) {
	if (!e || e.element.converted_type !== "MAP" || e.children.length > 1) return !1;
	let t = e.children[0];
	return t.children.length === 2 && t.element.repetition_type === "REPEATED" && t.children.find((e) => e.element.name === "key")?.element.repetition_type !== "REPEATED" && t.children.find((e) => e.element.name === "value")?.element.repetition_type !== "REPEATED";
}
function ke(e) {
	if (e.length !== 2) return !1;
	let [, t] = e;
	return !(t.element.repetition_type === "REPEATED" || t.children.length);
}
// ../../node_modules/hyparquet/src/thrift.js
var Ae = 0, je = 1, Me = 2, Ne = 3, Pe = 4, Fe = 5, Ie = 6, Le = 7, Re = 8, ze = 9, Be = 12;
function Ve(e) {
	let t = {}, n = 0;
	for (;;) {
		if (e.offset >= e.view.byteLength) throw Error("thrift struct ended without STOP");
		let r = e.view.getUint8(e.offset++), i = r & 15;
		if (i === Ae) break;
		let a = r >> 4;
		n = a ? n + a : We(e), t[`field_${n}`] = He(e, i);
	}
	return t;
}
function He(e, t) {
	switch (t) {
		case je: return !0;
		case Me: return !1;
		case Ne: return e.view.getInt8(e.offset++);
		case Pe:
		case Fe: return We(e);
		case Ie: return Ge(e);
		case Le: {
			let t = e.view.getFloat64(e.offset, !0);
			return e.offset += 8, t;
		}
		case Re: {
			let t = z(e);
			if (e.offset + t > e.view.byteLength) throw Error(`thrift binary length ${t} exceeds remaining ${e.view.byteLength - e.offset} bytes`);
			let n = new Uint8Array(e.view.buffer, e.view.byteOffset + e.offset, t);
			return e.offset += t, n;
		}
		case ze: {
			let t = e.view.getUint8(e.offset++), n = t & 15, r = t >> 4;
			r === 15 && (r = z(e));
			let i = n === je || n === Me, a = Array(r);
			for (let t = 0; t < r; t++) a[t] = i ? He(e, Ne) === 1 : He(e, n);
			return a;
		}
		case Be: return Ve(e);
		default: throw Error(`thrift unhandled type: ${t}`);
	}
}
function z(e) {
	let t = 0, n = 0;
	for (;;) {
		let r = e.view.getUint8(e.offset++);
		if (t |= (r & 127) << n, !(r & 128)) return t;
		n += 7;
	}
}
function Ue(e) {
	let t = 0n, n = 0n;
	for (;;) {
		let r = e.view.getUint8(e.offset++);
		if (t |= BigInt(r & 127) << n, !(r & 128)) return t;
		n += 7n;
	}
}
function We(e) {
	let t = z(e);
	return t >>> 1 ^ -(t & 1);
}
function Ge(e) {
	let t = Ue(e);
	return t >> 1n ^ -(t & 1n);
}
// ../../node_modules/hyparquet/src/geoparquet.js
function Ke(e, t) {
	let n = /* @__PURE__ */ new Map(), r = t?.find(({ key: e }) => e === "geo")?.value, i = (r && JSON.parse(r)?.columns) ?? {};
	for (let [e, t] of Object.entries(i)) {
		if (t.encoding !== "WKB") continue;
		let r = t.edges === "spherical" ? "GEOGRAPHY" : "GEOMETRY", i = t.crs?.id ?? t.crs?.ids?.[0], a = i ? `${i.authority}:${i.code.toString()}` : void 0;
		n.set(e, {
			type: r,
			crs: a
		});
	}
	for (let t = 1; t < e.length; t++) {
		let { logical_type: r, name: i, num_children: a, type: o } = e[t];
		a ? t += a : o === "BYTE_ARRAY" && !r && (e[t].logical_type = n.get(i));
	}
}
// ../../node_modules/hyparquet/src/metadata.js
var qe = 1 << 19, Je = new TextDecoder("utf-8", { ignoreBOM: !0 });
function B(e) {
	return e && Je.decode(e);
}
async function Ye(e, { parsers: t, initialFetchSize: n = qe, geoparquet: r = !0 } = {}) {
	if (!e || !(e.byteLength >= 0)) throw Error("parquet expected AsyncBuffer");
	let i = Math.max(0, e.byteLength - n), a = await e.slice(i, e.byteLength), o = new DataView(a);
	if (o.getUint32(a.byteLength - 4, !0) !== 827474256) throw Error("parquet file invalid (footer != PAR1)");
	let s = o.getUint32(a.byteLength - 8, !0);
	if (s > e.byteLength - 8) throw Error(`parquet metadata length ${s} exceeds available buffer ${e.byteLength - 8}`);
	if (s + 8 > n) {
		let n = e.byteLength - s - 8, o = await e.slice(n, i), c = new ArrayBuffer(s + 8), l = new Uint8Array(c);
		return l.set(new Uint8Array(o)), l.set(new Uint8Array(a), i - n), Xe(c, {
			parsers: t,
			geoparquet: r
		});
	}
	return Xe(a, {
		parsers: t,
		geoparquet: r
	});
}
function Xe(e, { parsers: t, geoparquet: n = !0 } = {}) {
	let r;
	if (e instanceof ArrayBuffer) r = new DataView(e);
	else if (e instanceof Uint8Array) r = new DataView(e.buffer, e.byteOffset, e.byteLength);
	else throw Error("parquet expected ArrayBuffer or Uint8Array");
	let i = {
		...he,
		...t
	};
	if (r.byteLength < 8) throw Error("parquet file is too short");
	if (r.getUint32(r.byteLength - 4, !0) !== 827474256) throw Error("parquet file invalid (footer != PAR1)");
	let a = r.byteLength - 8, o = r.getUint32(a, !0);
	if (o > r.byteLength - 8) throw Error(`parquet metadata length ${o} exceeds available buffer ${r.byteLength - 8}`);
	let s = a - o, c = Ve({
		view: r,
		offset: s
	}), l = c.field_1, u = c.field_2.map((e) => ({
		type: ae[e.field_1],
		type_length: e.field_2,
		repetition_type: oe[e.field_3],
		name: B(e.field_4),
		num_children: e.field_5,
		converted_type: se[e.field_6],
		scale: e.field_7,
		precision: e.field_8,
		field_id: e.field_9,
		logical_type: Ze(e.field_10)
	})), d = u.filter((e) => e.type), f = c.field_3, p = c.field_4.map((e) => ({
		columns: e.field_1.map((e, t) => ({
			file_path: B(e.field_1),
			file_offset: e.field_2,
			meta_data: e.field_3 && {
				type: ae[e.field_3.field_1],
				encodings: e.field_3.field_2?.map((e) => P[e]),
				path_in_schema: e.field_3.field_3.map(B),
				codec: F[e.field_3.field_4],
				num_values: e.field_3.field_5,
				total_uncompressed_size: e.field_3.field_6,
				total_compressed_size: e.field_3.field_7,
				key_value_metadata: e.field_3.field_8?.map((e) => ({
					key: B(e.field_1),
					value: B(e.field_2)
				})),
				data_page_offset: e.field_3.field_9,
				index_page_offset: e.field_3.field_10,
				dictionary_page_offset: e.field_3.field_11,
				statistics: $e(e.field_3.field_12, d[t], i),
				encoding_stats: e.field_3.field_13?.map((e) => ({
					page_type: I[e.field_1],
					encoding: P[e.field_2],
					count: e.field_3
				})),
				bloom_filter_offset: e.field_3.field_14,
				bloom_filter_length: e.field_3.field_15,
				size_statistics: e.field_3.field_16 && {
					unencoded_byte_array_data_bytes: e.field_3.field_16.field_1,
					repetition_level_histogram: e.field_3.field_16.field_2,
					definition_level_histogram: e.field_3.field_16.field_3
				},
				geospatial_statistics: e.field_3.field_17 && {
					bbox: e.field_3.field_17.field_1 && {
						xmin: e.field_3.field_17.field_1.field_1,
						xmax: e.field_3.field_17.field_1.field_2,
						ymin: e.field_3.field_17.field_1.field_3,
						ymax: e.field_3.field_17.field_1.field_4,
						zmin: e.field_3.field_17.field_1.field_5,
						zmax: e.field_3.field_17.field_1.field_6,
						mmin: e.field_3.field_17.field_1.field_7,
						mmax: e.field_3.field_17.field_1.field_8
					},
					geospatial_types: e.field_3.field_17.field_2
				}
			},
			offset_index_offset: e.field_4,
			offset_index_length: e.field_5,
			column_index_offset: e.field_6,
			column_index_length: e.field_7,
			crypto_metadata: e.field_8,
			encrypted_column_metadata: e.field_9
		})),
		total_byte_size: e.field_2,
		num_rows: e.field_3,
		sorting_columns: e.field_4?.map((e) => ({
			column_idx: e.field_1,
			descending: e.field_2,
			nulls_first: e.field_3
		})),
		file_offset: e.field_5,
		total_compressed_size: e.field_6,
		ordinal: e.field_7
	})), m = c.field_5?.map((e) => ({
		key: B(e.field_1),
		value: B(e.field_2)
	})), h = B(c.field_6);
	return n && Ke(u, m), {
		version: l,
		schema: u,
		num_rows: f,
		row_groups: p,
		key_value_metadata: m,
		created_by: h,
		metadata_length: o
	};
}
function V({ schema: e }) {
	return Se(e, [])[0];
}
function Ze(e) {
	return e?.field_1 ? { type: "STRING" } : e?.field_2 ? { type: "MAP" } : e?.field_3 ? { type: "LIST" } : e?.field_4 ? { type: "ENUM" } : e?.field_5 ? {
		type: "DECIMAL",
		scale: e.field_5.field_1,
		precision: e.field_5.field_2
	} : e?.field_6 ? { type: "DATE" } : e?.field_7 ? {
		type: "TIME",
		isAdjustedToUTC: e.field_7.field_1,
		unit: Qe(e.field_7.field_2)
	} : e?.field_8 ? {
		type: "TIMESTAMP",
		isAdjustedToUTC: e.field_8.field_1,
		unit: Qe(e.field_8.field_2)
	} : e?.field_10 ? {
		type: "INTEGER",
		bitWidth: e.field_10.field_1,
		isSigned: e.field_10.field_2
	} : e?.field_11 ? { type: "NULL" } : e?.field_12 ? { type: "JSON" } : e?.field_13 ? { type: "BSON" } : e?.field_14 ? { type: "UUID" } : e?.field_15 ? { type: "FLOAT16" } : e?.field_16 ? {
		type: "VARIANT",
		specification_version: e.field_16.field_1
	} : e?.field_17 ? {
		type: "GEOMETRY",
		crs: B(e.field_17.field_1)
	} : e?.field_18 ? {
		type: "GEOGRAPHY",
		crs: B(e.field_18.field_1),
		algorithm: le[e.field_18.field_2]
	} : e?.field_19 ? { type: "FILE" } : e;
}
function Qe(e) {
	if (e.field_1) return "MILLIS";
	if (e.field_2) return "MICROS";
	if (e.field_3) return "NANOS";
	throw Error("parquet time unit required");
}
function $e(e, t, n) {
	return e && {
		max: et(e.field_1, t, n),
		min: et(e.field_2, t, n),
		null_count: e.field_3,
		distinct_count: e.field_4,
		max_value: et(e.field_5, t, n),
		min_value: et(e.field_6, t, n),
		is_max_value_exact: e.field_7,
		is_min_value_exact: e.field_8
	};
}
function et(e, t, n) {
	let { type: r, converted_type: i, logical_type: a } = t;
	if (e === void 0) return e;
	if (r === "BOOLEAN") return e[0] === 1;
	if (r === "BYTE_ARRAY") return n.stringFromBytes(e);
	let o = new DataView(e.buffer, e.byteOffset, e.byteLength);
	if (r === "FLOAT" && o.byteLength === 4) return o.getFloat32(0, !0);
	if (r === "DOUBLE" && o.byteLength === 8) return o.getFloat64(0, !0);
	if (r === "INT32" && i === "DECIMAL" && o.byteLength === 4) return o.getInt32(0, !0) / 10 ** (t.scale || 0);
	if (r === "INT64" && i === "DECIMAL" && o.byteLength === 8) return Number(o.getBigInt64(0, !0)) / 10 ** (t.scale || 0);
	if (r === "INT32" && i === "DATE") return n.dateFromDays(o.getInt32(0, !0));
	if (r === "INT64" && i === "TIMESTAMP_MILLIS") return n.timestampFromMilliseconds(o.getBigInt64(0, !0));
	if (r === "INT64" && i === "TIMESTAMP_MICROS") return n.timestampFromMicroseconds(o.getBigInt64(0, !0));
	if (r === "INT64" && a?.type === "TIMESTAMP" && a?.unit === "NANOS") return n.timestampFromNanoseconds(o.getBigInt64(0, !0));
	if (r === "INT64" && a?.type === "TIMESTAMP" && a?.unit === "MICROS") return n.timestampFromMicroseconds(o.getBigInt64(0, !0));
	if (r === "INT64" && a?.type === "TIMESTAMP") return n.timestampFromMilliseconds(o.getBigInt64(0, !0));
	let s = i?.startsWith("UINT_") || a?.type === "INTEGER" && !a.isSigned;
	if (r === "INT32" && s && o.byteLength === 4) return o.getUint32(0, !0);
	if (r === "INT64" && s && o.byteLength === 8) return o.getBigUint64(0, !0);
	if (r === "INT32" && o.byteLength === 4) return o.getInt32(0, !0);
	if (r === "INT64" && o.byteLength === 8) return o.getBigInt64(0, !0);
	if (i === "DECIMAL") {
		let n = t.scale || 0;
		return n > 308 ? ve(e) * 10 ** -n : ve(e) / 10 ** n;
	}
	return a?.type === "FLOAT16" ? be(e) : a?.type === "UUID" ? n.uuidFromBytes(e) : e;
}
// ../../node_modules/hyparquet/src/indexes.js
function tt(e, t, n = void 0) {
	let r = {
		...he,
		...n
	}, i = Ve(e);
	return {
		null_pages: i.field_1,
		min_values: i.field_2.map((e) => et(e, t, r)),
		max_values: i.field_3.map((e) => et(e, t, r)),
		boundary_order: ce[i.field_4],
		null_counts: i.field_5,
		repetition_level_histograms: i.field_6,
		definition_level_histograms: i.field_7
	};
}
function nt(e) {
	let t = Ve(e);
	return {
		page_locations: t.field_1.map((e) => ({
			offset: e.field_1,
			compressed_page_size: e.field_2,
			first_row_index: e.field_3
		})),
		unencoded_byte_array_data_bytes: t.field_2
	};
}
// ../../node_modules/hyparquet/src/xxhash.js
var H = 18446744073709551615n, U = 11400714785074694791n, rt = 14029467366897019727n, it = 1609587929392839161n, at = 9650029242287828579n, ot = 2870177450012600261n;
function W(e, t) {
	return (e << t | e >> 64n - t) & H;
}
function st(e, t) {
	return e = e + t * rt & H, e = W(e, 31n), e * U & H;
}
function ct(e, t) {
	return e ^= st(0n, t), e * U + at & H;
}
function G(e, t = 0n) {
	let n = new DataView(e.buffer, e.byteOffset, e.byteLength), r = e.byteLength, i = 0, a;
	if (r >= 32) {
		let e = t + U + rt & H, o = t + rt & H, s = t, c = t - U & H;
		for (; i + 32 <= r;) e = st(e, n.getBigUint64(i, !0)), i += 8, o = st(o, n.getBigUint64(i, !0)), i += 8, s = st(s, n.getBigUint64(i, !0)), i += 8, c = st(c, n.getBigUint64(i, !0)), i += 8;
		a = W(e, 1n) + W(o, 7n) + W(s, 12n) + W(c, 18n) & H, a = ct(a, e), a = ct(a, o), a = ct(a, s), a = ct(a, c);
	} else a = t + ot & H;
	for (a = a + BigInt(r) & H; i + 8 <= r;) a ^= st(0n, n.getBigUint64(i, !0)), a = W(a, 27n) * U + at & H, i += 8;
	for (i + 4 <= r && (a ^= BigInt(n.getUint32(i, !0)) * U & H, a = W(a, 23n) * rt + it & H, i += 4); i < r;) a ^= BigInt(n.getUint8(i)) * ot & H, a = W(a, 11n) * U & H, i += 1;
	return a ^= a >> 33n, a = a * rt & H, a ^= a >> 29n, a = a * it & H, a ^= a >> 32n, a;
}
// ../../node_modules/hyparquet/src/bloom.js
var lt = new TextEncoder(), ut = new Uint32Array([
	1203114875,
	1150766481,
	2284105051,
	2729912477,
	1884591559,
	770785867,
	2667333959,
	1550580529
]);
function dt(e, t) {
	return Number((e >> 32n) * BigInt(t) >> 32n);
}
function ft(e) {
	let t = /* @__PURE__ */ new Uint32Array(8), n = Number(e & 4294967295n) | 0;
	for (let e = 0; e < 8; e++) t[e] = 1 << (Math.imul(n, ut[e]) >>> 27);
	return t;
}
function pt(e, t) {
	let n = dt(t, e.length >> 3) << 3, r = ft(t);
	for (let t = 0; t < 8; t++) if ((e[n + t] & r[t]) === 0) return !1;
	return !0;
}
function mt(e) {
	let t = Ve(e), n = t.field_1;
	if (typeof n != "number" || n <= 0 || n % 32 != 0 || !t.field_2?.field_1 || !t.field_3?.field_1 || !t.field_4?.field_1) return;
	let { view: r, offset: i } = e;
	if (i + n > r.byteLength) throw Error(`parquet bloom filter truncated: need ${n} bytes, have ${r.byteLength - i}`);
	let a = new Uint32Array(n >> 2);
	for (let e = 0; e < a.length; e++) a[e] = r.getUint32(i + e * 4, !0);
	return e.offset = i + n, {
		numBytes: n,
		blocks: a
	};
}
function ht(e, t) {
	if (e == null) return;
	let { type: n, converted_type: r, logical_type: i } = t;
	if (n === "BOOLEAN") return typeof e == "boolean" ? G(new Uint8Array([+!!e])) : void 0;
	if (n === "FLOAT") {
		if (typeof e != "number") return;
		let t = /* @__PURE__ */ new ArrayBuffer(4);
		return new DataView(t).setFloat32(0, e, !0), G(new Uint8Array(t));
	}
	if (n === "DOUBLE") {
		if (typeof e != "number") return;
		let t = /* @__PURE__ */ new ArrayBuffer(8);
		return new DataView(t).setFloat64(0, e, !0), G(new Uint8Array(t));
	}
	if (n === "INT32") {
		if (r === "DATE" || r === "DECIMAL" || r === "TIME_MILLIS" || i?.type === "DATE" || i?.type === "TIME" || i?.type === "DECIMAL" || typeof e != "number" || !Number.isInteger(e)) return;
		let t = /* @__PURE__ */ new ArrayBuffer(4);
		return new DataView(t).setInt32(0, e | 0, !0), G(new Uint8Array(t));
	}
	if (n === "INT64") {
		if (r === "TIMESTAMP_MILLIS" || r === "TIMESTAMP_MICROS" || r === "TIME_MICROS" || r === "DECIMAL" || i?.type === "TIMESTAMP" || i?.type === "TIME" || i?.type === "DECIMAL") return;
		let t;
		if (typeof e == "bigint") t = e;
		else if (typeof e == "number" && Number.isSafeInteger(e)) t = BigInt(e);
		else return;
		let n = /* @__PURE__ */ new ArrayBuffer(8);
		return new DataView(n).setBigUint64(0, BigInt.asUintN(64, t), !0), G(new Uint8Array(n));
	}
	if (n === "BYTE_ARRAY") return r === "JSON" || r === "BSON" || r === "DECIMAL" || i?.type === "JSON" || i?.type === "BSON" || i?.type === "VARIANT" || i?.type === "GEOMETRY" || i?.type === "GEOGRAPHY" ? void 0 : typeof e == "string" ? G(lt.encode(e)) : e instanceof Uint8Array ? G(e) : void 0;
	if (n === "FIXED_LEN_BYTE_ARRAY") return r === "DECIMAL" || r === "INTERVAL" || i?.type === "DECIMAL" || i?.type === "UUID" || i?.type === "FLOAT16" || i?.type === "GEOMETRY" || i?.type === "GEOGRAPHY" ? void 0 : e instanceof Uint8Array ? G(e) : void 0;
}
function gt(e) {
	let t = /* @__PURE__ */ new Set();
	return _t(e, t), t;
}
function _t(e, t) {
	if (e) {
		if ("$and" in e && Array.isArray(e.$and)) for (let n of e.$and) _t(n, t);
		else if ("$or" in e && Array.isArray(e.$or)) for (let n of e.$or) _t(n, t);
		else if (!("$nor" in e)) for (let [n, r] of Object.entries(e)) n.startsWith("$") || (typeof r == "object" && r && !Array.isArray(r) ? ("$eq" in r || "$in" in r) && t.add(n) : t.add(n));
	}
}
// ../../node_modules/hyparquet/src/utils.js
function vt(e, t) {
	let n = 1e4;
	for (let r = 0; r < t.length; r += n) e.push(...t.slice(r, r + n));
}
function K(e, t, n = !0) {
	if (n ? e === t : e == t) return !0;
	if (!e || !t || typeof e != "object" || typeof t != "object") return !1;
	if (e instanceof Uint8Array && t instanceof Uint8Array) {
		if (e.length !== t.length) return !1;
		for (let n = 0; n < e.length; n++) if (e[n] !== t[n]) return !1;
		return !0;
	}
	if (e instanceof Date || t instanceof Date) return e instanceof Date && t instanceof Date && e.getTime() === t.getTime();
	if (Array.isArray(e) && Array.isArray(t)) {
		if (e.length !== t.length) return !1;
		for (let r = 0; r < e.length; r++) if (!K(e[r], t[r], n)) return !1;
		return !0;
	}
	let r = Object.keys(e);
	if (r.length !== Object.keys(t).length) return !1;
	for (let i of r) if (!K(e[i], t[i], n)) return !1;
	return !0;
}
function yt(e) {
	if (!e) return [];
	if (e.length === 1) return e[0];
	let t = [];
	for (let n of e) vt(t, n);
	return t;
}
// ../../node_modules/hyparquet/src/filter.js
var bt = new TextEncoder();
function xt(e) {
	if (!e) return [];
	let t = [];
	return "$and" in e && Array.isArray(e.$and) ? t.push(...e.$and.flatMap(xt)) : "$or" in e && Array.isArray(e.$or) ? t.push(...e.$or.flatMap(xt)) : "$nor" in e && Array.isArray(e.$nor) ? t.push(...e.$nor.flatMap(xt)) : t.push(...Object.keys(e)), [...new Set(t)];
}
function St(e) {
	return [...new Set(xt(e).map((e) => e.split(".")[0]))];
}
function q(e, t, n = !0) {
	return "$and" in t && Array.isArray(t.$and) ? t.$and.every((t) => q(e, t, n)) : "$or" in t && Array.isArray(t.$or) ? t.$or.some((t) => q(e, t, n)) : "$nor" in t && Array.isArray(t.$nor) ? !t.$nor.some((t) => q(e, t, n)) : Object.entries(t).every(([t, r]) => {
		let i = Nt(e, t);
		return typeof r != "object" || !r || Array.isArray(r) ? K(i, r, n) : Object.entries(r || {}).every(([e, t]) => e === "$gt" ? i != null && i > t : e === "$gte" ? i != null && i >= t : e === "$lt" ? i != null && i < t : e === "$lte" ? i != null && i <= t : e === "$eq" ? K(i, t, n) : e === "$ne" ? !K(i, t, n) : e === "$in" ? Array.isArray(t) && Ct(i, t, n) : e === "$nin" ? Array.isArray(t) && !Ct(i, t, n) : e !== "$not" || !q({ value: i }, { value: t }, n));
	});
}
function Ct(e, t, n) {
	return t.some((t) => K(e, t, n) || Array.isArray(e) && e.some((e) => K(e, t, n)));
}
function wt({ rowGroup: e, physicalColumns: t, filter: n, strict: r = !0, bloomFilters: i, schemaElements: a }) {
	if (!n) return !1;
	if ("$and" in n && Array.isArray(n.$and)) return n.$and.some((n) => wt({
		rowGroup: e,
		physicalColumns: t,
		filter: n,
		strict: r,
		bloomFilters: i,
		schemaElements: a
	}));
	if ("$or" in n && Array.isArray(n.$or)) return n.$or.every((n) => wt({
		rowGroup: e,
		physicalColumns: t,
		filter: n,
		strict: r,
		bloomFilters: i,
		schemaElements: a
	}));
	if ("$nor" in n && Array.isArray(n.$nor)) return !1;
	for (let [o, s] of Object.entries(n)) {
		let n = t.indexOf(o);
		if (n === -1) continue;
		let { min: c, max: l, min_value: u, max_value: d, null_count: f } = e.columns[n].meta_data?.statistics || {}, p = u === void 0 ? c : u, m = d === void 0 ? l : d, h = p !== void 0 && m !== void 0, g = i?.[o], _ = a?.[o], v = q({ value: null }, { value: s }, r) && (f === void 0 || f > 0);
		if (h && !v && Et(s, p, m, r, _)) return !0;
		for (let [e, t] of Object.entries(s || {})) if (g && _ && (e === "$eq" && Tt(g, _, t) || e === "$in" && Array.isArray(t) && t.length > 0 && t.every((e) => Tt(g, _, e)))) return !0;
	}
	return !1;
}
function Tt(e, t, n) {
	let r = ht(n, t);
	if (r === void 0 || pt(e.blocks, r)) return !1;
	if (n === 0 && (t.type === "FLOAT" || t.type === "DOUBLE")) {
		let r = ht(Object.is(n, -0) ? 0 : -0, t);
		return r !== void 0 && !pt(e.blocks, r);
	}
	return !0;
}
function Et(e, t, n, r, i) {
	if (t === void 0 || n === void 0) return !1;
	let a = i?.type === "FLOAT" || i?.type === "DOUBLE" || i?.logical_type?.type === "FLOAT16";
	for (let [o, s] of Object.entries(e || {})) {
		let e = Dt(t, s, r, i), c = Dt(n, s, r, i), l = !(t instanceof Uint8Array || n instanceof Uint8Array) && (i?.type !== "BYTE_ARRAY" || typeof s == "string" && [...s].every((e) => e.charCodeAt(0) <= 127));
		if (o === "$gt" && l && c !== void 0 && c <= 0 || o === "$gte" && l && c !== void 0 && c < 0 || o === "$lt" && l && e !== void 0 && e >= 0 || o === "$lte" && l && e !== void 0 && e > 0) return !0;
		if (o === "$eq") {
			let e = Dt(s, t, r, i), a = Dt(s, n, r, i);
			if (e !== void 0 && e < 0 || a !== void 0 && a > 0) return !0;
		}
		if (o === "$ne" && !a && K(t, n, r) && K(t, s, r) || o === "$in" && Array.isArray(s) && s.every((e) => {
			let a = Dt(e, t, r, i), o = Dt(e, n, r, i);
			return a !== void 0 && a < 0 || o !== void 0 && o > 0;
		}) || o === "$nin" && !a && Array.isArray(s) && K(t, n, r) && s.some((e) => K(t, e, r))) return !0;
	}
	return !1;
}
function Dt(e, t, n, r) {
	if (r?.type === "BYTE_ARRAY") return typeof e != "string" || typeof t != "string" ? void 0 : Ot(bt.encode(e), bt.encode(t));
	if (e instanceof Uint8Array || t instanceof Uint8Array) return !(e instanceof Uint8Array) || !(t instanceof Uint8Array) ? void 0 : Ot(e, t);
	if (e < t) return -1;
	if (e > t) return 1;
	if (K(e, t, n)) return 0;
}
function Ot(e, t) {
	let n = Math.min(e.length, t.length);
	for (let r = 0; r < n; r++) {
		if (e[r] < t[r]) return -1;
		if (e[r] > t[r]) return 1;
	}
	return e.length < t.length ? -1 : +(e.length > t.length);
}
function kt(e, t) {
	return q({ value: null }, { value: e }, t);
}
function At(e, t, n, r = !0) {
	if (!e) return;
	if ("$and" in e && Array.isArray(e.$and)) {
		let i;
		for (let a of e.$and) i = jt(i, At(a, t, n, r));
		return i;
	}
	if ("$or" in e && Array.isArray(e.$or)) {
		let i = [];
		for (let a of e.$or) {
			let e = At(a, t, n, r);
			if (!e) return;
			i = Mt(i, e);
		}
		return i;
	}
	if ("$nor" in e && Array.isArray(e.$nor)) return;
	let i;
	for (let [a, o] of Object.entries(e)) {
		let e = t[a];
		if (!e) continue;
		let s = kt(o, r), c = [];
		for (let t = 0; t < e.pageStarts.length; t++) {
			let i = e.pageStarts[t], a = t + 1 < e.pageStarts.length ? e.pageStarts[t + 1] : n, l = e.nullCounts?.[t], u = s && (l === void 0 || l > 0);
			if (e.nullPages[t] || u || !Et(o, e.minValues[t], e.maxValues[t], r, e.element)) {
				let e = c[c.length - 1];
				e && e[1] === i ? e[1] = a : c.push([i, a]);
			}
		}
		i = jt(i, c);
	}
	return i;
}
function jt(e, t) {
	if (!e) return t;
	if (!t) return e;
	let n = [], r = 0, i = 0;
	for (; r < e.length && i < t.length;) {
		let a = Math.max(e[r][0], t[i][0]), o = Math.min(e[r][1], t[i][1]);
		a < o && n.push([a, o]), e[r][1] < t[i][1] ? r++ : i++;
	}
	return n;
}
function Mt(e, t) {
	let n = [], r = 0, i = 0;
	for (; r < e.length || i < t.length;) {
		let a = i >= t.length || r < e.length && e[r][0] <= t[i][0] ? e[r++] : t[i++], o = n[n.length - 1];
		o && a[0] <= o[1] ? o[1] = Math.max(o[1], a[1]) : n.push([a[0], a[1]]);
	}
	return n;
}
function Nt(e, t) {
	let n = e;
	for (let e of t.split(".")) n = n?.[e];
	return n;
}
// ../../node_modules/hyparquet/src/plan.js
var Pt = 1 << 21, Ft = 8192;
function It(e) {
	let { metadata: t, rowStart: n = 0, columns: r, useOffsetIndex: i = !1 } = e;
	if (!t) throw Error("parquetPlan requires metadata");
	let a = [], o = [], s = [], c = Lt(e);
	for (let e of c.groups) {
		let t = Rt({
			...e,
			columns: r,
			useOffsetIndex: i
		});
		a.push(...t.groups), o.push(...t.fetches), s.push(...t.indexes);
	}
	return o.push(...Ut(s, 0, Pt)), {
		metadata: t,
		rowStart: n,
		rowEnd: c.rowEnd,
		columns: r,
		fetches: o,
		groups: a
	};
}
function Lt({ metadata: e, rowStart: t = 0, rowEnd: n = Infinity, columns: r, filter: i, filterStrict: a = !0, bloomFiltersByGroup: o, schemaElements: s, pageRangesByGroup: c, pageLocationsByGroup: l }) {
	if (!e) throw Error("parquetPlan requires metadata");
	let u = V(e), d = we(u), f = i ? {
		...Wt(u),
		...s
	} : s, p = [], m = 0;
	for (let s = 0; s < e.row_groups.length; s++) {
		let u = e.row_groups[s], h = Number(u.num_rows), g = m + h;
		if (h > 0 && g > t && m < n && !wt({
			rowGroup: u,
			physicalColumns: d,
			filter: i,
			strict: a,
			bloomFilters: o?.[s],
			schemaElements: f
		})) {
			let e = Math.max(t - m, 0), i = Math.min(n - m, h), a = c?.[s], o = l?.[s], d = a ? a.map(([t, n]) => [Math.max(t, e), Math.min(n, i)]).filter(([e, t]) => e < t) : [[e, i]];
			d.length > 1 && (d = u.columns.every((e) => {
				let t = e.meta_data?.path_in_schema[0], n = e.meta_data?.path_in_schema.join(".");
				return r && t && !r.includes(t) ? !0 : !!(e.offset_index_offset && e.offset_index_length) || !!(n && o?.[n]);
			}) ? zt(d, u, r, o) : [[d[0][0], d[d.length - 1][1]]]), d.length && p.push({
				rowGroup: u,
				groupIndex: s,
				groupStart: m,
				groupRows: h,
				ranges: d,
				pageRanges: a,
				pageLocations: o
			});
		}
		m = g;
	}
	return {
		groups: p,
		rowEnd: isFinite(n) ? n : m
	};
}
function Rt({ rowGroup: e, groupStart: t, groupRows: n, ranges: r, columns: i, useOffsetIndex: a = !1, pageRanges: o, pageLocations: s }) {
	let c = [], l = [], u = [], d = r.length > 1 || r[0][0] > 0 || r[0][1] < n;
	for (let t of e.columns) {
		let e = t.meta_data;
		if (t.file_path) throw Error("parquet file_path not supported");
		if (!e) throw Error("parquet column metadata is undefined");
		if (i && !i.includes(e.path_in_schema[0])) continue;
		let n = e.dictionary_page_offset || e.data_page_offset, r = Number(n), l = Number(n + e.total_compressed_size), u = s?.[e.path_in_schema.join(".")];
		if (u && d) c.push({
			columnMetadata: e,
			pageLocations: u,
			range: {
				startByte: r,
				endByte: l
			}
		});
		else if ((a || o) && t.offset_index_offset && t.offset_index_length && d) {
			let r = Number(t.offset_index_offset);
			c.push({
				columnMetadata: e,
				offsetIndex: {
					startByte: r,
					endByte: r + t.offset_index_length
				},
				range: {
					startByte: Number(n),
					endByte: l
				}
			});
		} else c.push({
			columnMetadata: e,
			range: {
				startByte: r,
				endByte: l
			}
		});
	}
	let f = [], p;
	for (let e of c) "pageLocations" in e || ("offsetIndex" in e ? u.push(e.offsetIndex) : i ? f.push(e.range) : p && e.range.endByte - p.startByte <= 2097152 ? p.endByte = e.range.endByte : (p && l.push(p), p = { ...e.range }));
	return p && l.push(p), l.push(...Ut(f, Ft, Pt)), {
		groups: r.map(([r, i]) => ({
			chunks: c,
			rowGroup: e,
			groupStart: t,
			groupRows: n,
			selectStart: r,
			selectEnd: i
		})),
		fetches: l,
		indexes: u
	};
}
function zt(e, t, n, r) {
	let i = t.columns.filter((e) => !n || n.includes(e.meta_data?.path_in_schema[0] || "")).map((e) => r?.[e.meta_data?.path_in_schema.join(".") || ""]), a = [];
	for (let n of e) {
		let e = a[a.length - 1], r = e && i.some((r) => {
			if (!r) return !0;
			let i = Bt(e, r, Number(t.num_rows)), a = Bt(n, r, Number(t.num_rows));
			return i[0] <= a[1] && a[0] <= i[1];
		});
		e && r ? e[1] = n[1] : a.push([...n]);
	}
	return a;
}
function Bt([e, t], n, r) {
	let i = Infinity, a = -Infinity;
	for (let o = 0; o < n.length; o++) {
		let s = Number(n[o].first_row_index);
		(o + 1 < n.length ? Number(n[o + 1].first_row_index) : r) > e && s < t && (i = Math.min(i, o), a = o);
	}
	return [i, a];
}
async function Vt({ file: e, metadata: t, filter: n, filterStrict: r = !0, rowStart: i = 0, rowEnd: a = Infinity }) {
	let o = t.row_groups.map(() => ({})), s = gt(n);
	if (s.size === 0) return o;
	let c = we(V(t)), l = [], u = 0;
	if (t.row_groups.forEach((e, t) => {
		let o = Number(e.num_rows), d = u + o, f = o > 0 && d > i && u < a;
		if (u = d, f && !wt({
			rowGroup: e,
			physicalColumns: c,
			filter: n,
			strict: r
		})) for (let n of s) {
			let r = c.indexOf(n);
			if (r === -1) continue;
			let i = e.columns[r]?.meta_data;
			if (!i?.bloom_filter_offset || !i.bloom_filter_length) continue;
			let a = Number(i.bloom_filter_offset), o = a + i.bloom_filter_length;
			l.push({
				rgIdx: t,
				colName: n,
				startByte: a,
				endByte: o
			});
		}
	}), l.length) {
		let t = Gt(e, { fetches: Ut(l, 0, Pt) });
		await Promise.all(l.map(async ({ rgIdx: e, colName: n, startByte: r, endByte: i }) => {
			let a = await t.slice(r, i), s = mt({
				view: new DataView(a),
				offset: 0
			});
			s && (o[e][n] = s);
		}));
	}
	return o;
}
async function Ht({ file: e, metadata: t, filter: n, filterStrict: r = !0, rowStart: i = 0, rowEnd: a = Infinity, columns: o, bloomFiltersByGroup: s, schemaElements: c, parsers: l }) {
	let u = t.row_groups.map(() => void 0), d = t.row_groups.map(() => ({}));
	if (n && "$nor" in n && Array.isArray(n.$nor)) return {
		pageRangesByGroup: u,
		pageLocationsByGroup: d
	};
	let f = xt(n);
	if (!f.length) return {
		pageRangesByGroup: u,
		pageLocationsByGroup: d
	};
	let p = V(t), m = we(p), h = {
		...Wt(p),
		...c
	}, g = [], _ = [], v = [], y = 0;
	if (t.row_groups.forEach((e, t) => {
		let c = Number(e.num_rows), u = y + c, p = c > 0 && u > i && y < a;
		if (y = u, !p || wt({
			rowGroup: e,
			physicalColumns: m,
			filter: n,
			strict: r,
			bloomFilters: s?.[t],
			schemaElements: h
		})) return;
		let b = {}, x = 0, S = /* @__PURE__ */ new Set(), C = !1;
		for (let n of f) {
			let r = m.indexOf(n);
			if (r === -1) continue;
			let i = e.columns[r];
			if (!i?.meta_data || !i.column_index_offset || !i.column_index_length || !i.offset_index_offset || !i.offset_index_length) continue;
			let a = h[n];
			if (!a) continue;
			C = !0, S.add(n);
			let o = Number(i.column_index_offset), s = Number(i.offset_index_offset), c = o + i.column_index_length, u = s + i.offset_index_length;
			g.push({
				startByte: o,
				endByte: c
			}, {
				startByte: s,
				endByte: u
			}), x++, _.push(async (e) => {
				let [r, i] = await Promise.all([e.slice(o, c), e.slice(s, u)]), f = tt({
					view: new DataView(r),
					offset: 0
				}, a, l), p = nt({
					view: new DataView(i),
					offset: 0
				});
				d[t][n] = p.page_locations, b[n] = {
					minValues: f.min_values,
					maxValues: f.max_values,
					nullPages: f.null_pages,
					nullCounts: f.null_counts,
					pageStarts: p.page_locations.map((e) => Number(e.first_row_index)),
					element: a
				};
			});
		}
		if (C) for (let n of e.columns) {
			let e = n.meta_data;
			if (!e) continue;
			let r = e.path_in_schema[0], i = e.path_in_schema.join(".");
			if (o && !o.includes(r) || S.has(i) || !n.offset_index_offset || !n.offset_index_length) continue;
			S.add(i);
			let a = Number(n.offset_index_offset), s = a + n.offset_index_length;
			g.push({
				startByte: a,
				endByte: s
			}), x++, _.push(async (e) => {
				let n = await e.slice(a, s), r = nt({
					view: new DataView(n),
					offset: 0
				});
				d[t][i] = r.page_locations;
			});
		}
		x && v.push({
			rgIdx: t,
			groupRows: c,
			columnPages: b
		});
	}), _.length) {
		let t = Gt(e, { fetches: Ut(g) });
		await Promise.all(_.map((e) => e(t)));
		for (let { rgIdx: e, groupRows: t, columnPages: i } of v) u[e] = At(n, i, t, r);
	}
	return {
		pageRangesByGroup: u,
		pageLocationsByGroup: d
	};
}
function Ut(e, t = 0, n = Infinity) {
	let r = e.map((e) => ({ ...e })).sort((e, t) => e.startByte - t.startByte || e.endByte - t.endByte), i = [];
	for (let e of r) {
		let r = i[i.length - 1];
		r && e.startByte <= r.endByte + t && Math.max(r.endByte, e.endByte) - r.startByte <= n ? r.endByte = Math.max(r.endByte, e.endByte) : i.push(e);
	}
	return i;
}
function Wt(e) {
	let t = {};
	function n(e) {
		if (e.children.length) for (let t of e.children) n(t);
		else t[e.path.join(".")] = e.element;
	}
	return n(e), t;
}
function Gt(e, { fetches: t }) {
	let n = t.map(({ startByte: t, endByte: n }) => {
		try {
			return e.slice(t, n);
		} catch (e) {
			return Promise.reject(e);
		}
	});
	return {
		byteLength: e.byteLength,
		slice(r, i = e.byteLength) {
			let a = t.findIndex(({ startByte: e, endByte: t }) => e <= r && i <= t);
			if (a < 0) return e.slice(r, i);
			if (t[a].startByte !== r || t[a].endByte !== i) {
				let e = r - t[a].startByte, o = i - t[a].startByte;
				return n[a] instanceof Promise ? n[a].then((t) => t.slice(e, o)) : n[a].slice(e, o);
			}
			return n[a];
		}
	};
}
// ../../node_modules/hyparquet/src/variant.js
var Kt = new TextDecoder("utf-8", { ignoreBOM: !0 }), qt = /* @__PURE__ */ new WeakMap();
function Jt(e, t = he) {
	if (Array.isArray(e)) return e.map((e) => Jt(e, t));
	if (typeof e != "object") return e;
	if ("metadata" in e) {
		let n = Zt(e.metadata), r = e.typed_value && Yt(e.typed_value, n, t), i = e.value && Qt(Xt(e.value), n, t);
		return r && i ? {
			...i,
			...r
		} : r ?? i;
	}
	return e;
}
function Yt(e, t, n) {
	if (e instanceof Date) return e;
	if (e && typeof e == "object" && !Array.isArray(e) && !(e instanceof Uint8Array)) {
		if ("typed_value" in e && e.typed_value !== null && e.typed_value !== void 0) return Yt(e.typed_value, t, n);
		if ("value" in e && e.value instanceof Uint8Array) return Qt(Xt(e.value), t, n);
		if ("typed_value" in e || "value" in e) return null;
		let r = {};
		for (let [i, a] of Object.entries(e)) t.dictionary.includes(i) && (r[i] = Yt(a, t, n));
		return r;
	}
	return e instanceof Uint8Array ? Qt(Xt(e), t, n) : Array.isArray(e) ? e.map((e) => Yt(e, t, n)) : e;
}
function Xt(e) {
	return {
		view: new DataView(e.buffer, e.byteOffset, e.byteLength),
		offset: 0
	};
}
function Zt(e) {
	let t = qt.get(e.buffer);
	t || (t = /* @__PURE__ */ new Map(), qt.set(e.buffer, t));
	let n = `${e.byteOffset}:${e.byteLength}`, r = t.get(n);
	if (r) return r;
	let i = Xt(e), a = i.view.getUint8(i.offset++), o = a & 15;
	if (o !== 1) throw Error(`parquet unsupported variant metadata version: ${o}`);
	let s = (a >> 4 & 1) == 1, c = (a >> 6 & 3) + 1, l = J(i, c), u = Array(l + 1);
	for (let e = 0; e < u.length; e++) u[e] = J(i, c);
	let d = i.offset, f = Array(l);
	for (let t = 0; t < l; t++) {
		let n = u[t], r = u[t + 1], i = new Uint8Array(e.buffer, e.byteOffset + d + n, r - n);
		f[t] = Kt.decode(i);
	}
	let p = {
		dictionary: f,
		sorted: s
	};
	return t.set(n, p), p;
}
function J(e, t) {
	let n = 0;
	for (let r = 0; r < t; r++) n |= e.view.getUint8(e.offset + r) << r * 8;
	return e.offset += t, n;
}
function Qt(e, t, n) {
	let r = e.view.getUint8(e.offset++), i = r & 3, a = r >> 2;
	if (i === 0) return $t(e, a, n);
	if (i === 2) return en(e, a, t, n);
	if (i === 3) return tn(e, a, t, n);
	let o = new Uint8Array(e.view.buffer, e.view.byteOffset + e.offset, a);
	return e.offset += a, Kt.decode(o);
}
function $t(e, t, n) {
	switch (t) {
		case 0: return null;
		case 1: return !0;
		case 2: return !1;
		case 3: {
			let t = e.view.getInt8(e.offset);
			return e.offset += 1, t;
		}
		case 4: {
			let t = e.view.getInt16(e.offset, !0);
			return e.offset += 2, t;
		}
		case 5: {
			let t = e.view.getInt32(e.offset, !0);
			return e.offset += 4, t;
		}
		case 6: {
			let t = e.view.getBigInt64(e.offset, !0);
			return e.offset += 8, t;
		}
		case 7: {
			let t = e.view.getFloat64(e.offset, !0);
			return e.offset += 8, t;
		}
		case 8: return nn(e, 4);
		case 9: return nn(e, 8);
		case 10: return nn(e, 16);
		case 11: {
			let t = e.view.getInt32(e.offset, !0);
			return e.offset += 4, n.dateFromDays(t);
		}
		case 12:
		case 13: {
			let t = e.view.getBigInt64(e.offset, !0);
			return e.offset += 8, n.timestampFromMicroseconds(t);
		}
		case 14: {
			let t = e.view.getFloat32(e.offset, !0);
			return e.offset += 4, t;
		}
		case 15: return rn(e);
		case 16: {
			let t = rn(e);
			return Kt.decode(t);
		}
		case 17: {
			let t = e.view.getBigInt64(e.offset, !0);
			return e.offset += 8, t;
		}
		case 18:
		case 19: {
			let t = e.view.getBigInt64(e.offset, !0);
			return e.offset += 8, n.timestampFromNanoseconds(t);
		}
		case 20: {
			let t = new Uint8Array(e.view.buffer, e.view.byteOffset + e.offset, 16);
			e.offset += 16;
			let n = Array.from(t, (e) => e.toString(16).padStart(2, "0")).join("");
			return `${n.slice(0, 8)}-${n.slice(8, 12)}-${n.slice(12, 16)}-${n.slice(16, 20)}-${n.slice(20)}`;
		}
		default: throw Error(`parquet unsupported variant primitive type: ${t}`);
	}
}
function en(e, t, n, r) {
	let i = (t & 3) + 1, a = (t >> 2 & 3) + 1, o = t >> 4 & 1 ? J(e, 4) : e.view.getUint8(e.offset++), s = Array(o);
	for (let t = 0; t < o; t++) s[t] = J(e, a);
	let c = Array(o + 1);
	for (let t = 0; t < c.length; t++) c[t] = J(e, i);
	let l = {};
	for (let t = 0; t < o; t++) {
		let i = n.dictionary[s[t]];
		l[i] = Qt({
			view: e.view,
			offset: e.offset + c[t]
		}, n, r);
	}
	return e.offset += c[c.length - 1], l;
}
function tn(e, t, n, r) {
	let i = t & 3, a = t >> 2 & 1, o = i + 1, s = J(e, a ? 4 : 1), c = Array(s + 1);
	for (let t = 0; t < c.length; t++) c[t] = J(e, o);
	let l = e.offset, u = Array(s);
	for (let t = 0; t < s; t++) {
		let i = {
			view: e.view,
			offset: l + c[t]
		};
		u[t] = Qt(i, n, r);
	}
	return e.offset = l + c[c.length - 1], u;
}
function nn(e, t) {
	let n = e.view.getUint8(e.offset);
	e.offset += 1;
	let r;
	if (t === 4) r = BigInt(e.view.getInt32(e.offset, !0)), e.offset += 4;
	else if (t === 8) r = e.view.getBigInt64(e.offset, !0), e.offset += 8;
	else {
		let t = e.view.getBigUint64(e.offset, !0);
		r = e.view.getBigInt64(e.offset + 8, !0) << 64n | t, e.offset += 16;
	}
	return Number(r) / 10 ** n;
}
function rn(e) {
	let t = e.view.getUint32(e.offset, !0);
	e.offset += 4;
	let n = new Uint8Array(e.view.buffer, e.view.byteOffset + e.offset, t);
	return e.offset += t, n;
}
// ../../node_modules/hyparquet/src/assemble.js
function an(e, t, n, r, i) {
	let a = Ee(i);
	if (!t?.length && !n.length) {
		if (!a || !r.length) return r;
		t = Array(r.length).fill(a);
	}
	let o = t?.length || n.length, s = i.map(({ element: e }) => e.repetition_type), c = 0, l = [e], u = e, d = 0, f = 0, p = 0;
	if (n[0]) for (; d < s.length - 2 && p < n[0];) d++, s[d] !== "REQUIRED" && (u = u.at(-1), l.push(u), f++), s[d] === "REPEATED" && p++;
	for (let e = 0; e < o; e++) {
		let i = t?.length ? t[e] : a, o = n[e];
		for (; d && (o < p || s[d] !== "REPEATED");) s[d] !== "REQUIRED" && (l.pop(), f--), s[d] === "REPEATED" && p--, d--;
		for (u = l.at(-1); (d < s.length - 2 || s[d + 1] === "REPEATED") && (f < i || s[d + 1] === "REQUIRED");) {
			if (d++, s[d] !== "REQUIRED") {
				let e = [];
				u.push(e), u = e, l.push(e), f++;
			}
			s[d] === "REPEATED" && p++;
		}
		i === a ? u.push(r[c++]) : d === s.length - 2 ? u.push(s[d + 1] === "REPEATED" ? [] : null) : u.push([]);
	}
	if (!e.length) for (let e = 0; e < a; e++) {
		let e = [];
		u.push(e), u = e;
	}
	return e;
}
function on(e, t, n, r = 0) {
	let i = t.path.join("."), a = t.element.repetition_type === "OPTIONAL", o = a ? r + 1 : r;
	if (De(t)) {
		let s = t.children[0], c = o;
		s.children.length === 1 && (s = s.children[0], c++), on(e, s, n, c);
		let l = s.path.join("."), u = e.get(l);
		if (!u) throw Error("parquet list column missing values");
		a && sn(u, r), e.set(i, u), e.delete(l);
	} else if (Oe(t)) {
		let s = t.children[0].element.name;
		on(e, t.children[0].children[0], n, o + 1), on(e, t.children[0].children[1], n, o + 1);
		let c = e.get(`${i}.${s}.key`), l = e.get(`${i}.${s}.value`);
		if (!c) throw Error("parquet map column missing keys");
		if (!l) throw Error("parquet map column missing values");
		if (c.length !== l.length) throw Error("parquet map column key/value length mismatch");
		let u = cn(c, l, o);
		a && sn(u, r), e.delete(`${i}.${s}.key`), e.delete(`${i}.${s}.value`), e.set(i, u);
	} else if (t.children.length) {
		let o = t.element.repetition_type === "REQUIRED" ? r : r + 1, s = {};
		for (let r of t.children) {
			on(e, r, n, o);
			let t = e.get(r.path.join("."));
			if (!t) throw Error("parquet struct missing child data");
			s[r.element.name] = t;
		}
		for (let n of t.children) e.delete(n.path.join("."));
		let c = ln(s, o);
		t.element.logical_type?.type === "VARIANT" && (c = Jt(c, n)), a && sn(c, r), e.set(i, c);
	}
}
function sn(e, t) {
	for (let n = 0; n < e.length; n++) t ? sn(e[n], t - 1) : e[n] = e[n].length ? e[n][0] : null;
}
function cn(e, t, n) {
	let r = [];
	for (let i = 0; i < e.length; i++) if (n) r.push(cn(e[i], t[i], n - 1));
	else if (e[i]) {
		let n = {};
		for (let r = 0; r < e[i].length; r++) {
			let a = t[i][r];
			n[e[i][r]] = a === void 0 ? null : a;
		}
		r.push(n);
	} else r.push(void 0);
	return r;
}
function ln(e, t) {
	let n = Object.keys(e), r = e[n[0]]?.length, i = [];
	for (let a = 0; a < r; a++) {
		let o = {};
		for (let t of n) {
			if (e[t].length !== r) throw Error("parquet struct parsing error");
			o[t] = e[t][a];
		}
		t ? i.push(ln(o, t - 1)) : i.push(o);
	}
	return i;
}
// ../../node_modules/hyparquet/src/alp.js
var un = [
	1,
	10,
	100,
	1e3,
	1e4,
	1e5,
	1e6,
	1e7,
	1e8,
	1e9,
	1e10,
	1e11,
	0xe8d4a51000,
	0x9184e72a000,
	0x5af3107a4000,
	0x38d7ea4c68000,
	0x2386f26fc10000,
	0x16345785d8a0000,
	0xde0b6b3a7640000
], dn = [
	1,
	.1,
	.01,
	.001,
	1e-4,
	1e-5,
	1e-6,
	1e-7,
	1e-8,
	1e-9,
	1e-10,
	1e-11,
	1e-12,
	1e-13,
	1e-14,
	1e-15,
	1e-16,
	1e-17,
	1e-18
], fn = un.slice(0, 11).map(Math.fround), pn = dn.slice(0, 11).map(Math.fround);
function mn(e, t, n) {
	if (n === "FLOAT") return gn(e, t);
	if (n === "DOUBLE") return _n(e, t);
	throw Error(`ALP encoding unsupported type: ${n}`);
}
function hn(e) {
	let { view: t } = e, n = t.getUint8(e.offset++);
	if (n !== 0) throw Error(`ALP unsupported compression mode: ${n}`);
	let r = t.getUint8(e.offset++);
	if (r !== 0) throw Error(`ALP unsupported integer encoding: ${r}`);
	let i = t.getUint8(e.offset++);
	if (i < 3 || i > 15) throw Error(`ALP invalid log_vector_size: ${i}`);
	let a = 1 << i, o = t.getInt32(e.offset, !0);
	e.offset += 4;
	let s = Math.ceil(o / a), c = e.offset;
	return e.offset += s * 4, {
		vectorSize: a,
		numElements: o,
		numVectors: s,
		offsetArrayStart: c
	};
}
function gn(e, t) {
	let { view: n } = e, { vectorSize: r, numElements: i, numVectors: a, offsetArrayStart: o } = hn(e);
	if (i !== t) throw Error(`ALP num_elements ${i} does not match expected ${t}`);
	let s = new Float32Array(t), c = new Uint8Array(s.buffer);
	for (let t = 0; t < a; t++) {
		e.offset = o + n.getUint32(o + t * 4, !0);
		let a = t * r, l = Math.min(r, i - a), u = n.getUint8(e.offset++), d = n.getUint8(e.offset++), f = n.getUint16(e.offset, !0);
		e.offset += 2;
		let p = n.getInt32(e.offset, !0);
		e.offset += 4;
		let m = yn(e, l, n.getUint8(e.offset++)), h = fn[d], g = pn[u];
		for (let e = 0; e < l; e++) {
			let t = m[e] + p | 0;
			s[a + e] = Math.fround(Math.fround(t) * h) * g;
		}
		vn(e, f, 4, c, a);
	}
	return s;
}
function _n(e, t) {
	let { view: n } = e, { vectorSize: r, numElements: i, numVectors: a, offsetArrayStart: o } = hn(e);
	if (i !== t) throw Error(`ALP num_elements ${i} does not match expected ${t}`);
	let s = new Float64Array(t), c = new Uint8Array(s.buffer);
	for (let t = 0; t < a; t++) {
		e.offset = o + n.getUint32(o + t * 4, !0);
		let a = t * r, l = Math.min(r, i - a), u = n.getUint8(e.offset++), d = n.getUint8(e.offset++), f = n.getUint16(e.offset, !0);
		e.offset += 2;
		let p = n.getBigInt64(e.offset, !0);
		e.offset += 8;
		let m = n.getUint8(e.offset++), h = un[d], g = dn[u], _ = Number(p);
		if (m <= 32 && Number.isSafeInteger(_)) {
			let t = yn(e, l, m);
			for (let e = 0; e < l; e++) s[a + e] = (t[e] + _) * h * g;
		} else {
			let t = bn(e, l, m);
			for (let e = 0; e < l; e++) {
				let n = BigInt.asIntN(64, t[e] + p);
				s[a + e] = Number(n) * h * g;
			}
		}
		vn(e, f, 8, c, a);
	}
	return s;
}
function vn(e, t, n, r, i) {
	if (!t) return;
	let { view: a } = e, o = e.offset, s = o + t * 2, c = new Uint8Array(a.buffer, a.byteOffset + s, t * n);
	for (let e = 0; e < t; e++) {
		let t = (i + a.getUint16(o + e * 2, !0)) * n;
		r.set(c.subarray(e * n, (e + 1) * n), t);
	}
	e.offset = s + t * n;
}
function yn(e, t, n) {
	let r = new Uint32Array(t);
	if (!n) return r;
	let { view: i } = e, a = e.offset, o = 2 ** n, s = 0;
	for (let e = 0; e < t; e++) {
		let t = a + (s >>> 3), c = s & 7, l = i.getUint8(t++) >>> c, u = 8 - c;
		for (; u < n;) l += i.getUint8(t++) * 2 ** u, u += 8;
		r[e] = l % o, s += n;
	}
	return e.offset = a + Math.ceil(t * n / 8), r;
}
function bn(e, t, n) {
	let r = new BigUint64Array(t);
	if (!n) return r;
	let { view: i } = e, a = e.offset, o = (1n << BigInt(n)) - 1n, s = 0n, c = 0, l = a;
	for (let e = 0; e < t; e++) {
		for (; c < n;) s |= BigInt(i.getUint8(l++)) << BigInt(c), c += 8;
		r[e] = s & o, s >>= BigInt(n), c -= n;
	}
	return e.offset = a + Math.ceil(t * n / 8), r;
}
// ../../node_modules/hyparquet/src/delta.js
function xn(e, t, n) {
	if (n instanceof Int32Array) {
		Sn(e, t, n);
		return;
	}
	let r = z(e), i = z(e);
	z(e);
	let a = Ge(e), o = 0;
	n[o++] = a;
	let s = r / i;
	for (; o < t;) {
		let r = Ge(e), c = new Uint8Array(i);
		for (let t = 0; t < i; t++) c[t] = e.view.getUint8(e.offset++);
		for (let l = 0; l < i && o < t; l++) {
			let i = c[l];
			if (i) {
				let c = 0, l = s, u = (1n << BigInt(i)) - 1n;
				for (; l && o < t;) {
					let t = BigInt(e.view.getUint32(e.offset, !0) >>> c) & u;
					for (c += i; c >= 32;) c -= 32, e.offset += 4, c && (t |= BigInt(e.view.getUint32(e.offset, !0)) << BigInt(i - c) & u);
					let s = r + t;
					a += s, n[o++] = a, l--;
				}
				l && (e.offset += Math.ceil((l * i + c) / 8));
			} else for (let e = 0; e < s && o < t; e++) a += r, n[o++] = a;
		}
	}
}
function Sn(e, t, n) {
	let r = z(e), i = z(e);
	z(e);
	let a = We(e), o = 0;
	n[o++] = a;
	let s = r / i, { view: c } = e;
	for (; o < t;) {
		let r = Cn(e), l = e.offset, u = l + i;
		for (let e = 0; e < i && o < t; e++) {
			let i = c.getUint8(l + e), d = u + s * i / 8, f = 0;
			for (let e = 0; e < s && o < t; e++) {
				let e = 0, t = 0;
				for (; t < i;) {
					let n = Math.min(8 - f, i - t);
					t < 32 && (e |= (c.getUint8(u) >>> f & (1 << n) - 1) << t), t += n, f += n, f === 8 && (f = 0, u++);
				}
				a = a + r + e | 0, n[o++] = a;
			}
			u = d;
		}
		e.offset = u;
	}
}
function Cn(e) {
	let t = e.offset, n = z(e), r = e.offset - t === 5 ? e.view.getUint8(t + 4) >>> 4 & 1 : 0;
	return (n >>> 1 | r << 31) ^ -(n & 1);
}
function wn(e, t, n) {
	let r = new Int32Array(t);
	xn(e, t, r);
	for (let i = 0; i < t; i++) n[i] = new Uint8Array(e.view.buffer, e.view.byteOffset + e.offset, r[i]), e.offset += r[i];
}
function Tn(e, t, n) {
	let r = new Int32Array(t);
	xn(e, t, r);
	let i = new Int32Array(t);
	xn(e, t, i);
	for (let a = 0; a < t; a++) {
		let t = new Uint8Array(e.view.buffer, e.view.byteOffset + e.offset, i[a]);
		r[a] ? (n[a] = new Uint8Array(r[a] + i[a]), n[a].set(n[a - 1].subarray(0, r[a])), n[a].set(t, r[a])) : n[a] = t, e.offset += i[a];
	}
}
// ../../node_modules/hyparquet/src/encoding.js
function Y(e, t, n, r) {
	r === void 0 && (r = e.view.getUint32(e.offset, !0), e.offset += 4);
	let i = e.offset, a = 0;
	for (; a < n.length;) {
		let r = z(e);
		if (r & 1) a = Dn(e, r, t, n, a);
		else {
			let i = r >>> 1;
			En(e, i, t, n, a), a += i;
		}
	}
	e.offset = i + r;
}
function En(e, t, n, r, i) {
	let a = n + 7 >> 3, o = 0;
	for (let t = 0; t < a; t++) o |= e.view.getUint8(e.offset++) << (t << 3);
	for (let e = 0; e < t; e++) r[i + e] = o;
}
function Dn(e, t, n, r, i) {
	let a = t >> 1 << 3, o = (1 << n) - 1, s = 0;
	if (e.offset < e.view.byteLength) s = e.view.getUint8(e.offset++);
	else if (o) throw Error(`parquet bitpack offset ${e.offset} out of range`);
	let c = 8, l = 0;
	for (; a;) l > 8 ? (l -= 8, c -= 8, s >>>= 8) : c - l < n ? (s |= e.view.getUint8(e.offset) << c, e.offset++, c += 8) : (i < r.length && (r[i++] = s >> l & o), a--, l += n);
	return i;
}
function On(e, t, n, r) {
	let i = kn(n, r), a = new Uint8Array(t * i);
	for (let n = 0; n < i; n++) for (let r = 0; r < t; r++) a[r * i + n] = e.view.getUint8(e.offset++);
	if (n === "FLOAT") return new Float32Array(a.buffer);
	if (n === "DOUBLE") return new Float64Array(a.buffer);
	if (n === "INT32") return new Int32Array(a.buffer);
	if (n === "INT64") return new BigInt64Array(a.buffer);
	if (n === "FIXED_LEN_BYTE_ARRAY") {
		let e = Array(t);
		for (let n = 0; n < t; n++) e[n] = a.subarray(n * i, (n + 1) * i);
		return e;
	}
	throw Error(`parquet byte_stream_split unsupported type: ${n}`);
}
function kn(e, t) {
	switch (e) {
		case "INT32":
		case "FLOAT": return 4;
		case "INT64":
		case "DOUBLE": return 8;
		case "FIXED_LEN_BYTE_ARRAY":
			if (!t) throw Error("parquet byteWidth missing type_length");
			return t;
		default: throw Error(`parquet unsupported type: ${e}`);
	}
}
// ../../node_modules/hyparquet/src/plain.js
function An(e, t, n, r) {
	if (n === 0) return [];
	if (t === "BOOLEAN") return jn(e, n);
	if (t === "INT32") return Mn(e, n);
	if (t === "INT64") return Nn(e, n);
	if (t === "INT96") return Pn(e, n);
	if (t === "FLOAT") return Fn(e, n);
	if (t === "DOUBLE") return In(e, n);
	if (t === "BYTE_ARRAY") return Ln(e, n);
	if (t === "FIXED_LEN_BYTE_ARRAY") {
		if (!r) throw Error("parquet missing fixed length");
		return Rn(e, n, r);
	}
	throw Error(`parquet unhandled type: ${t}`);
}
function jn(e, t) {
	let n = Array(t);
	for (let r = 0; r < t; r++) {
		let t = e.offset + (r / 8 | 0), i = r % 8, a = e.view.getUint8(t);
		n[r] = !!(a & 1 << i);
	}
	return e.offset += Math.ceil(t / 8), n;
}
function Mn(e, t) {
	let n = (e.view.byteOffset + e.offset) % 4 ? new Int32Array(zn(e.view.buffer, e.view.byteOffset + e.offset, t * 4)) : new Int32Array(e.view.buffer, e.view.byteOffset + e.offset, t);
	return e.offset += t * 4, n;
}
function Nn(e, t) {
	let n = (e.view.byteOffset + e.offset) % 8 ? new BigInt64Array(zn(e.view.buffer, e.view.byteOffset + e.offset, t * 8)) : new BigInt64Array(e.view.buffer, e.view.byteOffset + e.offset, t);
	return e.offset += t * 8, n;
}
function Pn(e, t) {
	let n = Array(t);
	for (let r = 0; r < t; r++) {
		let t = e.view.getBigInt64(e.offset + r * 12, !0), i = e.view.getInt32(e.offset + r * 12 + 8, !0);
		n[r] = BigInt(i) << 64n | t;
	}
	return e.offset += t * 12, n;
}
function Fn(e, t) {
	let n = (e.view.byteOffset + e.offset) % 4 ? new Float32Array(zn(e.view.buffer, e.view.byteOffset + e.offset, t * 4)) : new Float32Array(e.view.buffer, e.view.byteOffset + e.offset, t);
	return e.offset += t * 4, n;
}
function In(e, t) {
	let n = (e.view.byteOffset + e.offset) % 8 ? new Float64Array(zn(e.view.buffer, e.view.byteOffset + e.offset, t * 8)) : new Float64Array(e.view.buffer, e.view.byteOffset + e.offset, t);
	return e.offset += t * 8, n;
}
function Ln(e, t) {
	let n = Array(t);
	for (let r = 0; r < t; r++) {
		let t = e.view.getUint32(e.offset, !0);
		e.offset += 4, n[r] = new Uint8Array(e.view.buffer, e.view.byteOffset + e.offset, t), e.offset += t;
	}
	return n;
}
function Rn(e, t, n) {
	let r = Array(t);
	for (let i = 0; i < t; i++) r[i] = new Uint8Array(e.view.buffer, e.view.byteOffset + e.offset, n), e.offset += n;
	return r;
}
function zn(e, t, n) {
	let r = new ArrayBuffer(n);
	return new Uint8Array(r).set(new Uint8Array(e, t, n)), r;
}
// ../../node_modules/hyparquet/src/snappy.js
var Bn = [
	0,
	255,
	65535,
	16777215,
	4294967295
];
function Vn(e, t, n, r, i) {
	for (let a = 0; a < i; a++) n[r + a] = e[t + a];
}
function Hn(e, t) {
	let n = e.byteLength, r = t.byteLength, i = 0, a = 0;
	for (; i < n;) {
		let t = e[i];
		if (i++, t < 128) break;
	}
	if (r && i >= n) throw Error("invalid snappy length header");
	for (; i < n;) {
		let r = e[i], o = 0;
		if (i++, i >= n) throw Error("missing eof marker");
		if (r & 3) {
			let s = 0;
			switch (r & 3) {
				case 1:
					o = (r >>> 2 & 7) + 4, s = e[i] + (r >>> 5 << 8), i++;
					break;
				case 2:
					if (n <= i + 1) throw Error("snappy error end of input");
					o = (r >>> 2) + 1, s = e[i] + (e[i + 1] << 8), i += 2;
					break;
				case 3:
					if (n <= i + 3) throw Error("snappy error end of input");
					o = (r >>> 2) + 1, s = e[i] + (e[i + 1] << 8) + (e[i + 2] << 16) + (e[i + 3] << 24), i += 4;
			}
			if (s === 0 || isNaN(s)) throw Error(`invalid offset ${s} pos ${i} inputLength ${n}`);
			if (s > a) throw Error("cannot copy from before start of buffer");
			Vn(t, a - s, t, a, o), a += o;
		} else {
			let o = (r >>> 2) + 1;
			if (o > 60) {
				if (i + 3 >= n) throw Error("snappy error literal pos + 3 >= inputLength");
				let t = o - 60;
				o = e[i] + (e[i + 1] << 8) + (e[i + 2] << 16) + (e[i + 3] << 24), o = (o & Bn[t]) + 1, i += t;
			}
			if (i + o > n) throw Error("snappy error literal exceeds input length");
			Vn(e, i, t, a, o), i += o, a += o;
		}
	}
	if (a !== r) throw Error("premature end of input");
}
// ../../node_modules/hyparquet/src/datapage.js
function Un(e, t, { type: n, element: r, schemaPath: i }) {
	let a = new DataView(e.buffer, e.byteOffset, e.byteLength), o = {
		view: a,
		offset: 0
	}, s, c = Wn(o, t, i), { definitionLevels: l, numNulls: u } = Gn(o, t, i), d = t.num_values - u;
	if (t.encoding === "PLAIN") s = An(o, n, d, r.type_length);
	else if (t.encoding === "PLAIN_DICTIONARY" || t.encoding === "RLE_DICTIONARY" || t.encoding === "RLE") {
		let e = n === "BOOLEAN" ? 1 : a.getUint8(o.offset++);
		e ? (s = Array(d), n === "BOOLEAN" ? (Y(o, e, s), s = s.map((e) => !!e)) : Y(o, e, s, a.byteLength - o.offset)) : s = new Uint8Array(d);
	} else if (t.encoding === "BYTE_STREAM_SPLIT") s = On(o, d, n, r.type_length);
	else if (t.encoding === "ALP") s = mn(o, d, n);
	else if (t.encoding === "DELTA_BINARY_PACKED") s = n === "INT32" ? new Int32Array(d) : new BigInt64Array(d), xn(o, d, s);
	else if (t.encoding === "DELTA_LENGTH_BYTE_ARRAY") s = Array(d), wn(o, d, s);
	else if (t.encoding === "DELTA_BYTE_ARRAY") s = Array(d), Tn(o, d, s);
	else throw Error(`parquet unsupported encoding: ${t.encoding}`);
	return {
		definitionLevels: l,
		repetitionLevels: c,
		dataPage: s
	};
}
function Wn(e, t, n) {
	if (n.length > 1) {
		let r = Te(n);
		if (r) {
			let n = Array(t.num_values);
			return Y(e, Xn(r), n), n;
		}
	}
	return [];
}
function Gn(e, t, n) {
	let r = Ee(n);
	if (!r) return {
		definitionLevels: [],
		numNulls: 0
	};
	let i = Array(t.num_values);
	Y(e, Xn(r), i);
	let a = t.num_values;
	for (let e of i) e === r && a--;
	return a === 0 && (i.length = 0), {
		definitionLevels: i,
		numNulls: a
	};
}
function Kn(e, t, n, r) {
	let i, a = r?.[n];
	if (n === "UNCOMPRESSED") i = e;
	else if (a) i = a(e, t);
	else if (n === "SNAPPY") i = new Uint8Array(t), Hn(e, i);
	else throw Error(`parquet unsupported compression codec: ${n}`);
	if (i?.length !== t) throw Error(`parquet decompressed page length ${i?.length} does not match header ${t}`);
	return i;
}
function qn(e, t, n) {
	let r = {
		view: new DataView(e.buffer, e.byteOffset, e.byteLength),
		offset: 0
	}, { type: i, element: a, schemaPath: o, codec: s, compressors: c } = n, l = t.data_page_header_v2;
	if (!l) throw Error("parquet data page header v2 is undefined");
	let u = Jn(r, l, o);
	r.offset = l.repetition_levels_byte_length;
	let d = Yn(r, l, o), f = t.uncompressed_page_size - l.definition_levels_byte_length - l.repetition_levels_byte_length, p = e.subarray(r.offset);
	l.is_compressed !== !1 && f && (p = Kn(p, f, s, c));
	let m = new DataView(p.buffer, p.byteOffset, p.byteLength), h = {
		view: m,
		offset: 0
	}, g, _ = l.num_values - l.num_nulls;
	if (l.encoding === "PLAIN") g = An(h, i, _, a.type_length);
	else if (l.encoding === "RLE") g = Array(_), Y(h, 1, g), g = g.map((e) => !!e);
	else if (l.encoding === "PLAIN_DICTIONARY" || l.encoding === "RLE_DICTIONARY") {
		let e = m.getUint8(h.offset++);
		g = Array(_), Y(h, e, g, f - 1);
	} else if (l.encoding === "DELTA_BINARY_PACKED") g = i === "INT32" ? new Int32Array(_) : new BigInt64Array(_), xn(h, _, g);
	else if (l.encoding === "DELTA_LENGTH_BYTE_ARRAY") g = Array(_), wn(h, _, g);
	else if (l.encoding === "DELTA_BYTE_ARRAY") g = Array(_), Tn(h, _, g);
	else if (l.encoding === "BYTE_STREAM_SPLIT") g = On(h, _, i, a.type_length);
	else if (l.encoding === "ALP") g = mn(h, _, i);
	else throw Error(`parquet unsupported encoding: ${l.encoding}`);
	return {
		definitionLevels: d,
		repetitionLevels: u,
		dataPage: g
	};
}
function Jn(e, t, n) {
	let r = Te(n);
	if (!r) return [];
	let i = Array(t.num_values);
	return Y(e, Xn(r), i, t.repetition_levels_byte_length), i;
}
function Yn(e, t, n) {
	let r = Ee(n);
	if (r) {
		let n = Array(t.num_values);
		return Y(e, Xn(r), n, t.definition_levels_byte_length), n;
	}
}
function Xn(e) {
	return 32 - Math.clz32(e);
}
// ../../node_modules/hyparquet/src/column.js
function Zn(e, { groupStart: t, selectStart: n, selectEnd: r }, i, a) {
	let { pathInSchema: o, schemaPath: s } = i, c = ke(s), l = [], u, d, f = 0, p = 0, m = a && (() => {
		d && a({
			pathInSchema: o,
			columnData: d,
			rowStart: t + f - d.length,
			rowEnd: t + f
		});
	});
	for (; (c ? f < r : e.offset < e.view.byteLength - 1) && !(e.offset >= e.view.byteLength - 1);) {
		let t = $n(e);
		if (t.type === "DICTIONARY_PAGE") {
			let { data: n } = Qn(e, t, i, u, void 0, 0);
			n && (u = _e(n, i));
		} else {
			let r = d?.length || 0, a = Qn(e, t, i, u, d, n - f);
			a.skipped ? (l.length || (p += a.skipped), f += a.skipped) : a.data && d === a.data ? f += a.data.length - r : a.data && a.data.length && (m?.(), l.push(a.data), f += a.data.length, d = a.data);
		}
	}
	return m?.(), {
		data: l,
		skipped: p
	};
}
function Qn(e, t, n, r, i, a) {
	let { type: o, element: s, schemaPath: c, codec: l, compressors: u } = n, d = new Uint8Array(e.view.buffer, e.view.byteOffset + e.offset, t.compressed_page_size);
	if (e.offset += t.compressed_page_size, t.type === "DATA_PAGE") {
		let e = t.data_page_header;
		if (!e) throw Error("parquet data page header is undefined");
		if (a > e.num_values && ke(c)) return { skipped: e.num_values };
		let { definitionLevels: o, repetitionLevels: s, dataPage: f } = Un(Kn(d, Number(t.uncompressed_page_size), l, u), e, n), p = ge(f, r, e.encoding, n);
		return {
			skipped: 0,
			data: an(Array.isArray(i) ? i : [], o, s, p, c)
		};
	}
	if (t.type === "DATA_PAGE_V2") {
		let e = t.data_page_header_v2;
		if (!e) throw Error("parquet data page header v2 is undefined");
		if (a > e.num_rows) return { skipped: e.num_rows };
		let { definitionLevels: o, repetitionLevels: s, dataPage: l } = qn(d, t, n), u = ge(l, r, e.encoding, n);
		return {
			skipped: 0,
			data: an(Array.isArray(i) ? i : [], o, s, u, c)
		};
	}
	if (t.type === "DICTIONARY_PAGE") {
		let e = t.dictionary_page_header;
		if (!e) throw Error("parquet dictionary page header is undefined");
		let n = Kn(d, Number(t.uncompressed_page_size), l, u);
		return {
			skipped: 0,
			data: An({
				view: new DataView(n.buffer, n.byteOffset, n.byteLength),
				offset: 0
			}, o, e.num_values, s.type_length)
		};
	}
	throw Error(`parquet unsupported page type: ${t.type}`);
}
function $n(e) {
	let t = Ve(e);
	return {
		type: I[t.field_1],
		uncompressed_page_size: t.field_2,
		compressed_page_size: t.field_3,
		crc: t.field_4,
		data_page_header: t.field_5 && {
			num_values: t.field_5.field_1,
			encoding: P[t.field_5.field_2],
			definition_level_encoding: P[t.field_5.field_3],
			repetition_level_encoding: P[t.field_5.field_4],
			statistics: er(t.field_5.field_5)
		},
		index_page_header: t.field_6,
		dictionary_page_header: t.field_7 && {
			num_values: t.field_7.field_1,
			encoding: P[t.field_7.field_2],
			is_sorted: t.field_7.field_3
		},
		data_page_header_v2: t.field_8 && {
			num_values: t.field_8.field_1,
			num_nulls: t.field_8.field_2,
			num_rows: t.field_8.field_3,
			encoding: P[t.field_8.field_4],
			definition_levels_byte_length: t.field_8.field_5,
			repetition_levels_byte_length: t.field_8.field_6,
			is_compressed: t.field_8.field_7 === void 0 || t.field_8.field_7,
			statistics: er(t.field_8.field_8)
		}
	};
}
function er(e) {
	return e && {
		max: e.field_1,
		min: e.field_2,
		null_count: e.field_3,
		distinct_count: e.field_4,
		max_value: e.field_5,
		min_value: e.field_6,
		is_max_value_exact: e.field_7,
		is_min_value_exact: e.field_8
	};
}
// ../../node_modules/hyparquet/src/rowgroup.js
function tr(e, { metadata: t }, n) {
	let r = [], i = V(t), a = n.chunks.filter((e) => "pageLocations" in e || "offsetIndex" in e), o = Promise.all(a.map(async (t) => {
		if ("pageLocations" in t) return nr(n, t, t.pageLocations);
		if (!("offsetIndex" in t)) throw Error("parquet expected offset index");
		let r = await e.file.slice(t.offsetIndex.startByte, t.offsetIndex.endByte), i = nt({
			view: new DataView(r),
			offset: 0
		}).page_locations;
		return nr(n, t, i);
	})).then((t) => {
		let n = t.flatMap((e) => e.fetches);
		return {
			file: Gt(e.file, { fetches: Ut(n, 0, Pt) }),
			selections: t
		};
	}), s = 0;
	for (let t of n.chunks) {
		let { path_in_schema: a } = t.columnMetadata, c = Ce(i, a), l = {
			pathInSchema: a,
			element: c[c.length - 1].element,
			schemaPath: c,
			...e,
			...t.columnMetadata,
			parsers: {
				...he,
				...e.parsers
			}
		}, { startByte: u, endByte: d } = t.range;
		if ("pageLocations" in t || "offsetIndex" in t) {
			let t = s++;
			r.push({
				pathInSchema: a,
				data: o.then(({ file: r, selections: i }) => rr({
					...e,
					file: r
				}, n, i[t], l))
			});
		} else r.push({
			pathInSchema: a,
			data: Promise.resolve(e.file.slice(u, d)).then((t) => Zn({
				view: new DataView(t),
				offset: 0
			}, n, l, e.onPage))
		});
	}
	return {
		groupStart: n.groupStart,
		groupRows: n.groupRows,
		selectStart: n.selectStart,
		selectEnd: n.selectEnd,
		asyncColumns: r
	};
}
function nr(e, t, n) {
	let { data_page_offset: r, dictionary_page_offset: i } = t.columnMetadata, { selectStart: a, selectEnd: o } = e, { startByte: s, endByte: c } = t.range, l = -1, u = i || r < n[0].offset;
	for (let t = 0; t < n.length; t++) {
		let r = n[t], i = Number(r.first_row_index), u = t + 1 < n.length ? Number(n[t + 1].first_row_index) : e.groupRows;
		l < 0 && u > a && (s = Number(r.offset), l = i), i < o && (c = Number(r.offset) + r.compressed_page_size);
	}
	if (l < 0 && (l = 0), !u) return {
		skipped: l,
		fetches: [{
			startByte: s,
			endByte: c
		}]
	};
	if (!l) return {
		skipped: l,
		fetches: [{
			startByte: t.range.startByte,
			endByte: c
		}]
	};
	let d = {
		startByte: t.range.startByte,
		endByte: Number(n[0].offset)
	};
	return {
		skipped: l,
		fetches: [d, {
			startByte: s,
			endByte: c
		}]
	};
}
async function rr(e, t, { skipped: n, fetches: r }, i) {
	let a;
	if (r.length > 1) {
		let [t, n] = r, i = t.endByte - t.startByte, [o, s] = await Promise.all([e.file.slice(t.startByte, t.endByte), e.file.slice(n.startByte, n.endByte)]), c = new Uint8Array(i + s.byteLength);
		c.set(new Uint8Array(o, 0, i)), c.set(new Uint8Array(s), i), a = new DataView(c.buffer);
	} else a = new DataView(await e.file.slice(r[0].startByte, r[0].endByte));
	let { data: o, skipped: s } = Zn({
		view: a,
		offset: 0
	}, n ? {
		...t,
		groupStart: t.groupStart + n,
		selectStart: t.selectStart - n,
		selectEnd: t.selectEnd - n
	} : t, i, e.onPage);
	return {
		data: o,
		skipped: n + s
	};
}
async function ir({ asyncColumns: e }, t, n, r, i) {
	let a = await Promise.all(e.map((e) => e.data.then(({ skipped: e, data: t }) => ({
		skipped: e,
		data: yt(t)
	})))), o = n - t;
	if (i === "object") {
		let n = Array(o);
		for (let r = 0; r < o; r++) {
			let i = {};
			for (let n = 0; n < e.length; n++) {
				let { data: o, skipped: s } = a[n];
				i[e[n].pathInSchema[0]] = o[t + r - s];
			}
			n[r] = i;
		}
		return n;
	}
	let s = e.map((e) => e.pathInSchema[0]).filter((e) => !r || r.includes(e)), c = r ?? s, l = c.map((t) => e.findIndex((e) => e.pathInSchema[0] === t)), u = Array(o);
	for (let n = 0; n < o; n++) {
		let r = Array(e.length);
		for (let e = 0; e < c.length; e++) {
			let i = l[e];
			if (i < 0) throw Error(`parquet column not found: ${c[e]}`);
			let { data: o, skipped: s } = a[i];
			r[e] = o[t + n - s];
		}
		u[n] = r;
	}
	return u;
}
function ar(e, t, n) {
	let { asyncColumns: r } = e, i = {
		...he,
		...n
	}, a = [];
	for (let n of t.children) if (n.children.length) {
		let t = r.filter((e) => e.pathInSchema[0] === n.element.name);
		if (!t.length) continue;
		a.push({
			pathInSchema: n.path,
			data: (async () => {
				let r = await Promise.all(t.map((e) => e.data)), a = /* @__PURE__ */ new Map(), o = r.map(({ data: e }) => yt(e)), s = Math.max(e.selectStart ?? 0, ...r.map((e) => e.skipped)), c = Math.min(e.selectEnd ?? Infinity, ...r.map((e, t) => e.skipped + o[t].length));
				for (let e = 0; e < t.length; e++) {
					let n = s - r[e].skipped, i = Math.max(0, c - s);
					a.set(t[e].pathInSchema.join("."), o[e].slice(n, n + i));
				}
				on(a, n, i);
				let l = a.get(n.element.name);
				if (!l) throw Error("parquet column data not assembled");
				return {
					data: [l],
					skipped: s
				};
			})()
		});
	} else {
		let e = r.find((e) => e.pathInSchema[0] === n.element.name);
		e && a.push(e);
	}
	return {
		...e,
		asyncColumns: a
	};
}
// ../../node_modules/hyparquet/src/scan.js
async function or(e) {
	let t = await sr(e);
	return {
		options: t,
		plan: It(t)
	};
}
async function sr(e) {
	let t = e.metadata ?? await Ye(e.file, e), n = V(t).children.map((e) => e.element.name), r = St(e.filter).filter((e) => !n.includes(e));
	if (r.length) throw Error(`parquet filter columns not found: ${r.join(", ")}`);
	if (e.columns) {
		let t = e.columns.filter((e) => !n.includes(e));
		if (t.length) throw Error(`parquet column not found: ${t[0]}`);
	}
	let i = {
		...e,
		metadata: t
	};
	return i = await lr(i), i = await ur(i), i;
}
function cr(e, t) {
	let n = {
		...e,
		file: Gt(e.file, t)
	};
	return t.groups.map((e) => tr(n, t, e));
}
async function lr(e) {
	if (!e.useBloomFilters || !e.filter || !e.metadata) return e;
	let t = V(e.metadata), n = {};
	for (let e of t.children) n[e.element.name] = e.element;
	let r = await Vt({
		file: e.file,
		metadata: e.metadata,
		filter: e.filter,
		filterStrict: e.filterStrict,
		rowStart: e.rowStart,
		rowEnd: e.rowEnd
	});
	return {
		...e,
		bloomFiltersByGroup: r,
		schemaElements: n
	};
}
async function ur(e) {
	if (!e.usePageIndex || !e.filter || !e.metadata) return e;
	let { pageRangesByGroup: t, pageLocationsByGroup: n } = await Ht({
		file: e.file,
		metadata: e.metadata,
		filter: e.filter,
		filterStrict: e.filterStrict,
		rowStart: e.rowStart,
		rowEnd: e.rowEnd,
		columns: e.columns,
		bloomFiltersByGroup: e.bloomFiltersByGroup,
		schemaElements: e.schemaElements,
		parsers: e.parsers
	});
	return {
		...e,
		pageRangesByGroup: t,
		pageLocationsByGroup: n
	};
}
// ../../node_modules/hyparquet/src/read.js
var dr = Symbol("rowIndex");
async function fr(e) {
	e.metadata ??= await Ye(e.file, e);
	let { rowStart: t = 0, rowEnd: n, columns: r, onChunk: i, onComplete: a, rowFormat: o, filter: s, filterStrict: c = !0 } = e;
	if (s && o !== "object") throw Error("parquet filter requires rowFormat: \"object\"");
	if (e.includeRowIndex && o !== "object") throw Error("parquet includeRowIndex requires rowFormat: \"object\"");
	let l = St(s), u = r;
	if (r && l.length) {
		let e = new Set(r), t = l.filter((t) => !e.has(t));
		t.length && (u = [...r, ...t]);
	}
	let d = await or(u === r ? e : {
		...e,
		columns: u
	}), f = d.options, p = u !== r, m = cr(f, d.plan);
	if (!a && !i) {
		await pr(m);
		return;
	}
	if (!f.metadata) throw Error("parquet requires metadata");
	let h = V(f.metadata), g = m.map((t) => ar(t, h, e.parsers));
	if (i) for (let e of g) for (let t of e.asyncColumns) t.data.then(({ data: n, skipped: r }) => {
		let a = e.groupStart + r;
		for (let e of n) i({
			columnName: t.pathInSchema[0],
			columnData: e,
			rowStart: a,
			rowEnd: a + e.length
		}), a += e.length;
	}, () => {});
	if (a) {
		await pr(g);
		let i = [];
		for (let a of g) {
			let d = a.selectStart ?? Math.max(t - a.groupStart, 0), f = a.selectEnd ?? Math.min((n ?? Infinity) - a.groupStart, a.groupRows), m = o === "object" ? await ir(a, d, f, u, "object") : await ir(a, d, f, r, "array");
			if (e.includeRowIndex) for (let e = 0; e < m.length; e++) Object.defineProperty(m[e], dr, { value: a.groupStart + d + e });
			if (s) {
				for (let e of m) if (q(e, s, c)) {
					if (p && r) for (let t of l) r.includes(t) || delete e[t];
					i.push(e);
				}
			} else vt(i, m);
		}
		a(i);
	} else await pr(g);
}
async function pr(e) {
	let t = e.flatMap((e) => e.asyncColumns.map((e) => e.data)), n = (await Promise.allSettled(t)).find((e) => e.status === "rejected");
	if (n) throw n.reason;
}
function mr(e) {
	return new Promise((t, n) => {
		fr({
			...e,
			rowFormat: "object",
			onComplete: t
		}).catch(n);
	});
}
// ../../node_modules/fzstd/esm/index.mjs
var hr = ArrayBuffer, X = Uint8Array, gr = Uint16Array, _r = Int16Array, vr = Int32Array, yr = function(e, t, n) {
	if (X.prototype.slice) return X.prototype.slice.call(e, t, n);
	(t == null || t < 0) && (t = 0), (n == null || n > e.length) && (n = e.length);
	var r = new X(n - t);
	return r.set(e.subarray(t, n)), r;
}, br = function(e, t, n, r) {
	if (X.prototype.fill) return X.prototype.fill.call(e, t, n, r);
	for ((n == null || n < 0) && (n = 0), (r == null || r > e.length) && (r = e.length); n < r; ++n) e[n] = t;
	return e;
}, xr = function(e, t, n, r) {
	if (X.prototype.copyWithin) return X.prototype.copyWithin.call(e, t, n, r);
	for ((n == null || n < 0) && (n = 0), (r == null || r > e.length) && (r = e.length); n < r;) e[t++] = e[n++];
}, Sr = [
	"invalid zstd data",
	"window size too large (>2046MB)",
	"invalid block type",
	"FSE accuracy too high",
	"match distance too far back",
	"unexpected EOF"
], Z = function(e, t, n) {
	var r = Error(t || Sr[e]);
	if (r.code = e, Error.captureStackTrace && Error.captureStackTrace(r, Z), !n) throw r;
	return r;
}, Cr = function(e, t, n) {
	for (var r = 0, i = 0; r < n; ++r) i |= e[t++] << (r << 3);
	return i;
}, wr = function(e, t) {
	return (e[t] | e[t + 1] << 8 | e[t + 2] << 16 | e[t + 3] << 24) >>> 0;
}, Tr = function(e, t) {
	var n = e[0] | e[1] << 8 | e[2] << 16;
	if (n == 3126568 && e[3] == 253) {
		var r = e[4], i = r >> 5 & 1, a = r >> 2 & 1, o = r & 3, s = r >> 6;
		r & 8 && Z(0);
		var c = 6 - i, l = o == 3 ? 4 : o, u = Cr(e, c, l);
		c += l;
		var d = s ? 1 << s : i, f = Cr(e, c, d) + (s == 1 && 256), p = f;
		if (!i) {
			var m = 1 << 10 + (e[5] >> 3);
			p = m + (m >> 3) * (e[5] & 7);
		}
		p > 2145386496 && Z(1);
		var h = new X((t == 1 ? f || p : t ? 0 : p) + 12);
		return h[0] = 1, h[4] = 4, h[8] = 8, {
			b: c + d,
			y: 0,
			l: 0,
			d: u,
			w: t && t != 1 ? t : h.subarray(12),
			e: p,
			o: new vr(h.buffer, 0, 3),
			u: f,
			c: a,
			m: Math.min(131072, p)
		};
	}
	if ((n >> 4 | e[3] << 20) == 25481893) return wr(e, 4) + 8;
	Z(0);
}, Q = function(e) {
	for (var t = 0; 1 << t <= e; ++t);
	return t - 1;
}, Er = function(e, t, n) {
	var r = (t << 3) + 4, i = (e[t] & 15) + 5;
	i > n && Z(3);
	for (var a = 1 << i, o = a, s = -1, c = -1, l = -1, u = a, d = new hr(512 + (a << 2)), f = new _r(d, 0, 256), p = new gr(d, 0, 256), m = new gr(d, 512, a), h = 512 + (a << 1), g = new X(d, h, a), _ = new X(d, h + a); s < 255 && o > 0;) {
		var v = Q(o + 1), y = r >> 3, b = (1 << v + 1) - 1, x = (e[y] | e[y + 1] << 8 | e[y + 2] << 16) >> (r & 7) & b, S = (1 << v) - 1, C = b - o - 1, w = x & S;
		if (w < C ? (r += v, x = w) : (r += v + 1, x > S && (x -= C)), f[++s] = --x, x == -1 ? (o += x, g[--u] = s) : o -= x, !x) do {
			var T = r >> 3;
			c = (e[T] | e[T + 1] << 8) >> (r & 7) & 3, r += 2, s += c;
		} while (c == 3);
	}
	(s > 255 || o) && Z(0);
	for (var E = 0, D = (a >> 1) + (a >> 3) + 3, O = a - 1, k = 0; k <= s; ++k) {
		var A = f[k];
		if (A < 1) p[k] = -A;
		else for (l = 0; l < A; ++l) {
			g[E] = k;
			do
				E = E + D & O;
			while (E >= u);
		}
	}
	for (E && Z(0), l = 0; l < a; ++l) {
		var j = p[g[l]]++, M = _[l] = i - Q(j);
		m[l] = (j << M) - a;
	}
	return [r + 7 >> 3, {
		b: i,
		s: g,
		n: _,
		t: m
	}];
}, Dr = function(e, t) {
	var n = 0, r = -1, i = new X(292), a = e[t], o = i.subarray(0, 256), s = i.subarray(256, 268), c = new gr(i.buffer, 268);
	if (a < 128) {
		var l = Er(e, t + 1, 6), u = l[0], d = l[1];
		t += a;
		var f = u << 3, p = e[t];
		p || Z(0);
		for (var m = 0, h = 0, g = d.b, _ = g, v = (++t << 3) - 8 + Q(p); v -= g, !(v < f);) {
			var y = v >> 3;
			if (m += (e[y] | e[y + 1] << 8) >> (v & 7) & (1 << g) - 1, o[++r] = d.s[m], v -= _, v < f) break;
			y = v >> 3, h += (e[y] | e[y + 1] << 8) >> (v & 7) & (1 << _) - 1, o[++r] = d.s[h], g = d.n[m], m = d.t[m], _ = d.n[h], h = d.t[h];
		}
		++r > 255 && Z(0);
	} else {
		for (r = a - 127; n < r; n += 2) {
			var b = e[++t];
			o[n] = b >> 4, o[n + 1] = b & 15;
		}
		++t;
	}
	var x = 0;
	for (n = 0; n < r; ++n) {
		var S = o[n];
		S > 11 && Z(0), x += S && 1 << S - 1;
	}
	var C = Q(x) + 1, w = 1 << C, T = w - x;
	for (T & T - 1 && Z(0), o[r++] = Q(T) + 1, n = 0; n < r; ++n) {
		var S = o[n];
		++s[o[n] = S && C + 1 - S];
	}
	var E = new X(w << 1), D = E.subarray(0, w), O = E.subarray(w);
	for (c[C] = 0, n = C; n > 0; --n) {
		var k = c[n];
		br(O, n, k, c[n - 1] = k + s[n] * (1 << C - n));
	}
	for (c[0] != w && Z(0), n = 0; n < r; ++n) {
		var A = o[n];
		if (A) {
			var j = c[A];
			br(D, n, j, c[A] = j + (1 << C - A));
		}
	}
	return [t, {
		n: O,
		b: C,
		s: D
	}];
}, Or = (/*#__PURE__*/ Er(/*#__PURE__*/ new X([
	81,
	16,
	99,
	140,
	49,
	198,
	24,
	99,
	12,
	33,
	196,
	24,
	99,
	102,
	102,
	134,
	70,
	146,
	4
]), 0, 6))[1], kr = (/*#__PURE__*/ Er(/*#__PURE__*/ new X([
	33,
	20,
	196,
	24,
	99,
	140,
	33,
	132,
	16,
	66,
	8,
	33,
	132,
	16,
	66,
	8,
	33,
	68,
	68,
	68,
	68,
	68,
	68,
	68,
	68,
	36,
	9
]), 0, 6))[1], Ar = (/*#__PURE__ */ Er(/*#__PURE__*/ new X([
	32,
	132,
	16,
	66,
	102,
	70,
	68,
	68,
	68,
	68,
	36,
	73,
	2
]), 0, 5))[1], jr = function(e, t) {
	for (var n = e.length, r = new vr(n), i = 0; i < n; ++i) r[i] = t, t += 1 << e[i];
	return r;
}, Mr = /*#__PURE__ */ new X((/*#__PURE__ */ new vr([
	0,
	0,
	0,
	0,
	16843009,
	50528770,
	134678020,
	202050057,
	269422093
])).buffer, 0, 36), Nr = /*#__PURE__ */ jr(Mr, 0), Pr = /*#__PURE__ */ new X((/*#__PURE__ */ new vr([
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	0,
	16843009,
	50528770,
	117769220,
	185207048,
	252579084,
	16
])).buffer, 0, 53), Fr = /*#__PURE__ */ jr(Pr, 3), Ir = function(e, t, n) {
	var r = e.length, i = t.length, a = e[r - 1], o = (1 << n.b) - 1, s = -n.b;
	a || Z(0);
	for (var c = 0, l = n.b, u = (r << 3) - 8 + Q(a) - l, d = -1; u > s && d < i;) {
		var f = u >> 3, p = (e[f] | e[f + 1] << 8 | e[f + 2] << 16) >> (u & 7);
		c = (c << l | p) & o, t[++d] = n.s[c], u -= l = n.n[c];
	}
	(u != s || d + 1 != i) && Z(0);
}, Lr = function(e, t, n) {
	var r = 6, i = t.length + 3 >> 2, a = i << 1, o = i + a;
	Ir(e.subarray(r, r += e[0] | e[1] << 8), t.subarray(0, i), n), Ir(e.subarray(r, r += e[2] | e[3] << 8), t.subarray(i, a), n), Ir(e.subarray(r, r += e[4] | e[5] << 8), t.subarray(a, o), n), Ir(e.subarray(r), t.subarray(o), n);
}, Rr = function(e, t, n) {
	var r, i = t.b, a = e[i], o = a >> 1 & 3;
	t.l = a & 1;
	var s = a >> 3 | e[i + 1] << 5 | e[i + 2] << 13, c = (i += 3) + s;
	if (o == 1) return i >= e.length ? void 0 : (t.b = i + 1, n ? (br(n, e[i], t.y, t.y += s), n) : br(new X(s), e[i]));
	if (!(c > e.length)) {
		if (o == 0) return t.b = c, n ? (n.set(e.subarray(i, c), t.y), t.y += s, n) : yr(e, i, c);
		if (o == 2) {
			var l = e[i], u = l & 3, d = l >> 2 & 3, f = l >> 4, p = 0, m = 0;
			u < 2 ? d & 1 ? f |= e[++i] << 4 | (d & 2 && e[++i] << 12) : f = l >> 3 : (m = d, d < 2 ? (f |= (e[++i] & 63) << 4, p = e[i] >> 6 | e[++i] << 2) : d == 2 ? (f |= e[++i] << 4 | (e[++i] & 3) << 12, p = e[i] >> 2 | e[++i] << 6) : (f |= e[++i] << 4 | (e[++i] & 63) << 12, p = e[i] >> 6 | e[++i] << 2 | e[++i] << 10)), ++i;
			var h = n ? n.subarray(t.y, t.y + t.m) : new X(t.m), g = h.length - f;
			if (u == 0) h.set(e.subarray(i, i += f), g);
			else if (u == 1) br(h, e[i++], g);
			else {
				var _ = t.h;
				if (u == 2) {
					var v = Dr(e, i);
					p += i - (i = v[0]), t.h = _ = v[1];
				} else _ || Z(0);
				(m ? Lr : Ir)(e.subarray(i, i += p), h.subarray(g), _);
			}
			var y = e[i++];
			if (y) {
				y == 255 ? y = (e[i++] | e[i++] << 8) + 32512 : y > 127 && (y = y - 128 << 8 | e[i++]);
				var b = e[i++];
				b & 3 && Z(0);
				for (var x = [
					kr,
					Ar,
					Or
				], S = 2; S > -1; --S) {
					var C = b >> (S << 1) + 2 & 3;
					if (C == 1) {
						var w = new X([
							0,
							0,
							e[i++]
						]);
						x[S] = {
							s: w.subarray(2, 3),
							n: w.subarray(0, 1),
							t: new gr(w.buffer, 0, 1),
							b: 0
						};
					} else C == 2 ? (r = Er(e, i, 9 - (S & 1)), i = r[0], x[S] = r[1]) : C == 3 && (t.t || Z(0), x[S] = t.t[S]);
				}
				var T = t.t = x, E = T[0], D = T[1], O = T[2], k = e[c - 1];
				k || Z(0);
				var A = (c << 3) - 8 + Q(k) - O.b, j = A >> 3, M = 0, ee = (e[j] | e[j + 1] << 8) >> (A & 7) & (1 << O.b) - 1;
				j = (A -= D.b) >> 3;
				var N = (e[j] | e[j + 1] << 8) >> (A & 7) & (1 << D.b) - 1;
				j = (A -= E.b) >> 3;
				var te = (e[j] | e[j + 1] << 8) >> (A & 7) & (1 << E.b) - 1;
				for (++y; --y;) {
					var ne = O.s[ee], re = O.n[ee], ie = E.s[te], ae = E.n[te], P = D.s[N], oe = D.n[N];
					j = (A -= P) >> 3;
					var se = 1 << P, F = se + ((e[j] | e[j + 1] << 8 | e[j + 2] << 16 | e[j + 3] << 24) >>> (A & 7) & se - 1);
					j = (A -= Pr[ie]) >> 3;
					var I = Fr[ie] + ((e[j] | e[j + 1] << 8 | e[j + 2] << 16) >> (A & 7) & (1 << Pr[ie]) - 1);
					j = (A -= Mr[ne]) >> 3;
					var ce = Nr[ne] + ((e[j] | e[j + 1] << 8 | e[j + 2] << 16) >> (A & 7) & (1 << Mr[ne]) - 1);
					if (j = (A -= re) >> 3, ee = O.t[ee] + ((e[j] | e[j + 1] << 8) >> (A & 7) & (1 << re) - 1), j = (A -= ae) >> 3, te = E.t[te] + ((e[j] | e[j + 1] << 8) >> (A & 7) & (1 << ae) - 1), j = (A -= oe) >> 3, N = D.t[N] + ((e[j] | e[j + 1] << 8) >> (A & 7) & (1 << oe) - 1), F > 3) t.o[2] = t.o[1], t.o[1] = t.o[0], t.o[0] = F -= 3;
					else {
						var le = F - (ce != 0);
						le ? (F = le == 3 ? t.o[0] - 1 : t.o[le], le > 1 && (t.o[2] = t.o[1]), t.o[1] = t.o[0], t.o[0] = F) : F = t.o[0];
					}
					for (var S = 0; S < ce; ++S) h[M + S] = h[g + S];
					M += ce, g += ce;
					var L = M - F;
					if (L < 0) {
						var R = -L, ue = t.e + L;
						R > I && (R = I);
						for (var S = 0; S < R; ++S) h[M + S] = t.w[ue + S];
						M += R, I -= R, L = 0;
					}
					for (var S = 0; S < I; ++S) h[M + S] = h[L + S];
					M += I;
				}
				if (M != g) for (; g < h.length;) h[M++] = h[g++];
				else M = h.length;
				n ? t.y += M : h = yr(h, 0, M);
			} else if (n) {
				if (t.y += f, g) for (var S = 0; S < f; ++S) h[S] = h[g + S];
			} else g && (h = yr(h, g));
			return t.b = c, h;
		}
		Z(2);
	}
}, zr = function(e, t) {
	if (e.length == 1) return e[0];
	for (var n = new X(t), r = 0, i = 0; r < e.length; ++r) {
		var a = e[r];
		n.set(a, i), i += a.length;
	}
	return n;
};
function Br(e, t) {
	for (var n = [], r = +!t, i = 0, a = 0; e.length;) {
		var o = Tr(e, r || t);
		if (typeof o == "object") {
			for (r ? (t = null, o.w.length == o.u && (n.push(t = o.w), a += o.u)) : (n.push(t), o.e = 0); !o.l;) {
				var s = Rr(e, o, t);
				s || Z(5), t ? o.e = o.y : (n.push(s), a += s.length, xr(o.w, 0, s.length), o.w.set(s, o.w.length - s.length));
			}
			i = o.b + o.c * 4;
		} else i = o;
		e = e.subarray(i);
	}
	return zr(n, a);
}
// src/shared.ts
var Vr = class {
	promise;
	#e = new AbortController();
	#t = 0;
	#n = !1;
	constructor(e) {
		this.promise = e(this.#e.signal);
		let t = () => {
			this.#n = !0;
		};
		this.promise.then(t, t);
	}
	get joinable() {
		return !this.#e.signal.aborted;
	}
	join(e) {
		return e?.aborted ? Promise.reject(e.reason) : (this.#t++, e ? new Promise((t, n) => {
			let r = () => {
				n(e.reason), --this.#t === 0 && setTimeout(() => this.#r(), 0);
			};
			e.addEventListener("abort", r, { once: !0 }), this.promise.then((n) => {
				e.removeEventListener("abort", r), t(n);
			}, (t) => {
				e.removeEventListener("abort", r), n(t);
			});
		}) : this.promise);
	}
	#r() {
		this.#t === 0 && !this.#n && this.#e.abort();
	}
};
function Hr(e, t, n, r) {
	let i = e.get(t);
	if (!i?.joinable) {
		let r = new Vr(n), a = () => {
			e.get(t) === r && e.delete(t);
		};
		r.promise.then(a, a), e.set(t, r), i = r;
	}
	return i.join(r);
}
// src/stac.ts
var Ur = ["gazetteer", "address_index"];
async function Wr(e, t = globalThis.fetch, { signal: n, reload: r = !1 } = {}) {
	let i = await t(e, r ? {
		signal: n,
		cache: "no-cache"
	} : { signal: n });
	if (!i.ok) throw Error(`${e}: HTTP ${i.status}`);
	let a = await i.json();
	if (typeof a?.assets != "object" || a.assets === null) throw Error(`${e}: not a STAC Collection with assets`);
	let o = new URL(e, globalThis.location?.href), s = Object.entries(a.assets).map(([e, t]) => Gr(e, t, o));
	return {
		url: e,
		stac: a,
		assets: (e) => e === void 0 ? s : s.filter((t) => t.roles.includes(e))
	};
}
function Gr(e, t, n) {
	let r = (e) => {
		for (let n of Ur) {
			let r = t[`${n}:${e}`];
			if (typeof r == "number") return r;
		}
	}, i = (e) => typeof t[e] == "number" ? t[e] : void 0;
	return {
		key: e,
		url: new URL(t.href, n).href,
		roles: Array.isArray(t.roles) ? t.roles : [],
		size: i("file:size"),
		checksum: typeof t["file:checksum"] == "string" ? t["file:checksum"] : void 0,
		rowCount: i("table:row_count"),
		rowGroups: r("row_groups"),
		rowGroupRows: r("row_group_rows"),
		footerBytes: r("footer_metadata_bytes"),
		stac: t
	};
}
// src/parquet.ts
var Kr = { ZSTD: (e) => Br(e) }, qr = 524288, Jr = class extends Error {
	url;
	expected;
	actual;
	status;
	constructor(e, t) {
		super(t.status === void 0 ? `${e} is ${t.actual} bytes, the collection says ${t.expected}: the index changed` : `${e} answered ${t.status}: the index changed`), this.name = "StaleIndexError", this.url = e, this.expected = t.expected, this.actual = t.actual, this.status = t.status;
	}
};
async function Yr(e, t, n) {
	let r = e.footerBytes === void 0 ? qr : e.footerBytes + 8, i = ai(t, e), a, o;
	if (e.size !== void 0) a = e.size, o = await Ye(i.buffer(a, n), { initialFetchSize: r });
	else {
		let e = await i.tail(r, n);
		a = e.total;
		let t = i.buffer(a, n);
		o = await Ye({
			byteLength: a,
			slice: (n, r = a) => n >= e.start ? e.body.slice(n - e.start, r - e.start) : t.slice(n, r)
		}, { initialFetchSize: r });
	}
	return Zr(e, o, i, a);
}
function Xr() {
	let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Map();
	return {
		cached(t, n) {
			let r = e.get(t);
			return ei(r, n) ? r : void 0;
		},
		load(n, r, i, a) {
			let o = t.get(n);
			if (o?.read.joinable && ti(o.columns, r)) return o.read.join(i);
			let s = ni(r, e.get(n)?.columns), c = new Vr(async (t) => {
				let r = (await a(s, t)).map(ii), i = ri(e.get(n), {
					columns: s ? new Set(s) : null,
					rows: r
				});
				return e.set(n, i), i;
			}), l = {
				read: c,
				columns: s ? new Set(s) : null
			}, u = () => {
				t.get(n) === l && t.delete(n);
			};
			return c.promise.then(u, u), t.set(n, l), c.join(i);
		}
	};
}
function Zr(e, t, n, r) {
	let i = [], a = 0;
	for (let e of t.row_groups) i.push(a), a += Number(e.num_rows);
	let o = Xr(), s = Xr(), c = (e) => (a, o) => {
		let s = i[e];
		return mr({
			file: n.buffer(r, o),
			metadata: t,
			rowStart: s,
			rowEnd: s + Number(t.row_groups[e].num_rows),
			columns: a,
			compressors: Kr
		});
	}, l = (e) => (i, a) => mr({
		file: n.buffer(r, a),
		metadata: t,
		columns: i,
		compressors: Kr,
		filter: e,
		usePageIndex: !0
	}), u = (n) => {
		for (let r of n) if (!Number.isInteger(r) || r < 0 || r >= t.row_groups.length) throw RangeError(`${e.url} has no row group ${r}`);
	};
	return {
		asset: e,
		metadata: t,
		groupsWhere(n, r) {
			let i = t.row_groups[0];
			if (!i) return [];
			let a = i.columns.findIndex((e) => e.meta_data?.path_in_schema.join(".") === n);
			if (a < 0) throw Error(`${e.url} has no column ${n}`);
			let o = [];
			return t.row_groups.forEach((e, t) => {
				let n = e.columns[a]?.meta_data?.statistics, i = n?.min_value ?? n?.min, s = n?.max_value ?? n?.max;
				(i === void 0 || s === void 0 || r(i, s)) && o.push(t);
			}), o;
		},
		async readRows(e, { columns: t, signal: n } = {}) {
			n?.throwIfAborted();
			let r = [...new Set(e)].sort((e, t) => e - t);
			u(r);
			let i = await Promise.allSettled(r.map((e) => o.cached(e, t) ?? o.load(e, t, n, c(e))));
			n?.throwIfAborted();
			let a = [];
			for (let e of i) {
				if (e.status === "rejected") throw e.reason;
				a.push(e.value);
			}
			return a.flatMap((e) => e.rows);
		},
		async readWhere(e, { columns: t, signal: n } = {}) {
			n?.throwIfAborted();
			let r = Qr(e), i = s.cached(r, t) ?? await s.load(r, t, n, l(e));
			return n?.throwIfAborted(), i.rows.slice();
		},
		async preparePageIndex(e, { signal: r } = {}) {
			r?.throwIfAborted();
			let i = [...new Set(e)].sort((e, t) => e - t);
			u(i), await n.hold($r(t, i), r);
		}
	};
}
function Qr(e) {
	return JSON.stringify(e, (e, t) => typeof t == "bigint" ? { bigint: String(t) } : t);
}
function $r(e, t) {
	let n = [];
	for (let r of t) for (let t of e.row_groups[r].columns) {
		if (t.column_index_offset !== void 0 && t.column_index_length) {
			let e = Number(t.column_index_offset);
			n.push([e, e + t.column_index_length]);
		}
		if (t.offset_index_offset !== void 0 && t.offset_index_length) {
			let e = Number(t.offset_index_offset);
			n.push([e, e + t.offset_index_length]);
		}
	}
	n.sort((e, t) => e[0] - t[0]);
	let r = [];
	for (let [e, t] of n) {
		let n = r.at(-1);
		n && e <= n[1] ? n[1] = Math.max(n[1], t) : r.push([e, t]);
	}
	return r;
}
function ei(e, t) {
	return e !== void 0 && ti(e.columns, t);
}
function ti(e, t) {
	return e === null || t !== void 0 && t.every((t) => e.has(t));
}
function ni(e, t) {
	if (e !== void 0) return [.../* @__PURE__ */ new Set([...e, ...t ?? []])];
}
function ri(e, t) {
	return !e || ei(t, e.columns === null ? void 0 : [...e.columns]) ? t : {
		columns: t.columns && e.columns ? /* @__PURE__ */ new Set([...e.columns, ...t.columns]) : null,
		rows: t.rows.map((t, n) => ii({
			...e.rows[n],
			...t
		}))
	};
}
function ii(e) {
	for (let t of Object.values(e)) (Array.isArray(t) || Object.getPrototypeOf(t ?? 0) === Object.prototype) && Object.freeze(t);
	return Object.freeze(e);
}
function ai(e, t) {
	let n = t.size, r = [], i = async (r, i) => {
		let a = await e(t.url, {
			headers: { Range: r },
			signal: i
		}), o = /\/(\d+)$/.exec(a.headers.get("Content-Range") ?? ""), s = o ? Number(o[1]) : void 0;
		if (n !== void 0 && s !== void 0 && s !== n) throw new Jr(t.url, {
			expected: n,
			actual: s
		});
		if (a.status === 404 || a.status === 410) throw new Jr(t.url, { status: a.status });
		if (a.status === 200) throw a.body?.cancel().catch(() => {}), Error(`the server ignored the Range request for ${t.url}`);
		if (a.status !== 206) throw Error(`${t.url}: HTTP ${a.status} for ${r}`);
		return {
			body: await a.arrayBuffer(),
			total: s
		};
	}, a = async (e, n, r) => {
		let { body: a } = await i(`bytes=${e}-${n - 1}`, r);
		if (a.byteLength !== n - e) throw Error(`${t.url}: asked for ${n - e} bytes, got ${a.byteLength}`);
		return a;
	}, o = (e, t) => {
		let n = [];
		for (let i = e; i < t;) {
			let e = r.find((e) => e.read.joinable && e.start <= i && i < e.end);
			if (!e) return;
			n.push(e), i = e.end;
		}
		return n;
	}, s = (e, t) => {
		let n = [], i = e, a = r.filter((n) => n.read.joinable && n.start < t && e < n.end).sort((e, t) => e.start - t.start);
		for (let e of a) e.start > i && n.push([i, e.start]), i = Math.max(i, e.end);
		return i < t && n.push([i, t]), n;
	}, c = async (e, t, n, r) => {
		let i = await Promise.all(e.map((e) => e.read.join(r)));
		if (e.length === 1) return i[0].slice(t - e[0].start, n - e[0].start);
		let a = new Uint8Array(n - t);
		return e.forEach((e, r) => {
			let o = Math.max(t, e.start), s = Math.min(n, e.end);
			a.set(new Uint8Array(i[r], o - e.start, s - o), o - t);
		}), a.buffer;
	};
	return {
		buffer: (e, t) => {
			let n = /* @__PURE__ */ new Map();
			return {
				byteLength: e,
				slice(r, i = e) {
					if (i <= r) return /* @__PURE__ */ new ArrayBuffer(0);
					let s = `${r}-${i}`, l = n.get(s);
					if (!l) {
						let e = o(r, i);
						l = e ? c(e, r, i, t) : a(r, i, t), n.set(s, l);
					}
					return l;
				}
			};
		},
		async tail(e, r) {
			let { body: a, total: o } = await i(`bytes=-${e}`, r);
			if (o === void 0) throw Error(`${t.url}: no file:size in the collection and no Content-Range`);
			return n ??= o, {
				body: a,
				start: o - a.byteLength,
				total: o
			};
		},
		async hold(e, t) {
			let n = /* @__PURE__ */ new Set();
			for (let [t, i] of e) if (!(i <= t)) {
				for (let [e, n] of s(t, i)) {
					let t = new Vr((t) => a(e, n, t)), i = {
						start: e,
						end: n,
						read: t
					};
					r.push(i), t.promise.catch(() => {
						let e = r.indexOf(i);
						e >= 0 && r.splice(e, 1);
					});
				}
				for (let e of o(t, i)) n.add(e);
			}
			await Promise.all([...n].map((e) => e.read.join(t)));
		}
	};
}
async function oi(e, t = globalThis.fetch, { signal: n } = {}) {
	let r = await Wr(e, t, { signal: n }), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o = 0, s = new AbortController(), c = async (n, c) => {
		let l = await Wr(e, t, {
			signal: c,
			reload: !0
		});
		o === n && (r = l, i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Map(), o++, s.abort(), s = new AbortController());
	};
	return {
		get collection() {
			return r;
		},
		async open(e, { signal: n } = {}) {
			let o = r, s = i, c = a, l = typeof e == "string" ? o.assets(e)[0] : o.assets().find(e);
			if (!l) {
				let t = typeof e == "string" ? `with role ${e}` : "that matches";
				throw Error(`${o.url} has no asset ${t}`);
			}
			return n?.throwIfAborted(), s.get(l.key) || Hr(c, l.key, async (e) => {
				let n = await Yr(l, t, e);
				return s.has(l.key) || s.set(l.key, n), s.get(l.key);
			}, n);
		},
		async run(e, { signal: t } = {}) {
			let n = o;
			try {
				return await e();
			} catch (r) {
				if (!(r instanceof Jr)) throw r;
				return o === n && await c(n, t), await e();
			}
		},
		prefetch(e) {
			e(s.signal).catch(() => {});
		}
	};
}
// src/gazetteer.ts
var si = 5242880, ci = .9, li = "gazetteer-index", ui = "prominent", di = [
	"name",
	"name_norm",
	"feature_id",
	"bbox"
], fi = [
	"parent_name",
	"name_lang",
	"alt_of",
	"addresses"
], pi = { matchClass: "exact" };
async function mi({ url: e, fetch: t, fullLoadBytes: n = si, signal: r }) {
	let i = await oi(e, t, { signal: r });
	if (!i.collection.assets(li).length) throw Error(`${e} has no asset with role ${li}`);
	let a = /* @__PURE__ */ new WeakMap(), o = /* @__PURE__ */ new Map(), s = async (e, t) => a.get(e) || Hr(o, e, async (t) => {
		let n = e.metadata.row_groups.map((e, t) => t), r = await e.readRows(n, {
			columns: yi(e),
			signal: t
		}), i = a.get(e) ?? xi(r);
		return a.set(e, i), i;
	}, t), c = (e) => vi(e) <= n, l = async (e, t, n) => {
		let r = await _i(i, hi, n);
		if (c(r)) {
			let i = await s(r, n), a = Ci(i.entries, e, !1);
			return Ei(a.length ? a : wi(i.entries, e), i.primaries, t);
		}
		let a = r.groupsWhere("name_norm", (t, n) => bi(String(t), String(n), e)), o = xi(await r.readRows(a, {
			columns: yi(r),
			signal: n
		})), l = Ci(o.entries, e, !0);
		if (l.length || !gi(i.collection)) return Ei(l, o.primaries, t);
		let u = await s(await _i(i, gi, n), n);
		return Ei(wi(u.entries, e), u.primaries, t);
	}, u = async (e, t) => {
		let n = await _i(i, hi, t), r;
		if (c(n)) r = (await s(n, t)).primaries;
		else {
			let i = n.groupsWhere("feature_id", (t, n) => String(t) <= e && e <= String(n));
			r = xi(await n.readRows(i, {
				columns: yi(n),
				signal: t
			})).primaries;
		}
		let a = r.get(e);
		return a && Di(a, a, pi, !1);
	};
	return {
		async search(e, { limit: t = 10, signal: n } = {}) {
			n?.throwIfAborted();
			let r = g(e);
			if (!r || !(t > 0)) return [];
			let a = await i.run(() => l(r, t, n), { signal: n });
			return n?.throwIfAborted(), a;
		},
		async get(e, { signal: t } = {}) {
			t?.throwIfAborted();
			let n = await i.run(() => u(e, t), { signal: t });
			return t?.throwIfAborted(), n;
		}
	};
}
function hi(e) {
	let t = e.assets(li);
	return t.find((e) => !e.roles.includes(ui)) ?? t[0];
}
function gi(e) {
	let t = hi(e);
	return e.assets(li).find((e) => e.roles.includes(ui) && e.key !== t?.key);
}
function _i(e, t, n) {
	let r = t(e.collection);
	if (!r) throw Error(`${e.collection.url} has no asset with role ${li}`);
	return e.open((e) => e.key === r.key, { signal: n });
}
function vi(e) {
	return e.asset.size === void 0 ? e.metadata.row_groups.reduce((e, t) => e + Number(t.total_compressed_size ?? t.total_byte_size), 0) : e.asset.size;
}
function yi(e) {
	let t = new Set(V(e.metadata).children.map((e) => e.element.name)), n = di.filter((e) => !t.has(e));
	if (n.length) throw Error(`${e.asset.url} has no column ${n.join(", ")}`);
	return [...di, ...fi.filter((e) => t.has(e))];
}
function bi(e, t, n) {
	return t >= n && (e <= n || e.startsWith(n));
}
function xi(e) {
	let t = e.map(Si), n = /* @__PURE__ */ new Map();
	for (let e of t) !e.alternate && !n.has(e.featureId) && n.set(e.featureId, e);
	return {
		entries: t,
		primaries: n
	};
}
function Si(e) {
	let t = e.bbox, n = e.alt_of ?? null;
	return {
		name: String(e.name),
		nameNorm: String(e.name_norm),
		featureId: String(n ?? e.feature_id),
		parentName: typeof e.parent_name == "string" ? e.parent_name : null,
		nameLang: typeof e.name_lang == "string" && e.name_lang ? e.name_lang : null,
		alternate: n !== null,
		bbox: [
			Number(t?.xmin),
			Number(t?.ymin),
			Number(t?.xmax),
			Number(t?.ymax)
		],
		addresses: "addresses" in e ? Number(e.addresses ?? 0) : void 0
	};
}
function Ci(e, t, n) {
	let r = [];
	for (let i of e) {
		let e = b(i.nameNorm, t);
		!e || n && e !== "exact" && e !== "prefix" || r.push(Ti(i, { matchClass: e }));
	}
	return r;
}
function wi(e, t) {
	let n = [];
	for (let r of e) {
		let e = c(t, r.nameNorm);
		e < ci || n.push(Ti(r, {
			matchClass: "fuzzy",
			similarity: e
		}));
	}
	return n;
}
function Ti(e, t) {
	return {
		entry: e,
		rank: t,
		count: e.addresses,
		name: e.name,
		id: e.featureId
	};
}
function Ei(e, t, n) {
	e.sort((e, t) => x(e, t) || Number(e.entry.alternate) - Number(t.entry.alternate));
	let r = /* @__PURE__ */ new Map();
	for (let t of e) r.has(t.id) || r.set(t.id, t);
	let i = [...r.values()].map((e) => ({
		...e,
		primary: t.get(e.id) ?? e.entry
	})), a = /* @__PURE__ */ new Map();
	for (let { primary: e } of i) a.set(e.nameNorm, (a.get(e.nameNorm) ?? 0) + 1);
	return i.slice(0, n).map((e) => Di(e.entry, e.primary, e.rank, a.get(e.primary.nameNorm) > 1));
}
function Di(e, t, n, r) {
	let i = e !== t && e.nameLang !== null, a = [i ? t.name : null, r ? t.parentName : null].filter((e) => !!e), o = i ? e.name : t.name;
	return {
		type: "place",
		featureId: t.featureId,
		name: t.name,
		label: a.length ? `${o} (${a.join(", ")})` : o,
		parentName: t.parentName,
		bbox: [...t.bbox],
		score: w(n),
		rank: { ...n }
	};
}
// src/addresses.ts
var Oi = "address-streets", ki = "address-points", Ai = {
	required: [
		"codice_istat",
		"street_id",
		"name",
		"name_norm",
		"numbers",
		"bbox"
	],
	optional: [
		"comune",
		"alt_of",
		"number_min",
		"number_max"
	]
}, ji = {
	required: [
		"codice_istat",
		"street_id",
		"id",
		"lon",
		"lat"
	],
	optional: [
		"number",
		"suffix",
		"specificita",
		"metrico",
		"out_of_bounds"
	]
}, Mi = 3, Ni = 2, Pi = /* @__PURE__ */ new Set(["R", "ROSSO"]), Fi = { matchClass: "exact" };
function Ii(e) {
	let t = _(n(e)), r = Wi(t), i = r[0], a = i === void 0 ? null : f(i);
	return {
		text: t,
		words: r,
		letters: r.join("").length,
		streetType: a === i ? null : a
	};
}
function Li(e, t, n = Wi(t)) {
	if (e.text) {
		if (t === e.text) return "exact";
		if (t.startsWith(e.text)) return "prefix";
		if (Gi(e.words, n)) return "wordPrefix";
		if (t.includes(e.text)) return "substring";
	}
}
function Ri(e, t) {
	if (!e.words.length) return;
	let n = { lastIsPrefix: !0 }, r = d(e.words, t, n)?.errors, [i, ...a] = e.words;
	if (e.streetType && !t.some((e) => e.startsWith(i))) {
		let i = d([e.streetType, ...a], t, n);
		i && (r === void 0 || i.errors + 1 < r) && (r = i.errors + 1);
	}
	if (r !== void 0) return {
		matchClass: "fuzzy",
		similarity: 1 - r / e.letters
	};
}
async function zi({ url: e, fetch: t, signal: r }) {
	let i = await oi(e, t, { signal: r });
	for (let t of [Oi, ki]) if (!i.collection.assets(t).length) throw Error(`${e} has no asset with role ${t}`);
	let a = /* @__PURE__ */ new WeakMap(), o = /* @__PURE__ */ new WeakMap(), c = /* @__PURE__ */ new WeakMap(), l = async (e, t) => {
		let n = await i.open(Oi, { signal: t }), r = Bi(a, n), o = r.get(e);
		if (!o) {
			let i = n.groupsWhere("codice_istat", Vi(e)), a = Ui(n, Ai), s = await n.readRows(i, {
				columns: a,
				signal: t
			});
			o = r.get(e), o || (o = Ki(s.filter((t) => t.codice_istat === e)), r.set(e, o), u(e));
		}
		return o;
	}, u = (e) => i.prefetch(async (t) => {
		let n = await i.open(ki, { signal: t });
		await n.preparePageIndex(n.groupsWhere("codice_istat", Vi(e)), { signal: t });
	}), d = async (e, t, n) => {
		let r = await i.open(ki, { signal: n }), a = Bi(o, r), s = (t) => `${e}:${t}`, c = [...new Set(t)].filter((e) => !a.has(s(e))).sort((e, t) => e - t);
		if (c.length) {
			await r.preparePageIndex(r.groupsWhere("codice_istat", Vi(e)), { signal: n });
			let t = Hi(r), i = await r.readWhere({
				codice_istat: { $eq: e },
				street_id: { $in: c.map((e) => t(e)) }
			}, {
				columns: Ui(r, ji),
				signal: n
			}), o = new Map(c.map((e) => [e, []]));
			for (let e of i) o.get(Number(e.street_id))?.push(Ji(e));
			for (let [e, t] of o) a.set(s(e), t);
		}
		return new Map(t.map((e) => [e, a.get(s(e))]));
	}, f = async (e, t, n, r) => !t.text || !(n > 0) ? [] : i.run(async () => ia(await l(e, r), t, n), { signal: r }), p = async (e, t, n, r, a) => {
		let o = Ii(n.street), s = Ii(t);
		return !s.text || !(r > 0) ? [] : i.run(async () => {
			let t = await l(e, a);
			if (!o.text) return ia(t, s, r);
			let i = $i(t, o, 1), c = i[0]?.rank.matchClass, u = i.filter((e) => e.rank.matchClass === c).slice(0, Mi);
			if (!u.length) return ia(t, s, r);
			let f = pa(u, await d(e, u.map((e) => e.id), a), n, ea(i, t), r), p = r - f.filter((e) => e.rank.matchClass !== "fuzzy").length;
			return aa(ia(t, s, r, p), f).slice(0, r);
		}, { signal: a });
	};
	return {
		async streets(e, t, { limit: n = 10, signal: r } = {}) {
			r?.throwIfAborted();
			let i = await f(e, Ii(t), n, r);
			return r?.throwIfAborted(), i;
		},
		async suggest(e, t, { limit: r = 10, signal: i } = {}) {
			i?.throwIfAborted();
			let a = s(n(t)), o = a.number === void 0 && a.metrico === void 0 ? await f(e, Ii(a.street), r, i) : await p(e, t, a, r, i);
			return i?.throwIfAborted(), o;
		},
		async lookup(e, { signal: t } = {}) {
			if (t?.throwIfAborted(), e.streetId === void 0 && e.street === void 0) throw TypeError("lookup needs a streetId or a street name");
			let n = e.street === void 0 ? void 0 : _(e.street), r = await i.run(async () => {
				let r = await l(e.codiceIstat, t), i = /* @__PURE__ */ new Map();
				for (let t of r.rows) e.streetId !== void 0 && t.streetId !== Number(e.streetId) || (n === void 0 ? t.alternate : t.nameNorm !== n) || i.has(t.streetId) || i.set(t.streetId, t);
				if (!i.size) return [];
				let a = [...i.values()].map((e) => Zi(e, Fi)), o = ea(a, r), s = await d(e.codiceIstat, [...i.keys()], t), c = [];
				for (let t of a) for (let n of s.get(t.id)) {
					if (!ha(n, e)) continue;
					let r = {
						match: t,
						point: n,
						rank: Fi,
						alternative: !1
					};
					c.push(_a(r, o.get(t.id)));
				}
				return c;
			}, { signal: t });
			return t?.throwIfAborted(), r;
		},
		async comuni({ signal: e } = {}) {
			e?.throwIfAborted();
			let t = await i.run(async () => {
				let t = await i.open(Oi, { signal: e }), n = c.get(t);
				if (!n) {
					let r = /* @__PURE__ */ new Set(), i = t.groupsWhere("codice_istat", (e, t) => e !== t || (r.add(String(e)), !1)), a = await t.readRows(i, {
						columns: ["codice_istat"],
						signal: e
					});
					for (let e of a) r.add(String(e.codice_istat));
					n = c.get(t) ?? [...r].sort(), c.set(t, n);
				}
				return n;
			}, { signal: e });
			return e?.throwIfAborted(), [...t];
		}
	};
}
function Bi(e, t) {
	let n = e.get(t);
	return n || (n = /* @__PURE__ */ new Map(), e.set(t, n)), n;
}
var Vi = (e) => (t, n) => String(t) <= e && e <= String(n);
function Hi(e) {
	return V(e.metadata).children.find((e) => e.element.name === "street_id")?.element.type === "INT64" ? BigInt : Number;
}
function Ui(e, t) {
	let n = new Set(V(e.metadata).children.map((e) => e.element.name)), r = t.required.filter((e) => !n.has(e));
	if (r.length) throw Error(`${e.asset.url} has no column ${r.join(", ")}`);
	return [...t.required, ...t.optional.filter((e) => n.has(e))];
}
function Wi(e) {
	return e.split(/[ -]+/).filter(Boolean);
}
function Gi(e, t) {
	if (!e.length) return !1;
	let n = 0;
	for (let r of e) {
		for (; n < t.length && !t[n].startsWith(r);) n++;
		if (n === t.length) return !1;
		n++;
	}
	return !0;
}
function Ki(e) {
	let t = e.map(qi), n = /* @__PURE__ */ new Map();
	for (let e of t) !e.alternate && !n.has(e.streetId) && n.set(e.streetId, e);
	let r = /* @__PURE__ */ new Map();
	for (let e of [...n.values()].sort((e, t) => e.streetId - t.streetId)) r.set(e.nameNorm, [...r.get(e.nameNorm) ?? [], e]);
	return {
		rows: t,
		primaries: n,
		byName: r
	};
}
function qi(e) {
	let t = e.bbox, n = e.alt_of ?? null, r = String(e.name_norm);
	return {
		codiceIstat: String(e.codice_istat),
		comune: Xi(e.comune),
		streetId: Number(n ?? e.street_id),
		name: String(e.name),
		nameNorm: r,
		words: Wi(r),
		alternate: n !== null,
		numbers: Number(e.numbers),
		numberMin: Yi(e.number_min),
		numberMax: Yi(e.number_max),
		bbox: [
			Number(t?.xmin),
			Number(t?.ymin),
			Number(t?.xmax),
			Number(t?.ymax)
		]
	};
}
function Ji(e) {
	return {
		id: Number(e.id),
		number: Yi(e.number),
		suffix: Xi(e.suffix),
		specificita: Xi(e.specificita),
		metrico: Xi(e.metrico),
		outOfBounds: e.out_of_bounds === !0,
		point: [Number(e.lon), Number(e.lat)]
	};
}
var Yi = (e) => e == null ? null : Number(e), Xi = (e) => typeof e == "string" ? e : null, Zi = (e, t) => ({
	row: e,
	rank: t,
	count: e.numbers,
	name: e.name,
	id: e.streetId
}), Qi = (e, t) => x(e, t) || Number(e.row.alternate) - Number(t.row.alternate);
function $i(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i = (e, t) => {
		let n = Zi(e, t), i = r.get(e.streetId);
		(!i || Qi(n, i) < 0) && r.set(e.streetId, n);
	};
	for (let n of e.rows) {
		let e = Li(t, n.nameNorm, n.words);
		e && i(n, { matchClass: e });
	}
	if (r.size < n) {
		let n = new Set(r.keys());
		for (let r of e.rows) {
			if (n.has(r.streetId)) continue;
			let e = Ri(t, r.words);
			e && i(r, e);
		}
	}
	return [...r.values()].sort(Qi);
}
function ea(e, t) {
	let n = (e) => t.primaries.get(e.id) ?? e.row, r = /* @__PURE__ */ new Map();
	for (let t of e) {
		let e = n(t).nameNorm;
		r.set(e, (r.get(e) ?? 0) + 1);
	}
	let i = /* @__PURE__ */ new Map();
	for (let a of e) {
		let e = n(a);
		r.get(e.nameNorm) < 2 || i.set(a.id, ta(e, t.byName.get(e.nameNorm) ?? [e]));
	}
	return i;
}
function ta(e, t) {
	let n = na(e), r = t.filter((t) => t.streetId !== e.streetId);
	if (n && r.every((e) => na(e) !== n)) return ` (${n})`;
	let i = t.findIndex((t) => t.streetId === e.streetId), a = i < 0 ? `id ${e.streetId}` : `#${i + 1}`;
	return n ? ` (${n}, ${a})` : ` (${a})`;
}
function na(e) {
	return e.numberMin === null || e.numberMax === null ? "" : `${e.numberMin}–${e.numberMax}`;
}
function ra(e, t = "") {
	let { row: n } = e;
	return {
		type: "street",
		codiceIstat: n.codiceIstat,
		comune: n.comune,
		streetId: n.streetId,
		name: n.name,
		label: n.name + t,
		numbers: n.numbers,
		numberMin: n.numberMin,
		numberMax: n.numberMax,
		bbox: [...n.bbox],
		score: w(e.rank),
		rank: { ...e.rank }
	};
}
function ia(e, t, n, r = n) {
	let i = $i(e, t, r), a = ea(i, e);
	return i.slice(0, n).map((e) => ra(e, a.get(e.id)));
}
function aa(e, t) {
	let n = (e) => ({
		rank: e.rank,
		name: e.label,
		id: e.type === "street" ? e.streetId : e.id
	}), r = [], i = 0;
	for (let a of t) {
		for (; i < e.length && x(n(e[i]), n(a)) < 0;) r.push(e[i++]);
		r.push(a);
	}
	return r.concat(e.slice(i));
}
var oa = (e) => !!e && Pi.has(e.trim().toUpperCase()), sa = (e, t) => e !== null && e.trim().toUpperCase() === t.trim().toUpperCase(), ca = (e, t) => oa(t) ? oa(e) : sa(e, t), la = (e) => e.suffix?.trim() || null;
function ua(e, t) {
	let [n, r] = [la(e) ?? "", la(t) ?? ""];
	return (e.number ?? Infinity) - (t.number ?? Infinity) || Number(n !== "") - Number(r !== "") || da(n, r) || Number(oa(e.specificita)) - Number(oa(t.specificita)) || e.id - t.id;
}
function da(e, t) {
	let [n, r] = [/^\d+$/.test(e), /^\d+$/.test(t)];
	return n && r ? Number(e) - Number(t) || (e < t ? -1 : +(e > t)) : n === r ? e < t ? -1 : +(e > t) : n ? -1 : 1;
}
function fa(e, t) {
	return v.indexOf(t) > v.indexOf(e.matchClass) ? { matchClass: t } : { ...e };
}
function pa(e, t, n, r, i) {
	let a = [], o = [], s = [], c = (e, t, n = !1) => (r) => ({
		match: e,
		point: r,
		rank: fa(e.rank, t),
		alternative: n
	});
	for (let r of e) {
		let e = t.get(r.id);
		if (n.metrico !== void 0) {
			let t = n.metrico, i = e.filter((e) => e.metrico !== null);
			a.push(...i.filter((e) => e.metrico === t).map(c(r, "exact"))), o.push(...i.filter((e) => e.metrico !== t && e.metrico.startsWith(t)).map(c(r, "prefix")));
			continue;
		}
		let i = n.number, l = (e) => (n.suffix === void 0 || sa(e.suffix, n.suffix)) && (n.specificita === void 0 || ca(e.specificita, n.specificita)), u = e.filter((e) => e.number === i && l(e)).sort(ua);
		if (a.push(...u.map(c(r, "exact"))), n.suffix === void 0 && n.specificita === void 0) {
			let t = String(i), n = e.filter((e) => e.number !== null && e.number !== i && String(e.number).startsWith(t));
			o.push(...n.sort(ua).map(c(r, "prefix")));
		}
		u.length || s.push(...ma(e, i).map(c(r, "fuzzy", !0)));
	}
	let l = [
		...a,
		...o,
		...s
	], u = (e) => e.match.rank.matchClass === "fuzzy", d = /* @__PURE__ */ new Set(), f = [];
	for (let e of [...l.filter((e) => !u(e)), ...l.filter(u)]) {
		let t = _a(e, r.get(e.match.id)), n = `${t.streetId}|${t.label}`;
		if (!d.has(n) && (d.add(n), f.push(t), f.length === i)) break;
	}
	return f;
}
function ma(e, t) {
	let n = e.filter((e) => e.number !== null).sort(ua), r = n.filter((e) => e.number === t);
	if (r.length) {
		let e = /* @__PURE__ */ new Map();
		for (let t of r) {
			let n = `${la(t)}|${oa(t.specificita)}`;
			e.has(n) || e.set(n, t);
		}
		return [...e.values()].slice(0, Ni);
	}
	return [n.findLast((e) => e.number < t)?.number, n.find((e) => e.number > t)?.number].filter((e) => e !== void 0).map((e) => n.find((t) => t.number === e));
}
function ha(e, t) {
	return (t.number === void 0 || e.number === t.number) && (t.suffix === void 0 || sa(e.suffix, t.suffix)) && (t.specificita === void 0 || ca(e.specificita, t.specificita));
}
function ga(e, t, n) {
	let r = la(t), i = t.number === null ? t.metrico === null ? "" : `km ${t.metrico}` : `${t.number}${r ? `/${r}` : ""}${oa(t.specificita) ? " rosso" : ""}`;
	return (i ? `${e.name} ${i}` : e.name) + n;
}
function _a({ match: e, point: t, rank: n, alternative: r }, i = "") {
	let { row: a } = e, o = {
		type: "address",
		codiceIstat: a.codiceIstat,
		comune: a.comune,
		streetId: a.streetId,
		street: a.name,
		id: t.id,
		number: t.number,
		suffix: t.suffix,
		specificita: t.specificita,
		metrico: t.metrico,
		outOfBounds: t.outOfBounds,
		point: [...t.point],
		label: ga(a, t, i),
		score: w(n),
		rank: { ...n }
	};
	return r && (o.alternative = !0), o;
}
// src/open.ts
var va = {
	"address-index": /\/address-index\/v0\.[^/]+\/schema\.json$/,
	gazetteer: /\/gazetteer\/v1\.[^/]+\/schema\.json$/
};
function ya(e, t) {
	let n = e?.stac_extensions;
	return Array.isArray(n) && n.some((e) => typeof e == "string" && va[t].test(e));
}
var ba = class extends Error {};
async function xa(e, { fetch: t = globalThis.fetch, signal: n } = {}) {
	try {
		let r = await Ta(e, t, n), i = ya(r, "address-index"), a = ya(r, "gazetteer");
		if (!i && !a) return { unsupported: "no-extension" };
		let o = await Ea(r, e, a ? "address-index" : "gazetteer", t, n), s = (e) => Ca(e, () => mi({
			url: e,
			fetch: t,
			signal: n
		})), c = (e) => Ca(e, () => zi({
			url: e,
			fetch: t,
			signal: n
		})), l = async (e) => {
			try {
				return await e();
			} catch (e) {
				if (!(e instanceof ba)) throw e;
				return;
			}
		}, u = (e, r) => Da(e, r, ["gazetteer-index"], t, n), d = (e, r) => Da(e, r, ["address-streets", "address-points"], t, n), f, p;
		if (a ? ([f] = await Promise.all([s(e), u(e, r)]), o && (p = await l(async () => {
			let [e] = await Promise.all([c(o.url), d(o.url, o.stac)]);
			return e;
		}))) : ([p] = await Promise.all([c(e), d(e, r)]), o && (f = await l(async () => {
			let [e] = await Promise.all([s(o.url), u(o.url, o.stac)]);
			return e;
		}))), f && p) return { search: {
			kind: "geocoder",
			geocoder: O({
				gazetteer: f,
				addresses: p
			}),
			gazetteer: f,
			addresses: p
		} };
		if (f) return { search: {
			kind: "gazetteer",
			gazetteer: f
		} };
		let m = await Ca(e, () => p.comuni({ signal: n }));
		return m.length === 1 ? { search: {
			kind: "addresses",
			addresses: p,
			codiceIstat: m[0]
		} } : m.length === 0 ? {
			unsupported: "unreachable",
			detail: `${e}: the index holds no comune`
		} : { unsupported: "several-comuni" };
	} catch (e) {
		if (n?.aborted || Sa(e)) throw e;
		if (e instanceof ba) return {
			unsupported: "unreachable",
			detail: e.message
		};
		throw e;
	}
}
function Sa(e) {
	return e instanceof Error && e.name === "AbortError";
}
async function Ca(e, t) {
	try {
		return await t();
	} catch (t) {
		throw Sa(t) ? t : new ba(wa(e, t));
	}
}
function wa(e, t) {
	let n = t instanceof Error ? t.message : String(t);
	return n.includes(e) ? n : `${e}: ${n}`;
}
async function Ta(e, t, n) {
	return Ca(e, async () => {
		let r = await t(e, { signal: n });
		if (!r.ok) throw Error(`HTTP ${r.status}`);
		return await r.json();
	});
}
async function Ea(e, t, n, r, i) {
	if (!Array.isArray(e.links)) return;
	let a = new URL(t, globalThis.location?.href);
	for (let t of e.links) {
		if (t?.rel !== "related" || typeof t.href != "string") continue;
		let e = new URL(t.href, a).href;
		try {
			let t = await Ta(e, r, i);
			if (ya(t, n)) return {
				url: e,
				stac: t
			};
		} catch (e) {
			if (!(e instanceof ba)) throw e;
		}
	}
}
async function Da(e, t, n, r, i) {
	let a = new URL(e, globalThis.location?.href), o = typeof t.assets == "object" && t.assets !== null ? Object.values(t.assets) : [], s = /* @__PURE__ */ new Set();
	for (let e of o) typeof e?.href == "string" && Array.isArray(e.roles) && n.some((t) => e.roles.includes(t)) && s.add(new URL(e.href, a).href);
	await Promise.all([...s].map((e) => Ca(e, async () => {
		let t = await r(e, {
			signal: i,
			headers: { Range: "bytes=0-3" }
		});
		if (t.status === 200) throw await t.body?.cancel(), Error("the server does not answer range requests");
		if (t.status !== 206) throw Error(`HTTP ${t.status}`);
		await t.body?.cancel();
	})));
}
// src/maplibre.ts
var $ = "anncsu-address-point", Oa = "anncsu-address-search-style", ka = { padding: 40 }, Aa = {
	"circle-radius": 8,
	"circle-color": "#d6336c",
	"circle-stroke-color": "#ffffff",
	"circle-stroke-width": 2
}, ja = "\n.anncsu-address-search { position: relative; width: min(22rem, 70vw); font: 14px/1.3 system-ui, sans-serif; }\n.anncsu-address-search input { box-sizing: border-box; width: 100%; padding: 0.55rem 0.7rem; border: 1px solid #767676; border-radius: 4px; font: inherit; color: #1a1a1a; background: #fff; }\n.anncsu-address-search ul { position: absolute; z-index: 1; left: 0; right: 0; max-height: 16rem; margin: 2px 0 0; padding: 0; overflow-y: auto; list-style: none; border: 1px solid #767676; border-radius: 4px; color: #1a1a1a; background: #fff; }\n.anncsu-address-search ul[hidden] { display: none; }\n.anncsu-address-search li { padding: 0.45rem 0.7rem; cursor: pointer; }\n.anncsu-address-search li[aria-selected=\"true\"], .anncsu-address-search li:hover { color: #fff; background: #1a56a0; }\n.anncsu-address-search .anncsu-address-search-status { padding: 0.3rem 0.7rem; color: #1a1a1a; background: #fff; border-radius: 4px; }\n.anncsu-address-search .anncsu-address-search-status:empty { display: none; }\n", Ma = 0, Na = (e) => e.preventDefault(), Pa = class {
	search;
	strings;
	limit;
	debounceMs;
	addressZoom;
	id = `anncsu-address-search-${++Ma}`;
	handlers = {
		select: [],
		clear: []
	};
	map;
	element;
	input;
	list;
	status;
	results = [];
	active = -1;
	timer;
	controller;
	generation = 0;
	point;
	wait;
	constructor(e) {
		this.search = e.search, this.strings = e.strings, this.limit = e.limit ?? 8, this.debounceMs = e.debounceMs ?? 120, this.addressZoom = e.addressZoom ?? 17;
	}
	onAdd(e) {
		this.map = e, Fa();
		let t = document.createElement("div");
		t.className = "maplibregl-ctrl anncsu-address-search";
		let n = document.createElement("input");
		n.type = "text", n.setAttribute("role", "combobox"), n.setAttribute("aria-label", this.strings.label), n.setAttribute("aria-autocomplete", "list"), n.setAttribute("aria-expanded", "false"), n.setAttribute("aria-controls", `${this.id}-list`), n.autocomplete = "off", n.placeholder = this.strings.placeholder;
		let r = document.createElement("ul");
		r.id = `${this.id}-list`, r.setAttribute("role", "listbox"), r.setAttribute("aria-label", this.strings.label), r.hidden = !0;
		let i = document.createElement("div");
		return i.className = "anncsu-address-search-status", i.setAttribute("role", "status"), i.setAttribute("aria-live", "polite"), t.append(n, r, i), this.element = t, this.input = n, this.list = r, this.status = i, n.addEventListener("input", this.onInput), n.addEventListener("keydown", this.onInputKeydown), n.addEventListener("blur", this.close), r.addEventListener("pointerdown", Na), r.addEventListener("mousedown", Na), r.addEventListener("click", this.onOptionClick), document.addEventListener("keydown", this.onDocumentKeydown), document.addEventListener("pointerdown", this.onDocumentPointerDown), t;
	}
	onRemove() {
		this.cancelSearch(), document.removeEventListener("keydown", this.onDocumentKeydown), document.removeEventListener("pointerdown", this.onDocumentPointerDown), this.wait = void 0, this.removePoint(), this.element?.remove(), this.element = void 0, this.map = void 0, this.handlers.select = [], this.handlers.clear = [];
	}
	on(e, t) {
		let n = this.handlers[e];
		return n.push(t), () => {
			let e = n.indexOf(t);
			e >= 0 && n.splice(e, 1);
		};
	}
	clear() {
		this.input && (this.input.value = ""), this.reset();
	}
	onInput = () => {
		clearTimeout(this.timer), this.timer = void 0, this.generation++;
		let e = this.input.value.trim();
		e ? this.timer = setTimeout(() => void this.run(e), this.debounceMs) : this.reset();
	};
	onInputKeydown = (e) => {
		let t = this.results.length - 1;
		e.key === "ArrowDown" && t >= 0 ? (e.preventDefault(), this.openList(), this.activate(Math.min(this.active + 1, t))) : e.key === "ArrowUp" && t >= 0 ? (e.preventDefault(), this.openList(), this.activate(Math.max(this.active - 1, 0))) : e.key === "Enter" && this.isOpen() && this.active >= 0 ? (e.preventDefault(), this.select(this.results[this.active])) : e.key === "Escape" && this.close();
	};
	onDocumentKeydown = (e) => {
		e.key === "Escape" && this.close();
	};
	onDocumentPointerDown = (e) => {
		this.element && !this.element.contains(e.target) && this.close();
	};
	onOptionClick = (e) => {
		let t = e.target.closest("[role=\"option\"]");
		t && this.select(this.results[Number(t.getAttribute("data-index"))]);
	};
	cancelSearch() {
		clearTimeout(this.timer), this.timer = void 0, this.controller?.abort(), this.controller = void 0, this.generation++;
	}
	async run(e) {
		this.controller?.abort();
		let t = new AbortController();
		this.controller = t;
		let n = ++this.generation, r = {
			limit: this.limit,
			signal: t.signal
		};
		try {
			let t = await this.query(e, r);
			if (n !== this.generation) return;
			this.show(t);
		} catch {
			if (n !== this.generation || t.signal.aborted) return;
			this.showMessage(this.strings.error);
		}
	}
	query(e, t) {
		let { search: n } = this;
		return n.kind === "geocoder" ? n.geocoder.suggest(e, t) : n.kind === "addresses" ? n.addresses.suggest(n.codiceIstat, e, t) : n.gazetteer.search(e, t);
	}
	show(e) {
		this.results = e, this.active = -1, this.input.removeAttribute("aria-activedescendant"), this.status.textContent = "", this.list.replaceChildren(...e.map((e, t) => {
			let n = document.createElement("li");
			return n.id = `${this.id}-option-${t}`, n.setAttribute("role", "option"), n.setAttribute("aria-selected", "false"), n.setAttribute("data-index", String(t)), n.textContent = e.label, n;
		})), e.length === 0 ? (this.close(), this.status.textContent = this.strings.noResults) : document.activeElement === this.input ? this.openList() : this.close();
	}
	showMessage(e) {
		this.results = [], this.list.replaceChildren(), this.close(), this.status.textContent = e;
	}
	isOpen() {
		return this.input?.getAttribute("aria-expanded") === "true";
	}
	openList() {
		this.results.length !== 0 && (this.list.hidden = !1, this.input.setAttribute("aria-expanded", "true"));
	}
	close = () => {
		if (this.input) {
			this.list.hidden = !0, this.input.setAttribute("aria-expanded", "false"), this.input.removeAttribute("aria-activedescendant"), this.active = -1;
			for (let e of this.list.children) e.setAttribute("aria-selected", "false");
		}
	};
	activate(e) {
		this.active = e;
		let t = [...this.list.children];
		t.forEach((t, n) => t.setAttribute("aria-selected", String(n === e))), this.input.setAttribute("aria-activedescendant", t[e].id), t[e].scrollIntoView?.({ block: "nearest" });
	}
	select(e) {
		if (e) {
			this.cancelSearch(), this.close(), this.status.textContent = "", e.type === "place" ? (this.map?.fitBounds(e.bbox, ka), this.search.kind === "geocoder" ? (this.input.value = `${e.name}, `, this.input.focus()) : this.input.value = e.label) : e.type === "street" ? (this.map?.fitBounds(e.bbox, ka), this.input.value = e.label) : (this.input.value = e.label, this.showPoint(e.point), this.map?.flyTo({
				center: e.point,
				zoom: this.addressZoom
			}));
			for (let t of [...this.handlers.select]) t(e);
		}
	}
	reset() {
		this.cancelSearch(), this.results = [], this.list?.replaceChildren(), this.status && (this.status.textContent = ""), this.close(), this.removePoint();
		for (let e of [...this.handlers.clear]) e();
	}
	showPoint(e) {
		this.point = e, this.flushPoint();
	}
	flushPoint() {
		let { map: e, point: t } = this;
		if (!e || !t) return;
		if (e.isStyleLoaded() !== !0) {
			this.arm(e);
			return;
		}
		let n = {
			type: "Feature",
			properties: {},
			geometry: {
				type: "Point",
				coordinates: t
			}
		}, r = e.getSource($);
		r ? r.setData(n) : e.addSource($, {
			type: "geojson",
			data: n
		}), e.getLayer($) || e.addLayer({
			id: $,
			type: "circle",
			source: $,
			paint: Aa
		});
	}
	arm(e) {
		let t = {};
		this.wait = t;
		let n = () => {
			this.wait === t && this.map === e && (this.wait = void 0, this.flushPoint());
		};
		e.once("load", n), e.once("styledata", n), e.once("idle", n);
	}
	removePoint() {
		this.point = void 0;
		let { map: e } = this;
		e && (e.getLayer($) && e.removeLayer($), e.getSource($) && e.removeSource($));
	}
};
function Fa() {
	if (document.getElementById(Oa)) return;
	let e = document.createElement("style");
	e.id = Oa, e.textContent = ja, document.head.append(e);
}
export { Pa as AddressSearchControl, si as FULL_LOAD_BYTES, x as compareRank, O as createGeocoder, ya as declaresExtension, zi as openAddresses, xa as openFromCollection, mi as openGazetteer };
