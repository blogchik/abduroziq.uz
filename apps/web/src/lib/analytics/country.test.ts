/**
 * Checks for the country rule of the visit counters. Run with
 * `pnpm --filter @abduroziq/web test`. What the counters send is checked in a browser, by
 * `e2e/analytics.spec.ts`.
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countryFromTrace, isCounted } from './country.ts';

const trace = (loc: string) =>
  `fl=1f1\nh=abduroziq.uz\nip=192.0.2.1\ncolo=TAS\nhttp=http/3\nloc=${loc}\ntls=TLSv1.3\n`;

test('the country is the loc line of the trace, and only that line', () => {
  assert.equal(countryFromTrace(trace('UZ')), 'UZ');
  assert.equal(countryFromTrace('h=loc=UZ\ncolo=TAS\n'), undefined);
  assert.equal(countryFromTrace('<!doctype html><title>Not found</title>'), undefined);
  assert.equal(countryFromTrace(''), undefined);
});

test('visitors from Uzbekistan and most of the world are counted', () => {
  for (const country of ['UZ', 'KZ', 'RU', 'TR', 'US']) assert.equal(isCounted(country), true);
});

test('visitors from the EEA, the United Kingdom and Switzerland are not counted', () => {
  for (const country of ['DE', 'FR', 'PL', 'NO', 'IS', 'LI', 'GB', 'CH']) {
    assert.equal(isCounted(country), false, country);
  }
});

test('an unknown country is not counted', () => {
  assert.equal(isCounted(countryFromTrace(trace('XX'))), false);
  assert.equal(isCounted(countryFromTrace(trace('T1'))), false);
  assert.equal(isCounted(undefined), false);
});
