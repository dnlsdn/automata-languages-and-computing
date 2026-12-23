/* Coverage of "La sartoria": slides 1-35 of the deck on regular languages, every slide and exercise of the second deck, what was only said aloud, the questions asked in class, the exam papers, what the earlier scenes left to this one, and the mistakes really made while studying. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { NOTES, RECALL, FORMS, CHAINS, SHEETS } = require('../scenes/properties/content.js');
const { A, EX, EO, SY, GI, MIN } = require('../scenes/properties/model.js');
const F = require('../scenes/core/fsa.js');
const dir = path.join(__dirname, '../scenes/properties'), read = (f) => fs.readFileSync(path.join(dir, f), 'utf8'), src = ['part1.js', 'part2.js'].map(read), text = src.join('\n');
const all = Object.values(NOTES).map((n) => n.t + ' ' + n.h).join(' ').replace(/<[^>]+>|\$/g, '').toLowerCase();
const played = (s) => assert.ok(text.includes(s), `not played: ${s}`), listed = (k, x) => new Set(Object.values(k).flatMap((n) => (n[x] || '').split(', ')).filter(Boolean));

test('every slide from 1 to 35 of the first deck is in a note', () => { const seen = listed(NOTES, 's'); for (let s = 1; s <= 35; s++) assert.ok(seen.has(String(s)), `slide ${s}`); });
test('every slide of the second deck is played: the recaps, the texts and the solutions', () => {
  const WHERE = { 2: "'complementazione'", 3: "compila('unione')", 4: "'un1A'", 5: "compila('concat')", 6: "'conc2A'", 7: "'co7'", 8: "'co3A'", 9: "compila('stella')", 10: "'st4A'", 11: "'c(c(L1) ∪ c(L2))'", 12: 'cinqueA', 13: "'un6A'", 14: "espr('a1')", 15: "espr('a2')", 16: "espr('a3')", 17: "capo('m1', 'disp')", 18: "capo('m', 'uni5')", 19: 'sottoinsiemi(M, { x: 740', 20: "'in5A'", 21: "'e7A'", 22: "compila('enunciato')", 23: 'garanzia', 24: 'tecnica debole', 25: 'babab', 26: "capo('m', 'bpar'", 27: "gioco('x3b')", 28: "'x4b'", 29: "gioco('quadr')", 30: "'m8'", 31: "catena('assurdo')", 32: "'m1', '3'", 33: "z: 'abcba'", 34: "auto: 'babab'", 35: "z: 'babba'", 36: "'x3b'", 37: "'x5b'", 38: '|z| + 1:', 39: '2^{n+1}', 40: '24 = 8·3', 41: "'aa^*bb^*'", 42: "'x13b'" };
  for (let s = 2; s <= 42; s++) played(WHERE[s]);
});
test('every exercise is in a note and done by the player', () => {
  const list = ['1A', '2A', '3A', '4A', '5A', '6A', '7A', '1B.a', '1B.b', '1B.c', '2B', '3B', '4B', '5B', '6B', '7B', '8B', '9B', '10B.a', '10B.b', '10B.c', '10B.d', '10B.e', '11B.a', '11B.b', '11B.c', '11B.d', '12B', '13B'], notes = listed(NOTES, 'x'), done = new Set([...listed(EX, 'x'), ...listed(EO, 'x'), ...listed(GI, 'x'), ...Object.values(MIN).map((m) => m[2])]);
  for (const x of list) assert.ok(notes.has(x), `${x} in no note`); for (const x of list) assert.ok(done.has(x) || text.includes(`ercizio ${x}`) || text.includes(`ercizio <b>${x}`), `${x} is not done`);
  for (const s of ["'un6A'", "espr('a6'", 'MIN.m5[0]', 'Con <b>n = 5</b>, quale stringa crea problemi']) played(s);
});
test('every key term of the slides, and what was only said aloud, is in a note', () => {
  const terms = [
    /* closure */ 'unione, complementazione, intersezione, concatenazione e stella di kleene', 'è la definizione, non un teorema', 'classe (insieme di linguaggi)', 'operandi dentro', 'σ = σ_1 ∪ σ_2', 'k = k_1 ∪ k_2 ∪ {q_0}', 'δ_{n1}(q_{01}, a) ∪ δ_{n2}(q_{02}, a)', 'non deterministico anche partendo da due asf', 'costruttiva', 'vecchi iniziali', 'nessuna freccia', 'fondere', 'f\' = k − f', 'totale', 'pozzo', 'prima i sottoinsiemi', 'ancora la stessa stringa', 'c(c(l_1) ∪ c(l_2))', 'gratis', 'almeno uno è finale', 'coppie', 'nomi degli stati devono essere distinti', 'cappi compresi', 'non si sa dove finisce il primo pezzo', 'iniziale nuovo q\'_0', 'lasciate a metà', 'c(c(l_1) ∪ l_2)', 'n+2 stati', '1001 stringhe', 'infiniti regolari', 'rovesciate', 'lineare sinistra', 'finale se ε sta in l',
    /* expressions */ 'induzione', 'un numero finito di volte', 'variabile', 'lineare', 'destro', 'assioma', 'sostituzione', 'a = αa + β', 'α^*β', '(α_1+…+α_n)^*(β_1+…+β_m)', 'parentesi intorno a β', 'verifica', 'gauss', '(a+ba^*b)^*ba^*', '(a+c)^*(a+c)+bb^*', 'l\'assioma per ultimo', 'linguaggio vuoto', 'x^+ + ε = x^*', 'non si divide', 'esiste sempre', 'ogni passo è una costruzione',
    /* pumping lemma */ 'piccionaia', 'k+1 stati', 'b(aab)', 'z = uvw', '|uv| ≤ n', '|v| ≥ 1', 'uv^iw ∈ l per ogni i ≥ 0', 'dipende solo da l', 'v^0 = ε', 'basta sempre', 'a vuoto', 'il massimo dei loro n', 'automa, stringa lunga, piccionaia, taglio, copia e incolla', 'asf minimo', '(q_0, uv^iw) ∈ f', 'necessaria, non sufficiente', 'non sanno contare', 'contenuti propriamente', 's→asb | ab', 'z una, v tutte, i uno', 'n lettere uguali', 'ignora la condizione', 'al limite', '|z|(1+|v|)', 'potenze di 2', 'quadrati', 'filtro', 'qualche stringa dentro e qualcuna fuori', 's→xsx | b',
    /* decidability */ 'algoritmo che termina', 'più corta di n', 'n ≤ |z| &lt; 2n', 'saltare', 'raggiungibile', 'differenza simmetrica', 'è una prova', 'accetta tutto', 'minimizzazione è decidibile', 'm &lt; n',
  ];
  for (const t of terms) assert.ok(all.includes(t), t);
});
test('the examples of the slides are the ones on the stage', () => {
  for (const [k, w, yes] of [['ciclo', 'b', 1], ['ciclo', 'baab', 1], ['ciclo', 'babcb', 1], ['ciclo', 'baababcb', 1], ['ciclo', 'baa', 0], ['c8', 'c', 1], ['c8', 'ab', 0], ['u1', 'ab', 1], ['u2', 'ab', 0], ['u2', 'baba', 1], ['fuso', 'abbaab', 1], ['f1', 'abbaab', 0], ['s15', 'bb', 1], ['s15', 'ba', 0]]) assert.equal(F.has(A[k][0], w), !!yes, `${k} ${w}`);
  for (const w of ['babab', 'bab', 'b']) assert.ok(F.has(A.k2[0], w)); for (const w of ['', 'ba', 'baba']) assert.ok(F.has(A.k1[0], w)); assert.equal(F.diff('(ab)*b', A.f1[0], 'ab'), null); assert.equal(F.diff('ba*a', A.s15 && 'q0: b>q1\nq1: a>q1,q2\nq2*:', 'ab'), null); assert.equal(F.diff('a+ba*b', A.v3[0], 'ab'), null); assert.equal(F.diff('ab*a', A.tre[0], 'ab'), null); assert.equal(F.diff(A.d1[0], '(ab+aba)*', 'ab'), null); assert.equal(F.diff(A.d2[0], '(ab)*a(ab)*', 'ab'), null);
});
test('the questions asked in class are played, with the right side', () => {
  for (const s of ["['la loro intersezione è regolare', 1", "['la loro unione è regolare', 1", "['è regolare', 1", "['può essere infinito', 1", "['è per forza infinito', 0", "['c\\'è un\\'espressione regolare che lo descrive', 1", "['c\\'è un ASF che lo riconosce', 1", "espr('solac')", "b: '4', c: '6' }, 'b'", "['un ASFND che lo riconosce', 1", "['un\\'espressione regolare per il suo complemento', 1", "['un solo ASF che lo riconosce', 0", "['scelgo v = la prima a: con i = 2 ci sono più a che b', 0", "['v è di sole a: con i = 0 ci sono meno a che b', 1", "'apparterrebbe a L'", "['un sottoinsieme di un regolare è regolare', 0", "['l\\'unione di infiniti regolari è regolare', 0", "['la differenza di due regolari è regolare', 1", "['tutte le stringhe tranne ε', 1", "['0ⁿ1ⁿ', 0", "['le stringhe che non contengono 001', 1", "['quelle che cominciano con 0 e hanno un numero pari di 1', 1", "['quelle con 1 in ogni posizione dispari', 1", "['ss: una stringa ripetuta due volte', 0", "espr('solo2')", "['non può contenere ε', 0", "['c\\'è una grammatica regolare che la genera', 1", "['è di tipo 2', 1", "['X ha un ASF, e X ∪ Y è regolare', 1"]) played(s);
});
test('what the last reading of the sources added is played', () => { for (const s of ["espr('cfa')", "campoD('stab')", 'De Morgan qui non serve', 'Che cosa sai <b>della stringa</b>', "'(P ∩ Q) ∪ (c(P) ∩ c(Q))'", 'aba è nel linguaggio, è lunga 3', 'vero a vuoto', 'z = ux', 'i = 2ʰ + 1', 'unione e intersezione coincidono', 'ss, con s qualunque lunga n', 'usato come attrezzo', '{b, aab, ababab}']) played(s); });
test('the mistakes made while studying are on the sheets', () => {
  const sheet = (k) => SHEETS[k].lines.map((l) => l.join(' ')).join(' '); for (const [k, L] of [['cuciture', ['Mancano gli operandi', 'vecchi iniziali', 'Due toppe scambiate', 'n+2 stati', 'Anche F1', 'insieme finito', '(ab)*', 'aa*', 'a*a: a* moltiplica', 'ne esiste almeno una', 'c(L1 ∩ L2)']], ['forbici', ['v non la scelgo io', 'm qualunque', 'i = 3', 'abcc', 'n = 1', 'garanzia', 'Non si conclude niente', 'Le due soglie', 'n+1 stati', 'anche (a+b)*']]]) for (const t of L) assert.ok(sheet(k).includes(t), `${k}: ${t}`);
  for (const s of ['"Uno stato si ripete <b>perché</b> v si può gonfiare."', '2n − |v| è diverso da 2n', 'solo quello a cavallo', "['conviene n = 0 o n = 1, che è più semplice', 0"]) played(s);
});
test('every past paper on these themes is in a note and is done in the scene', () => {
  const notes = listed(NOTES, 'e'), done = new Set([EX, EO, SY, GI].flatMap((T) => [...listed(T, 'e')])); for (const d of done) assert.ok(notes.has(d), d);
  for (const d of ['02/02/09', '21/06/10', '13/11/03', '19/07/07', '30/10/15', '27/09/04', '11/11/22', '05/07/05', '15/09/05', '26/09/06', '03/07/13', '13/09/13', '17/02/14', '28/11/05', '28/01/04', '30/10/13', '05/11/14', '27/11/07', 'appelli senza data']) assert.ok(done.has(d), `${d} has no exercise`);
  /* the others are proofs, cuts and algorithms */
  for (const [d, L] of Object.entries({ '20/11/02': ['S→aSb | ab lo è'], '22/11/04': ["espr('c2a')", "capo('m', 'nd')"], '15/09/09': ["catena('prova')", 'Un compito chiede proprio questo', 'capelli'], '26/10/12': ["'26/10/12'"], '03/07/06': ['Luglio 2006', "z: 'ibii'", 'il conto del 2006'] })) { assert.ok(notes.has(d), d); L.forEach(played); }
  for (const s of ['esiste <b>sempre</b> anche quella del <b>complemento</b>', '<b>vuoto, finito o infinito</b>', 'due espressioni regolari</b> r e s', 'accetta <b>tutte</b> le stringhe di Σ*', 'Sopra: lunghezza <b>dispari</b>', 'k linguaggi soddisfano il lemma', "['le chiusure, e risultati già noti", 'fra 0, 1 e 2 è regolare', "sis('s15b')", "'z1', 'z2', 'z3', 'z4', 'z5'", 'induzione', "dentro('01*001*0+111', '01')", '<b>R − N</b>']) played(s);
});
test('what the earlier scenes promised is here', () => { for (const s of ["compila('unione')", 'complemento_', 'specchio', 'sistema(', "gioco('anbn')", 'decidi', "'f01'", "'flip'", "'luce'", 'Con <b>due</b> cifre, {0, 1}']) assert.ok((text + read('world.js') + read('part1.js')).includes(s), s); });
test('every note is unlocked in its part, and recalled once at the end of that part', () => {
  RECALL.forEach((R, p) => { for (const r of R) for (const id of r.notes) { assert.ok(NOTES[id], id); assert.ok(new RegExp(`note\\([^)]*'${id}'`).test(src[p]), `note ${id} never shown in part ${p + 1}`); } });
  const asked = RECALL.flat().flatMap((r) => r.notes); assert.equal(new Set(asked).size, asked.length, 'a note is asked twice'); assert.deepEqual([...asked].sort(), Object.keys(NOTES).sort()); assert.equal(new Set(RECALL.flat().map((r) => r.label)).size, RECALL.flat().length);
});
test('forms, chains and sheets are played, and the forms come back from memory', () => {
  const items = RECALL.flat(); for (const [id, f] of Object.entries(FORMS)) { played(`compila('${id}'`); assert.ok(items.some((r) => r.form === id), id); for (const [, c] of f.slots) assert.ok(!(c in f.no), c); } for (const id in CHAINS) played(`catena('${id}'`); for (const id in SHEETS) played(`correggi('${id}'`);
  for (const r of items) { assert.ok(r.points.length > 1, r.label); assert.ok(r.to || r.form || EX[r.disegna] || SY[r.sistema] || GI[r.partita], r.label); }
});
test('everything in the model is played', () => { for (const [n, T] of Object.entries({ A, EX, EO, SY, GI, MIN })) for (const k in T) assert.ok(new RegExp(`'${k}'|AU\\.${k}\\b|(?:GI|MIN)\\.${k}\\b`).test(text) || Object.values(SY).some((e) => e.a === k), `${n}.${k}`); });
test('two steps of an act never have the same sentence: only the last page could be read again', () => { for (const [i, body] of text.split(/\n\/\* =+ \d+ =+ \*\//).entries()) { const S = [...body.matchAll(/say\((`[^`]*`)\)/g)].map((m) => m[1]).filter((s) => !s.includes('${')); assert.equal(new Set(S).size, S.length, `act ${i}: ${S.find((s, j) => S.indexOf(s) !== j)}`); } });
test('the options of every bet fit in one row', () => {
  let n = 0; for (const m of text.matchAll(/await bet\((\{(?:'(?:[^'\\]|\\.)*'|"[^"]*"|`[^`]*`|[^}'"`])*\})/g)) { const L = [...m[1].matchAll(/: (['"`])((?:(?!\1)[^\\]|\\.)*)\1/g)].map((x) => x[2].replace(/\\|<[^>]*>/g, '')), w = Math.max(...L.map((x) => x.length)) * 10 + 44; n++; assert.ok(L.length * w + (L.length - 1) * 22 <= 1250 && L.length > 1, m[1]); } assert.ok(n > 40, String(n));
});
test('the scene has no leftovers, and names nobody', () => { const t = text + ['content.js', 'world.js', 'index.html', 'model.js'].map(read).join(''); assert.ok(!/TODO|FIXME/.test(t)); assert.ok(!/[\w.]+@[\w-]+\.[a-z]|prof\.|docente|\/Users\//i.test(t)); });
