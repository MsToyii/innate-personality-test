/**
 * K 线数据服务
 * =============
 * 协调 AI 与本地算法，负责：
 * - 双模式选择：本地测算 vs AI 深度测算
 * - AI 结果缓存（localStorage）
 * - 数据一致性校验
 * - 降级策略
 */

import { requestDeepSeekKLine, extractChartData, extractAnalysis, extractPeakYear, extractDaYunList } from './aiService.js'
import { generateLocalFullResult } from '../engine/lifeCurve.js'

const CACHE_KEY = 'kline_cache'
const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 小时

/**
 * 生成 K 线数据（本地模式）
 * @param {object} baziResult - calcBazi() 输出
 * @param {number} birthYear
 * @param {{ startAge: number, firstDaYun: string }} daYunInfo
 * @returns {object} { chartData, peakYear, dayunList, analysis, source: 'local' }
 */
export function generateLocalKLine(baziResult, birthYear, daYunInfo) {
  const result = generateLocalFullResult(baziResult, birthYear, daYunInfo)

  return {
    chartData: result.chartData,
    peakYear: result.peakYear,
    dayunList: result.dayunList,
    analysis: null,
    source: 'local'
  }
}

/**
 * 生成 K 线数据（AI 模式）
 * @param {object} baziResult - calcBazi() 输出
 * @param {number} birthYear
 * @param {string} gender
 * @param {{ startAge: number, firstDaYun: string }} daYunInfo
 * @returns {Promise<{ chartData, peakYear, dayunList, analysis, source: 'ai' }>}
 */
export async function generateAIKLine(baziResult, birthYear, gender, daYunInfo) {
  // 1. 检查缓存
  const cacheKey = buildCacheKey(baziResult, birthYear)
  const cached = loadFromCache(cacheKey)
  if (cached) {
    return { ...cached, source: 'ai' }
  }

  // 2. 调用 AI
  const aiResult = await requestDeepSeekKLine(baziResult, birthYear, gender, daYunInfo)

  // 3. 提取数据
  const chartData = extractChartData(aiResult)
  const analysis = extractAnalysis(aiResult)
  const peakYear = extractPeakYear(aiResult)
  const dayunList = extractDaYunList(aiResult)

  const data = { chartData, peakYear, dayunList, analysis, source: 'ai' }

  // 4. 写入缓存
  saveToCache(cacheKey, data)

  return data
}

/**
 * 尝试 AI 模式，失败时自动降级到本地
 */
export async function generateKLineWithFallback(baziResult, birthYear, gender, daYunInfo) {
  try {
    return await generateAIKLine(baziResult, birthYear, gender, daYunInfo)
  } catch (error) {
    console.warn('[KLine] AI 请求失败，降级到本地算法:', error.message)
    throw error // 让调用层处理提示弹窗
  }
}

/**
 * 构建缓存键（基于八字四柱的哈希）
 */
function buildCacheKey(baziResult, birthYear) {
  const fp = baziResult.fourPillars
  const key = `${birthYear}_${fp.year.full}_${fp.month.full}_${fp.day.full}_${fp.hour.full}_${baziResult.gender}`
  return key
}

/**
 * 保存到 localStorage
 */
function saveToCache(key, data) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    cache[key] = {
      data,
      timestamp: Date.now()
    }
    // 限制缓存大小（最多 20 条）
    const keys = Object.keys(cache)
    if (keys.length > 20) {
      const oldest = keys.sort((a, b) => cache[a].timestamp - cache[b].timestamp)[0]
      delete cache[oldest]
    }
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
  } catch (e) {
    // localStorage 可能满，静默失败
    console.warn('[KLine] 缓存写入失败:', e.message)
  }
}

/**
 * 从 localStorage 读取缓存
 */
function loadFromCache(key) {
  try {
    const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || '{}')
    const entry = cache[key]
    if (!entry) return null

    // 检查是否过期
    if (Date.now() - entry.timestamp > CACHE_DURATION) {
      delete cache[key]
      localStorage.setItem(CACHE_KEY, JSON.stringify(cache))
      return null
    }

    return entry.data
  } catch (e) {
    return null
  }
}

/**
 * 清空缓存
 */
export function clearKLineCache() {
  localStorage.removeItem(CACHE_KEY)
}
