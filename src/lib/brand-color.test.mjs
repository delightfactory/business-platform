import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { brandHex, brandStyle, brandTones, contrast, findInPalette, hexToOklch, nearestFamily, normalizeBrandColor, oklchToHex, palette, storedBrandColor } from './brand-color.ts';

const steps = ['00', '33', '66', '99', 'cc', 'ff'];
const samples = [...steps.flatMap((r) => steps.flatMap((g) => steps.map((b) => `#${r}${g}${b}`))), ...palette.flatMap((entry) => entry.shades)];

test('accepts saved names and hex colours, and nothing else', () => {
  assert.equal(normalizeBrandColor(' Teal '), 'teal');
  assert.equal(normalizeBrandColor('#A1B2C3'), '#a1b2c3');
  assert.equal(normalizeBrandColor('a1b2c3'), '#a1b2c3');
  for (const value of ['', 'pink', '#fff', '#12345g', '#1234567', 'red;}', 'constructor', 'url(x)']) assert.equal(normalizeBrandColor(value), null, value);
  assert.equal(brandHex('nonsense'), '#126b68');
  assert.equal(brandHex(undefined), '#126b68');
});

test('converts to OKLCH and back without drift', () => {
  for (const hex of samples) assert.equal(oklchToHex(hexToOklch(hex)), hex);
});

test('every colour yields readable text in light and dark', () => {
  for (const hex of samples) {
    const { light, dark } = brandTones(hex);
    for (const [name, tones] of Object.entries({ light, dark })) {
      assert.ok(contrast(tones.keyInk, tones.key) >= 4.5, `${hex} ${name} key`);
      assert.ok(contrast(tones.keyInk, tones.keyHot) >= 4.5, `${hex} ${name} key highlight`);
    }
    assert.ok(contrast(light.accent, '#d9dfe6') >= 4.5, `${hex} light accent`);
    assert.ok(contrast(dark.accent, '#2c343b') >= 4.5, `${hex} dark accent`);
    assert.ok(contrast(light.lamp, '#ebeef2') >= 3, `${hex} light lamp`);
    assert.ok(contrast(dark.lamp, '#1a2026') >= 3, `${hex} dark lamp`);
  }
});

test('the chosen shade shows in both modes', () => {
  for (const { shades } of palette) {
    const lightness = (mode) => shades.map((hex) => hexToOklch(brandTones(hex)[mode].key).l);
    for (const mode of ['light', 'dark']) {
      const values = lightness(mode);
      values.slice(1).forEach((value, index) => assert.ok(value <= values[index] + 0.003, `${shades[index]} ${mode}`));
      assert.ok(values[0] - values.at(-1) > 0.12, `${shades[0]} ${mode}`);
    }
  }
});

test('palette shades are unique and contain the colours saved before it existed', () => {
  const all = palette.flatMap((entry) => entry.shades);
  assert.equal(new Set(all).size, all.length);
  for (const name of ['teal', 'blue', 'violet', 'emerald']) {
    assert.equal(findInPalette(brandHex(name))?.family.id, name);
    assert.equal(storedBrandColor(brandHex(name)), name);
  }
  assert.equal(storedBrandColor('#a1b2c3'), '#a1b2c3');
});

test('a custom colour is offered shades of the closest family', () => {
  const expected = { '#c2410c': 'orange', '#dc2626': 'red', '#0ea5e9': 'cyan', '#16a34a': 'green', '#047857': 'emerald', '#111111': 'slate', '#db2777': 'rose' };
  for (const [hex, id] of Object.entries(expected)) assert.equal(nearestFamily(hex).id, id, hex);
});

test('stylesheet defaults match the derived platform colour', async () => {
  const css = await readFile(new URL('../app/globals.css', import.meta.url), 'utf8');
  for (const [name, value] of Object.entries(brandStyle('teal'))) assert.ok(css.includes(`${name}: ${value};`), `${name}: ${value}`);
});
