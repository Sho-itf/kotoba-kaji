// 一本の火花。細い朱の線を散らす。動きを減らす設定のときは出さない。

import { el } from "./dom.ts";

/** at(打っていた場所)から、stage の中に火花を散らす */
export function throwSparks(stage: HTMLElement, at: DOMRect, heat: number): void {
  if (typeof stage.animate !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const frame = stage.getBoundingClientRect();
  const count = 6 + heat * 3;
  for (let i = 0; i < count; i++) {
    // 上向きの扇形に散らす(-160 度 〜 -20 度)
    const angle = -160 + (140 * (i + Math.random())) / count;
    const far = 50 + Math.random() * (40 + heat * 20);
    const spark = el("i", { class: "spark", attrs: { "aria-hidden": "true" } });
    spark.style.left = `${at.left - frame.left}px`;
    spark.style.top = `${at.top - frame.top + at.height / 2}px`;
    stage.append(spark);
    spark.animate(
      [
        { transform: `rotate(${angle}deg) translateX(8px) scaleX(0.4)`, opacity: 1 },
        { transform: `rotate(${angle}deg) translateX(${far}px) scaleX(1)`, opacity: 0 },
      ],
      { duration: 320 + Math.random() * 200, easing: "ease-out", fill: "forwards" },
    ).onfinish = () => spark.remove();
  }
}
