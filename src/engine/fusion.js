/**
 * 融合算法引擎
 * =============
 * 融合八字能量调性和五行元素能量两个系统的评分
 * 五运六气不参与性格评分，仅用于养生建议
 * 包含：一致性检测、动态校准幅度、问卷校准
 */
import { ALGORITHM_CONFIG } from '../config/algorithm.js'

/**
 * 两系统融合计算
 * @param {object} baziScore - 八字能量调性评分
 * @param {object} wuxingScore - 五行元素能量评分
 * @returns {{ rawScores: object, consistency: 'high'|'medium'|'low', calibrationMultiplier: number }}
 */
export function fuseThreeSystems(baziScore, wuxingScore, _wuyunScore) {
  const { weights, consistency } = ALGORITHM_CONFIG
  const dims = ['d1', 'd2', 'd3', 'd4', 'd5']

  // 1. 加权融合（仅两系统，五运六气不参与）
  const rawScores = {}
  for (const dim of dims) {
    rawScores[dim] =
      (baziScore[dim] || 50) * weights.bazi +
      (wuxingScore[dim] || 50) * weights.wuxing
  }

  // 2. Z-Score 标准化：将 5 个维度分数自然拉开，均值≈50，标准差≈16.67
  //    消除系数带来的偏差，保证分数分布反映真实差异
  const values = dims.map(d => rawScores[d])
  const mean = values.reduce((a, b) => a + b, 0) / values.length
  const std = Math.sqrt(values.reduce((sq, v) => sq + (v - mean) ** 2, 0) / values.length) || 1
  for (const dim of dims) {
    rawScores[dim] = Math.min(100, Math.max(0, Math.round(50 + ((rawScores[dim] - mean) / std) * 16.67)))
  }

  // 3. 一致性检测（两系统）
  const consistencyLevel = detectConsistency(baziScore, wuxingScore)

  // 4. 校准幅度
  const calibrationMultiplier = consistency[consistencyLevel]?.multiplier || 0.8

  return {
    rawScores,
    consistency: consistencyLevel,
    calibrationMultiplier
  }
}

/**
 * 检测两系统一致性
 * 规则：对每个维度检查两者是否同向（≥55 偏高、≤45 偏低）
 * @returns {'high'|'medium'|'low'}
 */
function detectConsistency(baziScore, wuxingScore) {
  const dims = ['d1', 'd2', 'd3', 'd4', 'd5']
  let sameCount = 0

  for (const dim of dims) {
    const a = classifyScore(baziScore[dim])
    const b = classifyScore(wuxingScore[dim])

    if (a === b && a !== 0) sameCount++
  }

  if (sameCount >= 4) return 'high'
  if (sameCount >= 2) return 'medium'
  return 'low'
}

function classifyScore(score) {
  const s = score || 50
  if (s >= 55) return 1
  if (s <= 45) return -1
  return 0
}

/**
 * 应用问卷校准值
 */
export function applyQuizCalibration(rawScores, quizCalibration, calibrationMultiplier = 0.8) {
  const { calibrationLimit } = ALGORITHM_CONFIG
  const dims = ['d1', 'd2', 'd3', 'd4', 'd5']
  const finalScores = {}

  for (const dim of dims) {
    let cal = (quizCalibration[dim] || 0) * calibrationMultiplier
    cal = Math.max(calibrationLimit.min, Math.min(calibrationLimit.max, cal))
    const raw = rawScores[dim] || 50
    finalScores[dim] = Math.min(100, Math.max(0, raw + cal))
  }

  return finalScores
}
