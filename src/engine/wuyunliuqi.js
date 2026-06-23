/**
 * 五运六气评分引擎
 * =================
 * 根据出生年份的年干定五运、年支定六气（司天之气）
 * 纯算法，无外部依赖
 */

/**
 * 年干 → 五运影响值（与实施文档一致）
 * 格式: [D1, D2, D3, D4, D5]
 */
const WUYUN_TABLE = {
  '甲': { d1: -5, d2: 0, d3: 0, d4: 0, d5: +15 },  // 甲己 → 土运
  '己': { d1: -5, d2: 0, d3: 0, d4: 0, d5: +15 },
  '乙': { d1: 0, d2: -5, d3: 0, d4: +15, d5: 0 },   // 乙庚 → 金运
  '庚': { d1: 0, d2: -5, d3: 0, d4: +15, d5: 0 },
  '丙': { d1: 0, d2: -5, d3: -10, d4: 0, d5: 0 },    // 丙辛 → 水运
  '辛': { d1: 0, d2: -5, d3: -10, d4: 0, d5: 0 },
  '丁': { d1: +15, d2: 0, d3: +5, d4: 0, d5: 0 },    // 丁壬 → 木运
  '壬': { d1: +15, d2: 0, d3: +5, d4: 0, d5: 0 },
  '戊': { d1: 0, d2: +15, d3: +10, d4: 0, d5: 0 },   // 戊癸 → 火运
  '癸': { d1: 0, d2: +15, d3: +10, d4: 0, d5: 0 }
}

/**
 * 太过/不及调节
 * 甲丙戊庚壬 → 太过 (×1.2)
 * 乙丁己辛癸 → 不及 (×0.8)
 */
const TAI_GUO = new Set(['甲', '丙', '戊', '庚', '壬'])

/**
 * 年支 → 六气（司天之气）影响值
 * 格式: { d1, d2, d3, d4, d5 }
 */
const LIUQI_TABLE = {
  '子': { d1: 0, d2: +8, d3: 0, d4: 0, d5: 0 },   // 子午 → 少阴君火
  '午': { d1: 0, d2: +8, d3: 0, d4: 0, d5: 0 },
  '丑': { d1: 0, d2: 0, d3: 0, d4: -3, d5: +5 },   // 丑未 → 太阴湿土
  '未': { d1: 0, d2: 0, d3: 0, d4: -3, d5: +5 },
  '寅': { d1: 0, d2: +8, d3: +5, d4: 0, d5: 0 },   // 寅申 → 少阳相火
  '申': { d1: 0, d2: +8, d3: +5, d4: 0, d5: 0 },
  '卯': { d1: 0, d2: -3, d3: 0, d4: +8, d5: 0 },   // 卯酉 → 阳明燥金
  '酉': { d1: 0, d2: -3, d3: 0, d4: +8, d5: 0 },
  '辰': { d1: 0, d2: -5, d3: -5, d4: 0, d5: 0 },   // 辰戌 → 太阳寒水
  '戌': { d1: 0, d2: -5, d3: -5, d4: 0, d5: 0 },
  '巳': { d1: +8, d2: 0, d3: +3, d4: 0, d5: 0 },   // 巳亥 → 厥阴风木
  '亥': { d1: +8, d2: 0, d3: +3, d4: 0, d5: 0 }
}

/**
 * 计算五运六气对五维的贡献
 * @param {string} yearGan - 年干（如 "甲"）
 * @param {string} yearZhi - 年支（如 "子"）
 * @returns {{ d1: number, d2: number, d3: number, d4: number, d5: number }}
 */
export function calcWuyunLiuqiScore(yearGan, yearZhi) {
  const rawScores = { d1: 0, d2: 0, d3: 0, d4: 0, d5: 0 }

  // 1. 五运（年干决定）
  const wuyun = WUYUN_TABLE[yearGan]
  if (wuyun) {
    // 太过/不及调节
    const multiplier = TAI_GUO.has(yearGan) ? 1.2 : 0.8
    for (const [dim, val] of Object.entries(wuyun)) {
      rawScores[dim] += val * multiplier
    }
  }

  // 2. 六气（年支决定）
  const liuqi = LIUQI_TABLE[yearZhi]
  if (liuqi) {
    for (const [dim, val] of Object.entries(liuqi)) {
      rawScores[dim] += val
    }
  }

  // 归一化到 0-100（以 50 为基准）
  const normalized = {}
  for (const [dim, val] of Object.entries(rawScores)) {
    normalized[dim] = Math.min(100, Math.max(0, 50 + val))
  }

  return normalized
}
