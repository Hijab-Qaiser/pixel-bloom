import assert from 'node:assert/strict';
import { test } from 'node:test';
import { THEME_ART, kindLook } from '../src/client/themes';
import { ITEM_GRID } from '../src/client/themes/types';
import { THEME_IDS } from '../src/shared/game';
import { PIECE_KINDS } from '../src/shared/puzzle/game';

const NEW_ITEMS: Record<string, [string, string]> = {
  standard: ['shades', 'handbag'],
  sea: ['gem', 'heartShell'],
  autumn: ['honey', 'mapleCookie'],
  freshGreen: ['pottedPlant', 'moon'],
  snow: ['cabin', 'lantern'],
  sakura: ['bunny', 'cupcake'],
};

test('every theme has eight crisp 10×10 item tiles, one per piece kind', () => {
  for (const themeId of THEME_IDS) {
    const { items } = THEME_ART[themeId];
    assert.equal(items.length, PIECE_KINDS, themeId);
    assert.equal(new Set(items.map((item) => item.id)).size, items.length, `${themeId} ids are unique`);
    assert.equal(new Set(items.map((item) => item.tile)).size, items.length, `${themeId} tiles are distinct`);
    for (const item of items) {
      const { rows, palette } = item.sprite;
      assert.equal(rows.length, ITEM_GRID, `${themeId}/${item.id} height`);
      for (const row of rows) {
        assert.equal(row.length, ITEM_GRID, `${themeId}/${item.id} width`);
        for (const char of row) assert.ok(char === '.' || palette[char], `${themeId}/${item.id} colour for "${char}"`);
      }
      assert.match(item.tile, /^#[0-9a-f]{6}$/i);
    }
  }
});

test('the new decorative items sit after the original six', () => {
  for (const themeId of THEME_IDS) {
    const ids = THEME_ART[themeId].items.map((item) => item.id);
    assert.deepEqual(ids.slice(6), NEW_ITEMS[themeId], themeId);
  }
});

test('switching theme re-skins every piece kind instantly', () => {
  for (let kind = 0; kind < PIECE_KINDS; kind += 1) {
    const looks = THEME_IDS.map((themeId) => kindLook(themeId, kind));
    // Each theme draws the same kind differently.
    assert.equal(new Set(looks.map((look) => look.icon)).size, THEME_IDS.length, `kind ${kind}`);
    for (const look of looks) {
      assert.match(look.icon, /^url\("data:image\/svg\+xml,/);
      assert.match(look.light, /^#[0-9a-f]{6}$/);
      assert.match(look.dark, /^#[0-9a-f]{6}$/);
    }
  }
  // Looks are cached, so re-rendering after a switch is cheap and stable.
  assert.equal(kindLook('sea', 3), kindLook('sea', 3));
});
