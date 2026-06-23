/**
 * 人生能量曲线 · 本地降级算法
 * ===============================
 * 当 AI 不可用时，纯本地计算生成年度评分 K 线数据。
 * 年龄范围从起运年龄开始，最多覆盖到 85 岁。
 * 每个大运为完整的 10 年。
 *
 * 算法思路：
 *   1. 基础分 = 八字五维评分的综合值（人格基础能量）
 *   2. 大运调节 = 大运干支与命局的五行互动
 *   3. 流年微调 = 流年干支对当年的影响
 *   4. 最终分 = 基础 + 调节 + 微调 → 归一化 0-100
 */

import { calcBaziScore } from './bazi.js'
import { calcWuxingScore } from './wuxing.js'
import { calcWuyunLiuqiScore } from './wuyunliuqi.js'
import { fuseThreeSystems } from './fusion.js'

// ===== 天干地支常量 =====
const TIAN_GAN = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸']
const DI_ZHI = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']

const GAN_WUXING = { '甲': '木', '乙': '木', '丙': '火', '丁': '火', '戊': '土', '己': '土', '庚': '金', '辛': '金', '壬': '水', '癸': '水' }
const ZHI_WUXING = { '寅': '木', '卯': '木', '巳': '火', '午': '火', '申': '金', '酉': '金', '亥': '水', '子': '水', '辰': '土', '戌': '土', '丑': '土', '未': '土' }

// 天干相克关系（用于计算五行互动）
const KE_CYCLE = { '木': '土', '土': '水', '水': '火', '火': '金', '金': '木' }

/**
 * 计算某年的干支
 */
function getYearGanZhi(year) {
  const stemIdx = (year - 4) % 10
  const branchIdx = (year - 4) % 12
  return {
    gan: TIAN_GAN[stemIdx >= 0 ? stemIdx : stemIdx + 10],
    zhi: DI_ZHI[branchIdx >= 0 ? branchIdx : branchIdx + 12],
    full: TIAN_GAN[stemIdx >= 0 ? stemIdx : stemIdx + 10] + DI_ZHI[branchIdx >= 0 ? branchIdx : branchIdx + 12]
  }
}

/**
 * 解析干支字符串为索引 {stemIdx, branchIdx}
 */
function parseGanZhi(str) {
  if (!str || str.length < 2) return null
  const gan = str[0]
  const zhi = str[1]
  const stemIdx = TIAN_GAN.indexOf(gan)
  const branchIdx = DI_ZHI.indexOf(zhi)
  if (stemIdx === -1 || branchIdx === -1) return null
  return { gan, zhi, stemIdx, branchIdx }
}

/**
 * 计算大运序列
 * @param {string} firstDaYun - 第一步大运干支，如 "戊申"
 * @param {'forward'|'backward'} direction - 顺行/逆行
 * @param {number} startAge - 起运年龄（虚岁）
 * @param {number} totalSteps - 总步数（默认 8 步 = 80 岁，最多显示到 85）
 * @returns {Array<{daYun: string, startAge: number, endAge: number, step: number}>}
 */
export function calcDaYunSequence(firstDaYun, direction, startAge, totalSteps = 8) {
  const parsed = parseGanZhi(firstDaYun)
  if (!parsed) return []

  let stemIdx = parsed.stemIdx
  let branchIdx = parsed.branchIdx
  const result = []

  for (let step = 0; step < totalSteps; step++) {
    const daYunGan = TIAN_GAN[(stemIdx + 100) % 10]
    const daYunZhi = DI_ZHI[(branchIdx + 100) % 12]

    const yearStart = step === 0 ? startAge : startAge + step * 10
    const yearEnd = Math.min(yearStart + 9, 85)

    result.push({
      daYun: daYunGan + daYunZhi,
      gan: daYunGan,
      zhi: daYunZhi,
      startAge: yearStart,
      endAge: yearEnd,
      step: step + 1
    })

    // 顺行：干支各 +1，逆行：干支各 -1
    stemIdx += direction === 'forward' ? 1 : -1
    branchIdx += direction === 'forward' ? 1 : -1
  }

  return result
}

/**
 * 计算大运方向
 * @param {string} yearGan - 年干
 * @param {string} gender - 'male' 或 'female'
 * @returns {'forward'|'backward'}
 */
