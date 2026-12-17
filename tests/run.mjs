// Run the browser program from the actual release with a small in-memory DOM.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Script } from 'node:vm';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const page = read('../public/index.html');
const js = page.split('<script>\n')[1].split('</script>')[0];
const css = page.split('<style id="game-style">')[1].split('</style>')[0];
assert.match(css, /data:font\/woff2;base64,d09GMg/);
assert.doesNotMatch(page, /<div hidden id="embedded">[{}]/);
assert.doesNotMatch(page, /<(script|link|img)\b[^>]*\b(?:src|href)=["'](?:https?:)?\/\//i);
assert.doesNotMatch(page, /{{(STYLE|PROGRAM|INTER_WOFF2)}}/);
assert.match(js, /boot\(\);\s*$/);

for (const suite of ['career', 'maps', 'finance', 'growth', 'projects']) {
  const name = suite + '.js';
  console.log('\nTesting ' + suite);
  const test = ['"use strict";', read('browser.js'), js, read(name)].join('\n');
  // Each suite gets its own global state, storage and deterministic entropy.
  const math = Object.create(Math);
  math.random = () => 0.128334;
  const context = { assert, console, setTimeout, clearTimeout, setInterval, clearInterval,
    Math: math, cssSource: css, scriptSource: js };
  new Script(test, { filename: name }).runInNewContext(context);
}
console.log('\nAll five game suites passed.');
