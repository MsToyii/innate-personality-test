/**
 * ⑧ 配置统一导出 + 加载校验
 * ===========================
 */

// 统一导出
export { DIMENSIONS, DIMENSION_WEIGHTS } from './dimensions.js'
export { PERSONALITY_TYPES, HIDDEN_TYPES } from './types.js'
export { QUESTIONS, QUIZ_CONFIG } from './questions.js'
export { ALGORITHM_CONFIG } from './algorithm.js'
export { UI_WORDING } from './wording.js'
export { WUXING_PRODUCT_MAP, PERSONALITY_PRODUCT_MAP, PRODUCTS } from './products.js'
export { POSTER_CONFIG } from './poster.js'
export { WUYUN_WELLNESS, LIUQI_WELLNESS } from './wellness.js'

/**
 * 启动时校验配置文件完整性
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateConfig() {
  const errors = []

  // 动态导入避免循环引用
  const { PERSONALITY_TYPES } = require('./types.js') || {}
  const { QUESTIONS, QUIZ_CONFIG } = require('./questions.js') || {}
  const { DIMENSIONS } = require('./dimensions.js') || {}

  if (PERSONALITY_TYPES && PERSONALITY_TYPES.length < 12) {
    errors.push(`人格类型不足：期望 ≥12，实际 ${PERSONALITY_TYPES.length}`)
  }

  if (QUESTIONS && QUIZ_CONFIG && QUESTIONS.length !== QUIZ_CONFIG.totalQuestions) {
    errors.push(
      `题目数量不匹配：配置声称 ${QUIZ_CONFIG.totalQuestions} 题，实际 ${QUESTIONS.length} 题`
    )
  }

  if (DIMENSIONS) {
    for (const type of (PERSONALITY_TYPES || [])) {
      if (type.template.length !== DIMENSIONS.length) {
        errors.push(
          `类型「${type.name}」的模板向量维度(${type.template.length})与维度定义(${DIMENSIONS.length})不一致`
        )
      }
    }
  }

  if (errors.length > 0) {
    console.error('[Config 校验失败]', errors)
    return { valid: false, errors }
  }

  console.log('[Config 校验通过]')
  return { valid: true, errors: [] }
}
