/* The engine behind every "right" and "wrong" of the scenes. Checked against JavaScript's own regular expressions, on every string up to length 7. */
const test = require('node:test');
const assert = require('node:assert');
const L = require('../scenes/core/lang.js');
const js = (r) => new RegExp('^(?:' + r.replace(/\+/g, '|') + ')$');

test('membership agrees with an independent engine', () => {
  for (const [r, s] of [['(a+b)*a', 'ab'], ['a*b*a*b*', 'ab'], ['(a(cd)*b)*', 'abcd'], ['(abb+a)*a', 'ab'], ['(01)*0+(10)*1', '01'], ['1*(01*01*)*', '01'], ['a+bcd', 'abcd'], ['ab*', 'ab'], ['a**', 'ab'], ['((a+b)*a+b)*', 'ab']])
    for (const w of L.words(s, s.length > 2 ? 5 : 7)) assert.equal(L.has(r, w), js(r.replace('**', '*')).test(w), `${r} on "${w}"`);
});
test('empty language and empty string', () => { assert.deepEqual(L.list('∅', 'ab', 3), []); assert.deepEqual(L.list('∅*', 'ab', 3), ['']); assert.deepEqual(L.list('a∅', 'ab', 3), []); assert.deepEqual(L.list('(a∅)*+b', 'ab', 2), ['', 'b']); assert.deepEqual(L.list('∅a+b*∅', 'ab', 3), []); });
test('the counterexample is the shortest one, and says on which side it is', () => {
  assert.deepEqual(L.diff('(0+1)*1(0+1)*', '(0+1)*1'), { w: '10', lack: true }); assert.deepEqual(L.diff('(0+1)*1(0+1)*', '(0+1)*'), { w: '', lack: false });
  assert.equal(L.diff('(abb+a)*a', 'a(bba+a)*'), null); assert.equal(L.diff('(a+b)*', '(a*b*)*'), null); assert.equal(L.diff('1*(01*01*)*', '(1+01*0)*'), null); assert.deepEqual(L.diff('1*(01*01*)*', '(1*01*01*)*'), { w: '1', lack: true });
});
test('complements', () => { assert.equal(L.isComplement('0*+1*', '(0+1)*(01+10)(0+1)*', '01'), null); assert.equal(L.isComplement('1(0+1)*', '(0(0+1)*)*', '01'), null); assert.deepEqual(L.isComplement('1(0+1)*', '0(0+1)*', '01'), { w: '', lack: true }); });
test('the strict syntax accepts only what the rules build', () => {
  for (const s of ['b', '∅', '(a∘b)', '(a+b)*', '((a∘b)+∅)', 'a**', '((a+b)*∘a)', '((a+b)+a)', '∅*']) assert.equal(L.strict(s), '', s);
  for (const s of ['', 'a∘b', 'ab', 'bb', '(∅)', '(a*)', '(a+b+a)', '(', ')', '*a', '(a+)', '(+a)', '(a+b))', '(a∘b', '(ab)', 'a+b', '()']) assert.ok(L.strict(s).length > 20, s);
});
test('the short form explains what cannot be read', () => { for (const s of ['', '(a', 'a)', '*a', 'a+', '+a', '()']) assert.throws(() => L.parse(s), s); });
test('finite languages', () => { assert.deepEqual(L.concat(['a', 'aa'], ['a', 'aa']), ['aa', 'aaa', 'aaaa']); assert.deepEqual(L.concat(['a', 'ab'], ['b', '']), ['a', 'ab', 'abb']); assert.deepEqual(L.power(['aa'], 0), ['']); assert.deepEqual(L.power(['aa'], 3), ['aaaaaa']); assert.deepEqual(L.concat(['a'], []), []); assert.equal(L.power(['a', 'b'], 3).length, 8); assert.equal(L.cuts('aba').length, 4); });
