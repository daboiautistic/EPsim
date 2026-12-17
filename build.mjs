// Run with Node. The same HTML is served online and opened directly from disk.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { Script } from 'node:vm';

const here = path => new URL(path, import.meta.url);
const read = path => readFileSync(here('src/' + path), 'utf8').replace(/\r\n?/g, '\n');
const insert = (source, tag, value) => {
  if (source.split(tag).length !== 2) throw new Error('Expected one ' + tag);
  return source.replace(tag, () => value);
};

// These classic scripts share one scope. Keep their order and run boot() last.
// Save playable HTML reads the entire program from document.currentScript.
const modules = [
  'geo', 'catalog', 'metro', 'traffic', 'engine', 'inventory', 'strategy',
  'office', 'projects', 'sim', 'art', 'ui', 'shell', 'atlas', 'setup',
  'dashboard', 'team', 'companies', 'trade', 'finance', 'society', 'world', 'storage',
];
const code = ['"use strict";', ...modules.map(name => read(name + '.js')), 'boot();', ''].join('\n');
new Script(code, { filename: 'game.js' }); // Syntax check only.

const font = readFileSync(here('src/assets/Inter.woff2')).toString('base64');
const credits = '/* Geography adapted from Natural Earth via QGIS. ' + read('assets/OFL.txt').trim() + ' */';
const styles = insert(read('base.css'), '{{INTER_WOFF2}}', font)
  + read('harbor.css') + '\n' + credits + '\n';
if (/<\/script\b/i.test(code) || /<\/style\b/i.test(styles)) {
  throw new Error('Escape closing tags in inline JavaScript or CSS.');
}
const html = insert(insert(read('index.template.html'), '{{STYLE}}', styles), '{{PROGRAM}}', code);
const output = here('public/index.html');
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8').replace(/\r\n?/g, '\n') !== html) {
    throw new Error('The published game does not match src. Run node build.mjs and commit public/index.html.');
  }
  console.log('The published game matches the source.');
} else {
  mkdirSync(here('public/'), { recursive: true });
  writeFileSync(output, html);
  console.log('Built public/index.html (' + Buffer.byteLength(html) + ' bytes).');
}
