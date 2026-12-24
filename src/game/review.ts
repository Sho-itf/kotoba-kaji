// 結果の画面の「打った語」。打ち終えた文から、語ごとに 1 行にまとめる。

import type { FinishedSentence } from "./keiko.ts";

export interface ReviewWord {
  word: string;
  reading: string;
  meaning: string;
  /** この語の文のどれかでミスしたか */
  missed: boolean;
}

/** ミスした語を先に、それぞれ打った順に並べる。同じ語が 2 回出たら 1 行にまとめ、どちらかでミスしていれば印を付ける。 */
export function reviewWords(finished: readonly FinishedSentence[]): ReviewWord[] {
  const words = new Map<string, ReviewWord>();
  for (const { sentence: s, ippon } of finished) {
    const id = `${s.word}\n${s.wordReading}`;
    const seen = words.get(id);
    if (seen) seen.missed ||= !ippon;
    else words.set(id, { word: s.word, reading: s.wordReading, meaning: s.meaning, missed: !ippon });
  }
  const list = [...words.values()];
  return [...list.filter((w) => w.missed), ...list.filter((w) => !w.missed)];
}