export function calcDaYunDirection(yearGan, gender) {
  const yangGan = ['甲', '丙', '戊', '庚', '壬']
  const isYang = yangGan.includes(yearGan)

  if (gender === 'male') return isYang ? 'forward' : 'backward'
  else return isYang ? 'backward' : 'forward'
}

/**
 * 计算大运/流年对五行的调节系数
 * 基于：大运/流年的天干地支五行与日主五行之间的生克关系
 */
function calcModulation(ganWuxing, zhiWuxing, dayMasterWuxing) {
  let score = 0

  // 1. 天干与日主的关系
  if (ganWuxing === dayMasterWuxing) {
    score += 2 // 比和：增强
  } else if (KE_CYCLE[ganWuxing] === dayMasterWuxing) {
    score += 1 // 生我：次强
  } else if (KE_CYCLE[dayMasterWuxing] === ganWuxing) {
    score -= 1 // 克我：减弱
  } else if (ganWuxing === KE_CYCLE[dayMasterWuxing]) {
    score -= 2 // 我克：消耗
  }

  // 2. 地支与日主的关系
  if (zhiWuxing === dayMasterWuxing) {
    score += 1.5
  } else if (KE_CYCLE[zhiWuxing] === dayMasterWuxing) {
    score += 0.5
  } else if (KE_CYCLE[dayMasterWuxing] === zhiWuxing) {
    score -= 0.5
  }

  return score
}

/**
 * 生成人生能量曲线数据（本地降级版）
 * 年龄范围：从起运年龄开始，最多覆盖到 85 岁
 * @param {object} baziResult - calcBazi() 的输出结果
 * @param {number} birthYear - 出生年份（公历）
 * @param {{ startAge: number, firstDaYun: string }} daYunInfo - 大运信息
 * @returns {Array<{age, year, ganZhi, daYun, open, close, high, low, score, reason}>}
 */
