/* Every script of a scene lives in the same page. A name declared twice, when one of the two is a const or a let, stops the whole page with no message for the player. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '../scenes');

for (const name of fs.readdirSync(root).filter((d) => fs.existsSync(path.join(root, d, 'index.html')) && d !== 'core'))
  test(`${name}: no name is declared twice in the page`, () => {
    const html = fs.readFileSync(path.join(root, name, 'index.html'), 'utf8'), seen = new Map();
    for (const [, src] of html.matchAll(/<script src="([^"]+)"/g))
      for (const [, kind, id] of fs.readFileSync(path.join(root, name, src), 'utf8').matchAll(/^(const|let|class|function|async function) ([\w$]+)/gm)) {
        const old = seen.get(id); assert.ok(!old || (old[0].includes('function') && kind.includes('function')), `${id}: ${old} and ${kind} in ${src}`); seen.set(id, [kind, src]);
      }
  });

test('the page of the gaps knows every scene that has a final act', () => {
  const html = fs.readFileSync(path.join(root, 'gaps/index.html'), 'utf8'), js = fs.readFileSync(path.join(root, 'gaps/gaps.js'), 'utf8');
  for (const name of fs.readdirSync(root).filter((d) => fs.existsSync(path.join(root, d, 'content.js')))) {
    const S = require(path.join(root, name, 'content.js')), titles = js.match(new RegExp(`\\b${name}: \\[([^\\]]+)\\]`));
    assert.equal(S.name, name); assert.ok(html.includes(`"../${name}/content.js"`), name); assert.ok(titles, `${name} has no title`);
    assert.equal([...titles[1].matchAll(/'(?:[^'\\\\]|\\\\.)*'/g)].length, Array.isArray(S.RECALL[0]) ? 3 : 1, name);
    const labels = S.RECALL.flat().map((r) => r.label); assert.equal(new Set(labels).size, labels.length, `${name}: two items with the same name`);
  }
});
