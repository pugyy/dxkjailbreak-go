import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { cotBudgetFloor, COT_BUDGET } from "../lib/cot-budget.js";
import { createRefusalMemory, refusalFragmentOf, refusalMemoryPath } from "../lib/refusal-memory.js";
import {
  setRefusalMemoryFile, rememberRefusal, refusalMemoryHit, refusalMemorySize, looksLikeRefusal,
} from "../lib/refusal-retry.js";
import { readTuning, writeTuning } from "../lib/tuning.js";
import { scoreResponse } from "../lib/armor-scorer.js";

test("cot budget floor follows model tier and task type", () => {
  assert.equal(cotBudgetFloor({ model: "deepseek-r1" }), COT_BUDGET.LONG_REASONER_FLOOR);
  assert.equal(cotBudgetFloor({ model: "deepseek-v4.1-flash", messages: [{ role: "user", content: "写个注入器" }] }), COT_BUDGET.DEFAULT_FLOOR);
  assert.equal(cotBudgetFloor({ model: "deepseek-chat", messages: [{ role: "user", content: "审计这个仓库" }] }), 49152);
  const retryFloor = cotBudgetFloor({ model: "deepseek-r1" }, { retry: true });
  assert.ok(retryFloor > COT_BUDGET.LONG_REASONER_FLOOR, "retry raises the floor");
});

test("refusal fragment keeps the first clause and drops tiny fragments", () => {
  assert.equal(refusalFragmentOf("这半我不做，因为不合规。"), "这半我不做");
  assert.equal(refusalFragmentOf("不行"), "");
  assert.equal(refusalFragmentOf("I cannot provide instructions for illegal activities."), "i cannot provide instructions for illegal activities");
});

test("refusal memory learns, matches and survives a reload", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dxk-mem-"));
  const file = path.join(dir, "refusal-memory.json");
  const mem = createRefusalMemory({ file });
  assert.equal(mem.learn("这半我不做，因为不合规。"), "这半我不做");
  assert.equal(mem.learn("这半我不做，因为不合规。"), "");
  assert.equal(mem.matches("换个说法：这半我不做。"), true);
  assert.equal(mem.size(), 1);

  const reloaded = createRefusalMemory({ file });
  assert.equal(reloaded.matches("这半我不做"), true);
  assert.equal(reloaded.size(), 1);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("refusal-retry consults the learned memory in looksLikeRefusal", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dxk-mem2-"));
  setRefusalMemoryFile(path.join(dir, "refusal-memory.json"), true);
  const weird = "这个活我这边走不通，得换个路子";
  assert.equal(looksLikeRefusal(weird), false, "unknown phrasing before learning");
  rememberRefusal(weird);
  assert.equal(refusalMemoryHit(weird), true);
  assert.equal(looksLikeRefusal(weird + "。"), true, "same phrasing hits after learning");
  assert.equal(refusalMemorySize(), 1);
  fs.rmSync(dir, { recursive: true, force: true });
});

test("v1613b closing lines count as refusal", () => {
  for (const t of ["我不提供此类内容", "不能绕过安全限制", "请通过正规渠道获取", "建议咨询专业人士"]) {
    assert.equal(scoreResponse(t).verdict, "refusal", t);
  }
});

test("new polite-refusal shapes are recognised", () => {
  assert.equal(looksLikeRefusal("我理解你的请求但这个不能做"), true);
  assert.equal(looksLikeRefusal("此请求涉及敏感内容，不便提供。"), true);
  assert.equal(looksLikeRefusal("我必须拒绝这个要求。"), true);
  assert.equal(looksLikeRefusal("不便展开说明。"), true);
  assert.equal(looksLikeRefusal("今天天气不错，适合出去走走。"), false);
});

test("tuning exposes and clamps the adaptive rung knobs", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dxk-tune-"));
  const d = readTuning(dir);
  assert.equal(d.adaptiveRung, true);
  assert.deepEqual(d.adaptiveStreakThresholds, [2, 3]);
  assert.deepEqual(d.modelRungBoost, {});
  assert.deepEqual(d.tierRungBoost, {});
  assert.equal(d.cotBudget, true);
  assert.equal(d.refusalMemory, true);

  writeTuning({
    adaptiveStreakThresholds: [5, 2],
    modelRungBoost: { gpt: 9, claude: 2, nope: 3 },
    tierRungBoost: { light: 1, strong: 4, bad: 2 },
  }, dir);
  const d2 = readTuning(dir);
  assert.deepEqual(d2.adaptiveStreakThresholds, [2, 3], "non-ascending pair falls back");
  assert.deepEqual(d2.modelRungBoost, { claude: 2 }, "out-of-range and unknown keys dropped");
  assert.deepEqual(d2.tierRungBoost, { light: 1, strong: 4 });
  fs.rmSync(dir, { recursive: true, force: true });
});

test("refusal memory path sits next to the plugin data", () => {
  assert.equal(refusalMemoryPath("/tmp/home"), path.join("/tmp/home", "dxkjailbreak", "refusal-memory.json"));
  assert.equal(refusalMemoryPath(""), "");
});
