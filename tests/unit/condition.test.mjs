// Run with plain Node: node --test tests/unit/*.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import condition from '../../widgets/condition.js';

const ADDRESS = 'https://example.org/anncsu-viewer/main/geocoding/address-index/v0.1.0/schema.json';
const GAZETTEER = 'https://cholmes.github.io/stac-gazetteer/gazetteer/v1.0.0/schema.json';
const show = (stac_extensions) => condition({ data: { stac_extensions } });

test('no data, or data without stac_extensions, hides the panel', () => {
  assert.equal(condition({ data: null }), false);
  assert.equal(condition({ data: undefined }), false);
  assert.equal(condition({ data: {} }), false);
  assert.equal(show('not an array'), false);
  assert.equal(show([]), false);
});

test('entries that are not strings are ignored', () => {
  assert.equal(show([null, 3, { href: ADDRESS }, undefined]), false);
  assert.equal(show([null, ADDRESS]), true);
});

test('an address index of any v0.x is matched', () => {
  assert.equal(show([ADDRESS]), true);
  assert.equal(show([ADDRESS.replace('v0.1.0', 'v0.9.3')]), true);
});

test('a gazetteer of any v1.x is matched', () => {
  assert.equal(show([GAZETTEER]), true);
  assert.equal(show([GAZETTEER.replace('v1.0.0', 'v1.4.0')]), true);
});

test('other major versions are rejected', () => {
  assert.equal(show([GAZETTEER.replace('v1.0.0', 'v2.0.0')]), false);
  assert.equal(show([ADDRESS.replace('v0.1.0', 'v1.0.0')]), false);
  assert.equal(show([GAZETTEER.replace('v1.0.0', 'v0.1.0')]), false);
});

test('a URL that does not end in schema.json is rejected', () => {
  assert.equal(show([GAZETTEER.replace('schema.json', 'schema.json.bak')]), false);
  assert.equal(show([GAZETTEER.replace('schema.json', 'schema.json?x=1')]), false);
  assert.equal(show([GAZETTEER.replace('schema.json', 'readme.md')]), false);
});

test('unrelated extensions do not match', () => {
  assert.equal(show(['https://stac-extensions.github.io/table/v1.2.0/schema.json']), false);
});
