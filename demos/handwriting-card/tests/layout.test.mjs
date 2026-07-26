import test from "node:test";
import assert from "node:assert/strict";
import {
  getDiaryBodySize,
  getDiaryTitleSize,
  getGlyphStyle,
  getParagraphGlyphStyle,
  getTitleSize,
} from "../src/layout.mjs";

test("shrinks long titles", () => {
  assert.ok(
    getTitleSize("一直朝着光前进") >
      getTitleSize("允许自己慢慢成长并且一直朝着光前进"),
  );
});

test("keeps title sizing inside the supported bands", () => {
  assert.equal(getTitleSize("向光"), 68);
  assert.equal(getTitleSize("一直朝着光前进"), 58);
  assert.equal(getTitleSize("允许自己慢慢成长并且一直朝着光前进"), 48);
});

test("glyph variation is deterministic and bounded", () => {
  assert.deepEqual(getGlyphStyle(3, 17), getGlyphStyle(3, 17));

  const style = getGlyphStyle(8, 17);
  assert.ok(style.rotate >= -2.5 && style.rotate <= 2.5);
  assert.ok(style.offsetY >= -3 && style.offsetY <= 3);
  assert.ok(style.opacity >= 0.84 && style.opacity <= 1);
  assert.equal(style.delay, 8 * 74);
});

test("paragraph glyphs use a quieter variation", () => {
  const style = getParagraphGlyphStyle(12, 29);
  assert.ok(style.rotate >= -1.2 && style.rotate <= 1.2);
  assert.ok(style.offsetY >= -1.6 && style.offsetY <= 1.6);
});

test("uses three diary title size bands", () => {
  assert.equal(getDiaryTitleSize("向前走呀"), 72);
  assert.equal(getDiaryTitleSize("按照自己的节奏"), 60);
  assert.equal(getDiaryTitleSize("允许自己慢慢向着光前进"), 50);
});

test("shrinks diary body only for three rows", () => {
  assert.equal(getDiaryBodySize(["第一行", "第二行"]), 36);
  assert.equal(getDiaryBodySize(["第一行", "第二行", "第三行"]), 32);
});
