import test from "node:test";
import assert from "node:assert/strict";
import { formatCardData, getMockModelResponse } from "../src/data.mjs";

test("formats a complete model payload", () => {
  const result = formatCardData({
    title: " 一直朝着光前进 ",
    content: [" 允许自己慢慢成长， ", "", "也相信每一步都算数。"],
    signature: " 今日寄语 ",
    theme: "rose",
    animation: "handwriting",
  });

  assert.equal(result.title, "一直朝着光前进");
  assert.deepEqual(result.content, [
    "允许自己慢慢成长，",
    "也相信每一步都算数。",
  ]);
  assert.equal(result.signature, "今日寄语");
  assert.equal(result.source, "local-pre-generated");
});

test("rejects a payload without a title", () => {
  assert.throws(() => formatCardData({ content: [] }), /标题不能为空/);
});

test("limits title and content to the supported display contract", () => {
  const result = formatCardData({
    title: "这是一段超过二十四个字符并且需要被格式化器安全截断的标题文字",
    content: ["一", "二", "三", "四", "五"],
  });

  assert.equal(Array.from(result.title).length, 24);
  assert.deepEqual(result.content, ["一", "二", "三", "四"]);
});

test("mock response remains explicitly local", async () => {
  const result = await getMockModelResponse({ delay: 0 });
  assert.equal(result.source, "local-pre-generated");
  assert.equal(result.title, "一直朝着光前进");
});
