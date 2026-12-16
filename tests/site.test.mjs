import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(root, p), 'utf8');
const html = read('index.html');
const game = read('game/index.html');
const css = read('detail-base.css');

test('static project: index.html, detail-base.css, game, README, no CNAME, no build chain', () => {
  for (const f of ['index.html', 'detail-base.css', 'game/index.html', 'README.md']) assert.ok(existsSync(join(root, f)), f);
  assert.ok(!existsSync(join(root, 'CNAME')));
  assert.ok(!existsSync(join(root, 'package.json')));
});

test('relative paths only (works as project page under /tiefer/)', () => {
  assert.match(html, /<link rel="stylesheet" href="detail-base\.css">/);
  assert.match(html, /<iframe id="game" src="game\/"/);
  for (const t of [html, game]) assert.ok(!/(src|href)="\/(?!\/)/.test(t), 'no root-absolute paths');
});

test('no external requests in page and game: src=, <link href>, url(), @import, scripts, fonts', () => {
  const ext = /^(https?:)?\/\//i;
  for (const t of [html, game, css]) {
    for (const m of t.matchAll(/\bsrc="([^"]*)"/g)) assert.ok(!ext.test(m[1]), 'src ' + m[1]);
    for (const m of t.matchAll(/<link\b[^>]*\bhref="([^"]*)"/g)) assert.ok(!ext.test(m[1]), 'link ' + m[1]);
    for (const m of t.matchAll(/url\(\s*['"]?([^'")]*)/g)) assert.ok(!ext.test(m[1]), 'url() ' + m[1]);
    assert.ok(!/@import|fonts\.(googleapis|gstatic)/.test(t));
    assert.ok(!/<script\b[^>]*\bsrc=/i.test(t));
    assert.ok(!/fetch\(|XMLHttpRequest|sendBeacon|new WebSocket/.test(t));
  }
});

test('brand links to luport.de; language from ?lang=, saved choice or browser', () => {
  assert.match(html, /<a class="brand" id="home" href="https:\/\/luport\.de\/" target="_top"><span class="dot" aria-hidden="true"><\/span> Luport<\/a>/);
  assert.ok(html.includes('lang=(de|en)'));
  assert.ok(html.includes("localStorage.getItem('luport-lang')"));
  assert.ok(!/postMessage/.test(html));
});

test('framed: own navigation hidden; direct call opens the page in the games.luport.de viewer', () => {
  assert.ok(html.includes('window.self!==window.top'));
  assert.ok(html.includes("className+=' embedded'"));
  assert.ok(html.includes("location.replace(location.origin+'/#tiefer')"));
  assert.match(css, /html\.embedded \.topbar\{display:none\}/);
  assert.ok(html.includes("e.data.type==='luport:lang'"));
});

test('play button near the top, demo is section 01, game height never from vh', () => {
  assert.ok(html.indexOf('id="play"') < html.indexOf('id="demo"'));
  assert.match(html, /<section id="demo">[\s\S]*?<span class="sec-num">01<\/span>/);
  const demoCss = /\.demo iframe\{[^}]*\}/.exec(html)[0];
  assert.ok(!/vh/.test(demoCss), demoCss);
});

test('game: start menu, fish, levels and records as in the original', () => {
  for (const s of ['id="menu"', 'id="startBtn"', 'data-fish="anemo"', 'data-fish="palette"', 'data-fish="glubschi"', 'data-diff="leicht"', 'data-diff="normal"', 'data-diff="schwer"', "'tiefer.best.'", 'goMenu();']) {
    assert.ok(game.includes(s), s);
  }
});

test('both languages present and balanced', () => {
  const de = (html.match(/data-lang="de"/g) || []).length;
  const en = (html.match(/data-lang="en"/g) || []).length;
  assert.ok(de > 10 && de === en, `de=${de} en=${en}`);
});

test('footer links to the central legal pages; all rights reserved', () => {
  for (const u of ['https://games.luport.de/impressum/', 'https://games.luport.de/privacy/', 'https://games.luport.de/de/impressum/', 'https://games.luport.de/de/datenschutz/']) {
    assert.ok(html.includes('href="' + u + '"'), u);
  }
  assert.match(html, /Alle Rechte vorbehalten/);
  assert.match(html, /All rights reserved/);
  assert.ok(!existsSync(join(root, 'LICENSE')));
});

test('game fonts: Fraunces and Figtree served from game/fonts with their OFL texts', () => {
  for (const f of ['fraunces.woff2', 'fraunces-italic.woff2', 'figtree.woff2', 'OFL-Fraunces.txt', 'OFL-Figtree.txt']) {
    assert.ok(existsSync(join(root, 'game/fonts', f)), f);
  }
  for (const f of ['fraunces.woff2', 'fraunces-italic.woff2', 'figtree.woff2']) assert.ok(game.includes('url(fonts/' + f + ')'), f);
  assert.match(read('game/fonts/OFL-Fraunces.txt'), /SIL Open Font License, Version 1\.1/);
});

test('Kopf: Schlagwörter (meta-row) stehen über den Buttons', () => {
  const h = html;
  const head = h.slice(h.indexOf('<header'), h.indexOf('</header>'));
  assert.ok(head.includes('class="meta-row') && head.includes('class="cta-row'));
  assert.ok(head.indexOf('class="meta-row') < head.indexOf('class="cta-row'));
});
