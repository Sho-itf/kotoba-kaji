// 一本の連続と「鉄の熱」。続けるほど熱くなり、ミスで冷める。

/** 熱の段階(0:冷えている 〜 4:いちばん熱い)。それぞれの段階になる連続の数。 */
const HEAT_STEPS = [1, 3, 5, 8] as const;

export function heatLevel(streak: number): number {
  return HEAT_STEPS.filter((n) => streak >= n).length;
}

const DIGITS = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];

/** 1〜99 を漢数字にする(12 → 十二)。範囲の外は、そのままの数字。 */
export function kanjiNumber(n: number): string {
  if (!Number.isInteger(n) || n < 1 || n > 99) return String(n);
  const tens = Math.floor(n / 10);
  return (tens === 0 ? "" : tens === 1 ? "十" : `${DIGITS[tens]}十`) + DIGITS[n % 10];
}

/** 連続の数の文言。1 本目は「一本」、2 本目からは「二本続き」。 */
export function streakLabel(streak: number): string {
  if (streak <= 0) return "";
  return streak === 1 ? "一本" : `${kanjiNumber(streak)}本続き`;
}
