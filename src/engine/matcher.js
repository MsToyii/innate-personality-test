/**
 * 类型匹配引擎
 * =============
 * 使用加权曼哈顿距离匹配 12 种人格类型
 * 包含 Top2 显示、隐藏款触发检测
 */
import { PERSONALITY_TYPES, HIDDEN_TYPES } from '../config/types.js'
import { DIMENSION_WEIGHTS } from '../config/dimensions.js'
import { ALGORITHM_CONFIG } from '../config/algorithm.js'

/**
 * 匹配用户五维向量到最接近的人格类型
 * @param {{ d1: number, d2: number, d3: number, d4: number, d5: number }} userVector
 * @param {{ d1, d2, d3, d4, d5 }|null} preQuizVector - 问卷前向量（用于检测翻转）
 * @returns {{
 *   primaryType: object,
 *   secondaryType: object|null,
 *   hiddenType: object|null,
 *   allDistances: Array<{type: object, distance: number}>
 * }}
 */
export function matchType(userVector, preQuizVector = null) {
  const userVals = [
    userVector.d1, userVector.d2, userVector.d3, userVector.d4, userVector.d5
  ]

  // 1. 隐藏款检测（优先）
  const hiddenType = detectHidden(userVals, preQuizVector, userVector)

  // 2. 计算到所有类型的加权曼哈顿距离
  const distances = PERSONALITY_TYPES.map((type) => ({
    type,
    distance: weightedManhattan(userVals, type.template, DIMENSION_WEIGHTS)
  }))

  // 按距离升序排列
  distances.sort((a, b) => a.distance - b.distance)

  const best = distances[0]
  const second = distances[1]

  // 3. 检查是否超出阈值
  let primaryType
  if (best.distance > ALGORITHM_CONFIG.matchThreshold) {
    // 归入兜底类型（T11 人设自由）
    primaryType = PERSONALITY_TYPES.find(t => t.id === 't11') || best.type
  } else {
    primaryType = best.type
  }

  // 4. Top2 显示（第二匹配类型在阈值内才显示）
  let secondaryType = null
  if (
    second &&
    second.distance <= ALGORITHM_CONFIG.top2Threshold &&
    second.type.id !== primaryType.id
  ) {
    secondaryType = second.type
  }

  return {
    primaryType,
    secondaryType,
    hiddenType,
    allDistances: distances
  }
}

/**
 * 加权曼哈顿距离
 * @param {number[]} a - 用户向量
 * @param {number[]} b - 模板向量
 * @param {number[]} weights - 维度权重
 * @returns {number}
 */
function weightedManhattan(a, b, weights) {
  let distance = 0
  for (let i = 0; i < a.length; i++) {
    distance += weights[i] * Math.abs(a[i] - b[i])
  }
  return distance
}

/**
 * 隐藏款检测
 */
function detectHidden(userVals, preQuizVector, finalVector) {
  // 极值型：单维度 ≥95
  const extremeIdx = userVals.findIndex(
    v => v >= ALGORITHM_CONFIG.hidden.extremeThreshold
  )
  if (extremeIdx >= 0) {
    return HIDDEN_TYPES.find(t => t.trigger === 'extreme')
  }

  // 中和型：所有维度标准差 <8
  const mean = userVals.reduce((a, b) => a + b, 0) / userVals.length
  const variance = userVals.reduce((sum, v) => sum + (v - mean) ** 2, 0) / userVals.length
  const std = Math.sqrt(variance)
  if (std < ALGORITHM_CONFIG.hidden.balanceStdMax) {
    return HIDDEN_TYPES.find(t => t.trigger === 'balanced')
  }

  // 矛盾型：问卷前后类型发生翻转
  if (preQuizVector) {
    const preVals = [
      preQuizVector.d1, preQuizVector.d2, preQuizVector.d3,
      preQuizVector.d4, preQuizVector.d5
    ]
    const preBest = PERSONALITY_TYPES.reduce((best, t) => {
      const d = weightedManhattan(preVals, t.template, DIMENSION_WEIGHTS)
      return d < best.dist ? { type: t, dist: d } : best
    }, { type: null, dist: Infinity })

    const postBest = PERSONALITY_TYPES.reduce((best, t) => {
      const d = weightedManhattan(userVals, t.template, DIMENSION_WEIGHTS)
      return d < best.dist ? { type: t, dist: d } : best
    }, { type: null, dist: Infinity })

    if (preBest.type && postBest.type && preBest.type.id !== postBest.type.id) {
      return HIDDEN_TYPES.find(t => t.trigger === 'flipped')
    }
  }

  return null
}
