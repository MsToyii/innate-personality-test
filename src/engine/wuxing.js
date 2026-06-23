/**
 * 五行旺衰评分引擎
 * =================
 * 根据四柱八字五行统计，计算各维度的贡献
 * 月支 ×2 加权已在 bazi.js 中完成
 */
import { DIMENSIONS } from '../config/dimensions.js'

/**
 * 五行旺衰 → 各维度影响（与实施文档一致）
 * 格式：{ wuxing: { dimension: { direction: +1|-1, magnitude: number } } }
 */
const WUXING_EFFECT = {
  '木': { d1: +8, d2: +3, d3: 0, d4: 0, d5: 0 },
  '火': { d1: 0, d2: +8, d3: +5, d4: 0, d5: 0 },
  '土': { d1: 0, d2: 0, d3: 0, d4: -3, d5: +8 },
  '金': { d1: -5, d2: 0, d3: 0, d4: +8, d5: 0 },
  '水': { d1: 0, d2: -3, d3: -5, d4: 0, d5: 0 }
}

/**
 * 计算五行旺衰对各维度的评分
 * @param {{ '木': number, '火': number, '土': number, '金': number, '水': number }} wuxingCount
 * @returns {{ d1: number, d2: number, d3: number, d4: number, d5: number }}
 */
export function calcWuxingScore(wuxingCount) {
  const rawScores = { d1: 0, d2: 0, d3: 0, d4: 0, d5: 0 }

  // 计算各五行出现次数相对于平均水平（8个字 + 月支加倍 = 9份）的偏差
  const totalCount = 9 // 4天干 + 4地支 + 1月支额外

  for (const [element, count] of Object.entries(wuxingCount)) {
    const effect = WUXING_EFFECT[element]
    if (!effect) continue

    // 计算该五行是旺还是弱（相比均匀分布）
    // 均匀分布: 9/5 = 1.8 每五行
    const deviation = count - (totalCount / 5)

    for (const [dim, magnitude] of Object.entries(effect)) {
      const dimKey = dim // 'd1', 'd2', etc.
      // 旺 → 正贡献，弱 → 负贡献
      // 除以 3 使偏差影响适中，Z-Score 在 fusion.js 负责拉开差距
      rawScores[dimKey] += (deviation / 3) * magnitude
    }
  }

  // 归一化到 0-100（以 50 为基准）
  const normalized = {}
  for (const [dim, val] of Object.entries(rawScores)) {
    // 将偏移值转换到 0-100 范围，50 为中性
    normalized[dim] = Math.min(100, Math.max(0, 50 + val))
  }

  return normalized
}
