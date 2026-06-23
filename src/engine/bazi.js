/**
 * 八字排盘引擎
 * ============
 * 封装 lunar-javascript 库，提取八字十神和五行数据
 * 所有计算在客户端完成，不上传任何数据
 */
import { Solar } from 'lunar-javascript'

/**
 * 十神权重系数（与实施文档一致）
 */
const SHISHEN_WEIGHT = {
  '正官': { d1: 1.0, d4: 1.0 },
  '七杀': { d1: 1.0, d5: 1.0 },
  '正印': { d2: 1.0, d4: 1.0 },
  '偏印': { d2: 0.8, d4: 0.8 },
  '食神': { d2: 1.0, d3: 1.0 },
  '伤官': { d2: 0.8, d3: 0.8 },
  '正财': { d5: 1.0, d1: 1.0 },
  '偏财': { d5: 0.8, d1: 0.8 },
  '比肩': { d3: 0.8, d5: 0.8 },
  '劫财': { d3: 0.6, d2: 0.6 }
}

/**
 * 天干 → 五行映射
 */
const GAN_WUXING = {
  '甲': '木', '乙': '木',
  '丙': '火', '丁': '火',
  '戊': '土', '己': '土',
  '庚': '金', '辛': '金',
  '壬': '水', '癸': '水'
}

/**
 * 地支 → 五行映射
 */
const ZHI_WUXING = {
  '寅': '木', '卯': '木',
  '巳': '火', '午': '火',
  '申': '金', '酉': '金',
  '亥': '水', '子': '水',
  '辰': '土', '戌': '土', '丑': '土', '未': '土'
}

/**
 * 时辰对应表
 */
const HOUR_TO_ZHI = [
  { zhi: '子', start: 23, end: 1 },
  { zhi: '丑', start: 1, end: 3 },
  { zhi: '寅', start: 3, end: 5 },
  { zhi: '卯', start: 5, end: 7 },
  { zhi: '辰', start: 7, end: 9 },
  { zhi: '巳', start: 9, end: 11 },
  { zhi: '午', start: 11, end: 13 },
  { zhi: '未', start: 13, end: 15 },
  { zhi: '申', start: 15, end: 17 },
  { zhi: '酉', start: 17, end: 19 },
  { zhi: '戌', start: 19, end: 21 },
  { zhi: '亥', start: 21, end: 23 }
]

/**
 * 根据公历出生信息排八字
 * @param {{ year: number, month: number, day: number, hour: number, gender: 'male'|'female' }} birth
 * @returns {{ fourPillars: object, dayMaster: string, shishen: object, wuxingCount: object }}
 */
export function calcBazi(birth) {
  const { year, month, day, hour, gender } = birth

  // 使用 lunar-javascript 排盘
  const solar = Solar.fromYmdHms(year, month, day, hour || 0, 0, 0)
  const lunar = solar.getLunar()
  const ec = lunar.getEightChar()

  // 提取四柱
  const fourPillars = {
    year: { stem: ec.getYearGan(), branch: ec.getYearZhi(), full: ec.getYear() },
    month: { stem: ec.getMonthGan(), branch: ec.getMonthZhi(), full: ec.getMonth() },
    day: { stem: ec.getDayGan(), branch: ec.getDayZhi(), full: ec.getDay() },
    hour: { stem: ec.getTimeGan(), branch: ec.getTimeZhi(), full: ec.getTime() }
  }

  const dayMaster = ec.getDayGan()

  // 提取十神
  const shishen = {
    year: { gan: ec.getYearShiShenGan(), zhi: parseZhiShiShen(ec.getYearShiShenZhi()) },
    month: { gan: ec.getMonthShiShenGan(), zhi: parseZhiShiShen(ec.getMonthShiShenZhi()) },
    day: { gan: ec.getDayShiShenGan(), zhi: parseZhiShiShen(ec.getDayShiShenZhi()) },
    hour: { gan: ec.getTimeShiShenGan(), zhi: parseZhiShiShen(ec.getTimeShiShenZhi()) }
  }

  // 统计五行
  const wuxingCount = countWuxing(fourPillars)

  return {
    fourPillars,
    dayMaster,
    shishen,
    wuxingCount,
    gender
  }
}

/**
 * 解析地支十神（可能包含多个，如 "七杀,偏印,偏财"）
 * @param {string|string[]} raw
 * @returns {string[]}
 */
function parseZhiShiShen(raw) {
  if (Array.isArray(raw)) return raw.filter(Boolean)
  if (typeof raw === 'string') return raw.split(',').map(s => s.trim()).filter(Boolean)
  return []
}

/**
 * 统计八字五行出现次数（月支 ×2 加权）
 * @param {object} fourPillars
 * @returns {{ '木': number, '火': number, '土': number, '金': number, '水': number }}
 */
function countWuxing(fourPillars) {
  const counts = { '木': 0, '火': 0, '土': 0, '金': 0, '水': 0 }

  for (const [pillar, { stem, branch }] of Object.entries(fourPillars)) {
    // 天干计数
    const stemElement = GAN_WUXING[stem]
    if (stemElement) counts[stemElement]++

    // 地支计数（月支 ×2 加权）
    const branchElement = ZHI_WUXING[branch]
    if (branchElement) {
      counts[branchElement] += (pillar === 'month' ? 2 : 1)
    }
  }

  return counts
}

/**
 * 根据八字十神计算各维度贡献分
 * @param {object} shishen - 十神分布
 * @returns {{ d1: number, d2: number, d3: number, d4: number, d5: number }}
 */
export function calcBaziScore(shishen) {
  const rawScores = { d1: 0, d2: 0, d3: 0, d4: 0, d5: 0 }

  // 收集所有十神（天干 + 地支）
  const allShiShen = []
  for (const pillar of ['year', 'month', 'day', 'hour']) {
    const gan = shishen[pillar].gan
    if (gan && gan !== '日主') {
      allShiShen.push(gan)
    }
    const zhiList = shishen[pillar].zhi
    if (Array.isArray(zhiList)) {
      allShiShen.push(...zhiList)
    }
  }

  // 按权重累加
  for (const ss of allShiShen) {
    const weight = SHISHEN_WEIGHT[ss]
    if (weight) {
      for (const [dim, w] of Object.entries(weight)) {
        rawScores[dim] += w
      }
    }
  }

  // 归一化到 0-100（固定分母，Z-Score 在 fusion.js 负责拉开差距）
  const maxPossible = 16
  const scores = {}
  for (const [dim, val] of Object.entries(rawScores)) {
    scores[dim] = Math.min(100, Math.max(0, Math.round((val / maxPossible) * 100)))
  }

  return scores
}

/**
 * 获取时辰对应地支
 * @param {number} hour - 0-23
 * @returns {string}
 */
export function getHourZhi(hour) {
  if (hour === undefined || hour === null) return '子'
  for (const hz of HOUR_TO_ZHI) {
    if (hz.start < hz.end) {
      if (hour >= hz.start && hour < hz.end) return hz.zhi
    } else {
      if (hour >= hz.start || hour < hz.end) return hz.zhi
    }
  }
  return '子'
}
