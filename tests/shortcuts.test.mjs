import { test } from 'node:test';
import assert from 'node:assert/strict';
import { shortcutAction } from '../src/shortcuts.js';

const el = (tagName, extra = {}) => ({ tagName, isContentEditable: false, ...extra });

test('landing: O opens the picker, S tries the sample (either case)', () => {
  assert.equal(shortcutAction({ key: 'o', view: 'landing' }), 'open');
  assert.equal(shortcutAction({ key: 'O', view: 'landing' }), 'open');
  assert.equal(shortcutAction({ key: 's', view: 'landing' }), 'sample');
  assert.equal(shortcutAction({ key: 'S', view: 'landing' }), 'sample');
});

test('analysis: Escape goes back; O and S do nothing there', () => {
  assert.equal(shortcutAction({ key: 'Escape', view: 'analysis' }), 'back');
  assert.equal(shortcutAction({ key: 'o', view: 'analysis' }), null);
  assert.equal(shortcutAction({ key: 's', view: 'analysis' }), null);
  assert.equal(shortcutAction({ key: 'Escape', view: 'landing' }), null);
});

test('no shortcut while typing in a form control or contenteditable', () => {
  assert.equal(shortcutAction({ key: 'o', view: 'landing', target: el('INPUT') }), null);
  assert.equal(shortcutAction({ key: 's', view: 'landing', target: el('TEXTAREA') }), null);
  assert.equal(shortcutAction({ key: 's', view: 'landing', target: el('SELECT') }), null);
  assert.equal(shortcutAction({ key: 'o', view: 'landing', target: el('DIV', { isContentEditable: true }) }), null);
  assert.equal(shortcutAction({ key: 'Escape', view: 'analysis', target: el('INPUT') }), null);
});

test('no shortcut with Ctrl, Meta or Alt held (browser shortcuts stay with the browser)', () => {
  assert.equal(shortcutAction({ key: 'o', ctrlKey: true, view: 'landing' }), null);
  assert.equal(shortcutAction({ key: 's', metaKey: true, view: 'landing' }), null);
  assert.equal(shortcutAction({ key: 's', altKey: true, view: 'landing' }), null);
});

test('plain buttons and other keys are not shortcuts', () => {
  assert.equal(shortcutAction({ key: 'Enter', view: 'landing', target: el('BUTTON') }), null);
  assert.equal(shortcutAction({ key: 'x', view: 'landing' }), null);
  assert.equal(shortcutAction({ key: 'o', view: null }), null);
});
