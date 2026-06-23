/**
 * 用户反馈收集与分析
 * ===================
 * Phase 3+ 启用，用于收集准确度反馈和伪装效果验证
 * 所有数据存储在 localStorage，不上传
 */

const STORAGE_KEY = 'personality_feedback'

/**
 * 保存用户反馈
 * @param {string} type - 'accuracy' | 'camouflage'
 * @param {string} value
 * @param {object} meta - 附加信息
 */
export function saveFeedback(type, value, meta = {}) {
  try {
    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    existing.push({
      type,
      value,
      meta,
      timestamp: new Date().toISOString()
    })
    localStorage.setItem(STORAGE_KEY, JSON.stringify(existing.slice(-100))) // 只保留最近100条
    return true
  } catch {
    return false
  }
}

/**
 * 获取反馈统计
 */
export function getFeedbackStats() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    const accuracy = data.filter(d => d.type === 'accuracy')
    const accurate = accuracy.filter(d => d.value === 'accurate' || d.value === 'ok').length

    return {
      total: accuracy.length,
      accurateRate: accuracy.length > 0 ? (accurate / accuracy.length) * 100 : 0
    }
  } catch {
    return { total: 0, accurateRate: 0 }
  }
}

/**
 * 保存测试计数（用于首页社交证明）
 */
export function incrementTestCount() {
  try {
    const count = parseInt(localStorage.getItem('test_count') || '0', 10) + 1
    localStorage.setItem('test_count', String(count))
    return count
  } catch {
    return 0
  }
}

/**
 * 获取测试计数
 */
export function getTestCount() {
  try {
    return parseInt(localStorage.getItem('test_count') || '0', 10)
  } catch {
    return 0
  }
}
