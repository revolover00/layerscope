import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { STRINGS, resolveLang, nextLang } from '../src/i18n.js';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const keys = [...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]);

test('every data-i18n key in index.html exists in both languages', () => {
  assert.ok(keys.length > 20, 'expected the landing view to be marked up');
  for (const k of new Set(keys)) {
    assert.ok(k in STRINGS.en, `missing en: ${k}`);
    assert.ok(k in STRINGS.ar, `missing ar: ${k}`);
  }
});

test('both languages define the same keys (no orphan translations)', () => {
  assert.deepEqual(Object.keys(STRINGS.ar).sort(), Object.keys(STRINGS.en).sort());
});

test('every translated value is non-empty', () => {
  for (const lang of ['en', 'ar']) for (const [k, v] of Object.entries(STRINGS[lang])) assert.ok(v.trim().length > 0, `${lang}.${k} empty`);
});

test('resolveLang: only "ar" selects Arabic; anything else is English', () => {
  assert.equal(resolveLang('ar'), 'ar');
  assert.equal(resolveLang('en'), 'en');
  assert.equal(resolveLang(null), 'en');
  assert.equal(resolveLang('fr'), 'en');
});

test('nextLang toggles', () => {
  assert.equal(nextLang('en'), 'ar');
  assert.equal(nextLang('ar'), 'en');
});

test('translated HTML keeps the same tags as English (no broken markup)', () => {
  const tags = (v) => (v.match(/<\/?[a-z]+/g) || []).map((t) => t.replace('</', '<')).sort().join(',');
  for (const k of Object.keys(STRINGS.en)) assert.equal(tags(STRINGS.ar[k]), tags(STRINGS.en[k]), `tag mismatch in ${k}`);
});

import { t, tn } from '../src/i18n.js';

test('t() substitutes {vars} and falls back to English, then to the key', () => {
  assert.equal(t('progress.layer', { i: 2, n: 5 }, 'en'), 'Layer 2/5');
  assert.equal(t('progress.layer', { i: 2, n: 5 }, 'ar'), 'الـ layer 2/5');
  assert.equal(t('no.such.key', {}, 'en'), 'no.such.key');
  assert.equal(t('err.sample', {}, 'en'), 'Sample image could not be loaded: {msg}');
});

test('tn() picks .one / .other by count', () => {
  assert.equal(tn('chip.layers', 1, {}, 'en'), '1 layer');
  assert.equal(tn('chip.layers', 4, {}, 'en'), '4 layers');
  assert.equal(tn('chip.layers', 1, {}, 'ar'), 'layer واحد');
  assert.equal(tn('chip.layers', 4, {}, 'ar'), '4 الـ layers');
});

test('every key used by src/app.js exists in both languages', () => {
  const src = readFileSync(new URL('../src/app.js', import.meta.url), 'utf8');
  const used = new Set([...src.matchAll(/\bt\(\s*'([^'`]+)'/g)].map((m) => m[1]));
  const plural = [...src.matchAll(/\btn\(\s*'([^'`]+)'/g)].map((m) => m[1]);
  for (const k of used) for (const lang of ['en', 'ar']) assert.ok(k in STRINGS[lang], `missing ${lang}: ${k}`);
  for (const k of plural) for (const lang of ['en', 'ar']) {
    assert.ok(`${k}.one` in STRINGS[lang], `missing ${lang}: ${k}.one`);
    assert.ok(`${k}.other` in STRINGS[lang], `missing ${lang}: ${k}.other`);
  }
  assert.ok(used.size > 20, 'expected app.js to use t()');
});