export function generateLocalLifeCurve(baziResult, birthYear, daYunInfo) {
  const { fourPillars, dayMaster, wuxingCount, shishen } = baziResult
  const dayMasterWuxing = GAN_WUXING[dayMaster]

  // 1. 计算基础五维评分（人格基础能量）
  const baziScore = calcBaziScore(shishen)
  const wuxingScore = calcWuxingScore(wuxingCount)
  const wuyunScore = calcWuyunLiuqiScore(
    fourPillars.year.stem,
    fourPillars.year.branch
  )

  // 融合 → 得到基础五维分
  const fusion = fuseThreeSystems(baziScore, wuxingScore, wuyunScore)
  const baseScores = fusion.rawScores

  // 将五维 collapse 为单一基础能量值（加权平均）
  const dimWeights = { d1: 1.0, d2: 0.8, d3: 0.8, d4: 1.0, d5: 0.9 }
  const totalWeight = Object.values(dimWeights).reduce((a, b) => a + b, 0)
  const baseEnergy = Object.entries(baseScores).reduce(
    (sum, [dim, val]) => sum + (val || 50) * (dimWeights[dim] || 1),
    0
  ) / totalWeight

  // 2. 计算大运序列（8 步 ≈ 80 年，上限 85）
  const direction = calcDaYunDirection(fourPillars.year.stem, baziResult.gender)
  const dayunSeq = calcDaYunSequence(daYunInfo.firstDaYun, direction, daYunInfo.startAge, 8)
  const maxAge = Math.min(daYunInfo.startAge + 79, 85)

  // 3. 对每一年生成评分
  const chartData = []
  const startYear = birthYear

  for (let age = daYunInfo.startAge; age <= maxAge; age++) {
    const year = startYear + age - 1
    const flowYear = getYearGanZhi(year)

    // 查找当前年龄所在的大运
    const currentDaYun = dayunSeq.find(d => age >= d.startAge && age <= d.endAge) || null
    const daYunLabel = currentDaYun ? currentDaYun.daYun : ''

    // 大运调节
    let daYunMod = 0
    if (currentDaYun && currentDaYun.gan && currentDaYun.zhi) {
      const daYunGanWuxing = GAN_WUXING[currentDaYun.gan]
      const daYunZhiWuxing = ZHI_WUXING[currentDaYun.zhi]
      if (daYunGanWuxing) {
        daYunMod += calcModulation(daYunGanWuxing, daYunZhiWuxing || '土', dayMasterWuxing || '土')
      }
    }

    // 流年调节
    const flowGanWuxing = GAN_WUXING[flowYear.gan]
    const flowZhiWuxing = ZHI_WUXING[flowYear.zhi]
    let flowMod = 0
    if (flowGanWuxing) {
      flowMod += calcModulation(flowGanWuxing, flowZhiWuxing || '土', dayMasterWuxing || '土')
    }

    // 综合评分
    let score = baseEnergy + daYunMod * 3 + flowMod * 2.5

    // 增强年际波动的伪随机函数（多频率叠加，避免周期性重复）
    const jitter =
      Math.sin(age * 1.7) * 3 +
      Math.cos(age * 2.3) * 2.5 +
      Math.sin(age * 0.7) * 2 +
      Math.cos(age * 3.1) * 1.5 +
      Math.sin(age * 4.3) * 1
    score += jitter

    // 归一化到 0-100
    score = Math.max(5, Math.min(95, Math.round(score)))

    // 生成 reason（基于 score 的简单模板）
    let reason = ''
    if (score >= 80) reason = '能量充沛，顺势而为的好时机'
    else if (score >= 65) reason = '状态良好，宜稳步推进'
    else if (score >= 50) reason = '平稳过渡，适合积累沉淀'
    else if (score >= 35) reason = '能量偏低，注意调整节奏'
    else reason = '休养生息，蓄力待发'

    chartData.push({
      age,
      year,
      ganZhi: flowYear.full,
      daYun: daYunLabel,
      score,
      reason
    })
  }

  // 4. 生成 K 线所需的 open/close/high/low（每一年独立计算）
  //    对每年的评分，模拟出该年的开高低收，形成有起伏的 K 线形态
  const result = []
  let prevClose = chartData[0]?.score || 50

  for (let i = 0; i < chartData.length; i++) {
    const d = chartData[i]
    const yearScore = d.score

    // 开盘 = 前一年的收盘（第一年用自身评分倒推）
    const open = Math.round(i === 0 ? Math.max(5, yearScore - 3 + (Math.sin(i * 0.5) * 2)) : prevClose)

    // 收盘 = 当前年评分
    const close = yearScore

    // 最高 = max(open, close) + 上影线（随年份变化）
    const wickUp = 2 + Math.abs(Math.sin(i * 1.1) * 6) + Math.abs(Math.cos(i * 0.7) * 3)
    const high = Math.min(100, Math.round(Math.max(open, close) + wickUp))

    // 最低 = min(open, close) - 下影线
    const wickDown = 2 + Math.abs(Math.sin(i * 1.3) * 5) + Math.abs(Math.cos(i * 0.9) * 3)
    const low = Math.max(0, Math.round(Math.min(open, close) - wickDown))

    result.push({
      age: d.age,
      year: d.year,
      ganZhi: d.ganZhi,
      daYun: d.daYun,
      open,
      close,
      high: Math.max(high, Math.max(open, close) + 1),
      low: Math.min(low, Math.min(open, close) - 1),
      score: yearScore,
      reason: d.reason
    })

    prevClose = close
  }

  return result
}

/**
 * 从本地算法生成完整的 LifeDestinyResult
 */
export function generateLocalFullResult(baziResult, birthYear, daYunInfo) {
  const chartData = generateLocalLifeCurve(baziResult, birthYear, daYunInfo)

  // 从 chartData 找出巅峰年份
  const peak = chartData.reduce((best, d) => d.score > best.score ? d : best, chartData[0] || null)

  // 生成各维度评分总结
  const avgScore = Math.round(chartData.reduce((s, d) => s + d.score, 0) / chartData.length)

  return {
    chartData,
    peakYear: peak ? { year: peak.year, ganZhi: peak.ganZhi, age: peak.age, score: peak.score } : null,
    dayunList: extractDaYunList(chartData),
    analysis: null // 本地版不生成文本分析，由 AI 版提供
  }
}

function extractDaYunList(chartData) {
  const map = new Map()
  for (const d of chartData) {
    if (!d.daYun || d.daYun === '童限') continue
    if (!map.has(d.daYun)) {
      map.set(d.daYun, {
        daYun: d.daYun,
        startAge: d.age,
        endAge: d.age,
        scores: []
      })
    }
    const entry = map.get(d.daYun)
    entry.endAge = d.age
    entry.scores.push(d.score)
  }
  return Array.from(map.values()).map(e => ({
    daYun: e.daYun,
    startAge: e.startAge,
    endAge: e.endAge,
    score: Math.round(e.scores.reduce((a, b) => a + b, 0) / e.scores.length)
  }))
}
