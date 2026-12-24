import { describe, expect, it } from "vitest";
import { heatLevel, kanjiNumber, streakLabel } from "../src/game/heat.ts";
import type { KeyInfo } from "../src/game/input.ts";
import { Keiko } from "../src/game/keiko.ts";
import { Practice } from "../src/game/practice.ts";
import { reviewWords } from "../src/game/review.ts";
import type { Sentence } from "../src/game/sentences.ts";
import { trendPoints } from "../src/game/trend.ts";
import { loadSoundOn, SOUND_KEY } from "../src/ui/sound.ts";

const key = (k: string): KeyInfo => ({ key: k, repeat: false, isComposing: false, keyCode: 0, ctrlKey: false, metaKey: false, altKey: false });
const sentence = (id: string, word: string, kana = "ああ"): Sentence =>
  ({ key: id, word, wordReading: word, meaning: `${word}の意味`, text: kana, kana, category: "", difficulty: 1 });

describe("鉄の熱と連続の文言", () => {
  it("熱の段階の境目", () => {
    expect([0, 1, 2, 3, 4, 5, 7, 8, 30].map(heatLevel)).toEqual([0, 1, 1, 2, 2, 3, 3, 4, 4]);
  });

  it("漢数字", () => {
    expect([1, 9, 10, 11, 20, 45, 99, 100].map(kanjiNumber)).toEqual(["一", "九", "十", "十一", "二十", "四十五", "九十九", "100"]);
  });

  it("1 本目は一本、2 本目からは続き", () => {
    expect([0, 1, 2, 12].map(streakLabel)).toEqual(["", "一本", "二本続き", "十二本続き"]);
  });
});

describe("画面に出す連続の数", () => {
  it("ミスした時点で 0 になり、いちばん長い連続は残る", () => {
    const p = new Practice(new Keiko([sentence("a", "甲"), sentence("b", "乙")], () => 0), 0, 60_000);
    const type = (keys: string) => { for (const k of keys) p.handleKey(key(k), 1000); };
    type("aaaa");
    expect([p.streak, p.bestStreak]).toEqual([2, 2]);
    type("x");
    expect([p.streak, p.bestStreak]).toEqual([0, 2]);
    type("aa");
    expect(p.streak).toBe(0);
    type("aa");
    expect([p.streak, p.bestStreak]).toEqual([1, 2]);
    expect(p.keiko.finished.map((f) => f.ippon)).toEqual([true, true, false, true]);
  });
});

describe("打った語のまとめ", () => {
  it("ミスした語を先に並べ、同じ語はまとめ、どちらかでミスしていれば印を付ける", () => {
    const list = reviewWords([
      { sentence: sentence("乙#1", "乙"), ippon: true },
      { sentence: sentence("甲#1", "甲"), ippon: true },
      { sentence: sentence("甲#2", "甲"), ippon: false },
    ]);
    expect(list.map((w) => [w.word, w.missed])).toEqual([["甲", true], ["乙", false]]);
    expect(list[0].meaning).toBe("甲の意味");
    expect(reviewWords([])).toEqual([]);
  });
});

describe("スコアの線", () => {
  it("高いスコアほど上、端は余白の内側", () => {
    expect(trendPoints([100, 200, 150], 110, 50, 5)).toEqual([{ x: 5, y: 45 }, { x: 55, y: 5 }, { x: 105, y: 25 }]);
  });

  it("全部同じなら、まん中の横線", () => {
    expect(trendPoints([80, 80], 110, 50, 5).map((p) => p.y)).toEqual([25, 25]);
    expect(trendPoints([], 110, 50, 5)).toEqual([]);
  });
});

describe("音の切り替え", () => {
  const store = (v: string | null) => ({ getItem: (k: string) => (k === SOUND_KEY ? v : null), setItem: () => {} });
  it("覚えていなければ入。切を覚えていれば切。使えなくても落ちない", () => {
    expect(loadSoundOn(store(null))).toBe(true);
    expect(loadSoundOn(store("off"))).toBe(false);
    expect(loadSoundOn(null)).toBe(true);
    expect(loadSoundOn({ getItem: () => { throw new Error("no"); }, setItem: () => {} })).toBe(true);
  });
});
