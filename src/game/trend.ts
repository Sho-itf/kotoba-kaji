// 待機の画面の、スコアの移り変わりの線。点の位置だけを決める。

export interface TrendPoint {
  x: number;
  y: number;
}

/**
 * スコアの並び(古い順)を、幅 width・高さ height の中の点にする。端の印が切れないように pad だけ空ける。
 * 全部同じスコアなら、まん中の横線にする。
 */
export function trendPoints(scores: readonly number[], width: number, height: number, pad: number): TrendPoint[] {
  if (scores.length === 0) return [];
  const min = Math.min(...scores);
  const span = Math.max(...scores) - min;
  const step = scores.length > 1 ? (width - pad * 2) / (scores.length - 1) : 0;
  return scores.map((s, i) => ({
    x: pad + step * i,
    y: span === 0 ? height / 2 : pad + (1 - (s - min) / span) * (height - pad * 2),
  }));
}
