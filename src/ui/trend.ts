// 待機の画面の、直近のスコアの細い線。

import { trendPoints } from "../game/trend.ts";
import type { Run } from "../storage/record.ts";
import { el, svgEl } from "./dom.ts";

const WIDTH = 360;
const HEIGHT = 52;
const PAD = 5;
/** 線に出す回数 */
const MAX_RUNS = 30;

/** 2 回以上の記録があるときだけ線を作る */
export function scoreTrend(history: readonly Run[]): HTMLElement | null {
  const runs = history.slice(-MAX_RUNS);
  if (runs.length < 2) return null;
  const points = trendPoints(runs.map((r) => r.score), WIDTH, HEIGHT, PAD);
  const last = runs.length - 1;

  const dot = svgEl("circle", { r: "4" });
  const svg = svgEl("svg", { viewBox: `0 0 ${WIDTH} ${HEIGHT}`, role: "img", "aria-label": `直近 ${runs.length} 回のスコア:${runs.map((r) => r.score).join("、")}` },
    svgEl("polyline", { points: points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ") }),
    dot);
  const when = el("span");
  const value = el("span", { class: "num" });

  const point = (i: number) => {
    dot.setAttribute("cx", String(points[i].x));
    dot.setAttribute("cy", String(points[i].y));
    const d = new Date(runs[i].at);
    when.textContent = i === last ? "前回" : `${d.getMonth() + 1} 月 ${d.getDate()} 日`;
    value.textContent = String(runs[i].score);
  };
  point(last);
  // 線の上にマウスを置くと、その回のスコアを出す
  svg.addEventListener("pointermove", (e) => {
    const box = svg.getBoundingClientRect();
    const x = ((e.clientX - box.left) / box.width) * WIDTH;
    point(Math.min(last, Math.max(0, Math.round(((x - PAD) / (WIDTH - PAD * 2)) * last))));
  });
  svg.addEventListener("pointerleave", () => point(last));

  return el("div", { class: "trend" },
    el("span", { class: "lbl", text: `直近 ${runs.length} 回` }), svg, el("span", { class: "now" }, when, value));
}
