/**
 * 核心状态管理 composable
 * =======================
 * 管理从出生信息 → 排盘 → 融合 → 匹配 → 结果 → K线 的完整流程
 */
import { reactive, computed } from 'vue'
import { Solar } from 'lunar-javascript'
import { calcBazi, calcBaziScore } from '../engine/bazi.js'
import { calcWuxingScore } from '../engine/wuxing.js'
import { calcWuyunLiuqiScore } from '../engine/wuyunliuqi.js'
import { fuseThreeSystems, applyQuizCalibration } from '../engine/fusion.js'
import { matchType } from '../engine/matcher.js'
import { calcQuizCalibration } from '../utils/camouflage.js'
import { generateLocalKLine, generateKLineWithFallback } from '../services/klineService.js'

// 单例状态
const state = reactive({
  // 用户输入
  birth: {
    year: null,
    month: null,
    day: null,
    hour: 0,
    gender: 'male'
  },
  quizAnswers: {},

  // 计算中间结果
  baziResult: null,
  baziScore: null,
  wuxingScore: null,
  wuyunScore: null,
  preQuizScores: null,
  finalScores: null,

  // 匹配结果
  primaryType: null,
  secondaryType: null,
  hiddenType: null,
  allDistances: [],
  consistency: 'medium',

  // K 线数据
  klineData: null,       // { chartData, peakYear, dayunList, analysis, source }
  klineMode: 'local',    // 'local' | 'ai'
  klineLoading: false,
  klineError: null,

  // 流程状态
  step: 'home',
  isCalculated: false
})

/**
 * 设置出生信息并排盘
 */
function setBirth(birth) {
  state.birth = { ...state.birth, ...birth }

  // 执行排盘
  state.baziResult = calcBazi(state.birth)

  // 计算三系统评分
  state.baziScore = calcBaziScore(state.baziResult.shishen)
  state.wuxingScore = calcWuxingScore(state.baziResult.wuxingCount)
  state.wuyunScore = calcWuyunLiuqiScore(
    state.baziResult.fourPillars.year.stem,
    state.baziResult.fourPillars.year.branch
  )

  // 融合（无问卷 → 基础版）
  const fusion = fuseThreeSystems(
    state.baziScore, state.wuxingScore, state.wuyunScore
  )
  state.preQuizScores = fusion.rawScores
  state.consistency = fusion.consistency
  state.calibrationMultiplier = fusion.calibrationMultiplier

  // 无问卷匹配
  const result = matchType(state.preQuizScores, null)
  state.primaryType = result.primaryType
  state.secondaryType = result.secondaryType
  state.hiddenType = result.hiddenType
  state.allDistances = result.allDistances
  state.isCalculated = true
}

/**
 * 记录问卷答案并重新计算
 */
function submitQuiz(answers) {
  state.quizAnswers = { ...answers }

  const quizCal = calcQuizCalibration(answers)

  state.finalScores = applyQuizCalibration(
    state.preQuizScores,
    quizCal,
    state.calibrationMultiplier || 0.8
  )

  const result = matchType(state.finalScores, state.preQuizScores)
  state.primaryType = result.primaryType
  state.secondaryType = result.secondaryType
  state.hiddenType = result.hiddenType
  state.allDistances = result.allDistances
}

/**
 * 跳过问卷
 */
function skipQuiz() {
  state.quizAnswers = {}
  state.finalScores = state.preQuizScores
}

/**
 * 生成本地 K 线数据
 */
function computeLocalKLine() {
  if (!state.baziResult || !state.birth.year) return

  const daYunInfo = calcDaYunInfo()
  const result = generateLocalKLine(state.baziResult, state.birth.year, daYunInfo)
  state.klineData = result
  state.klineMode = 'local'
  state.klineError = null
  state.klineLoading = false
}

/**
 * 请求 AI K 线数据（失败时弹提示 + 降级到本地）
 */
async function requestAIKLine() {
  if (!state.baziResult || !state.birth.year) return

  state.klineLoading = true
  state.klineError = null

  try {
    const daYunInfo = calcDaYunInfo()
    const result = await generateKLineWithFallback(
      state.baziResult, state.birth.year, state.birth.gender, daYunInfo
    )
    state.klineData = result
    state.klineMode = 'ai'
  } catch (error) {
    state.klineError = error.message
    // 降级到本地
    const daYunInfo = calcDaYunInfo()
    const fallback = generateLocalKLine(state.baziResult, state.birth.year, daYunInfo)
    state.klineData = fallback
    state.klineMode = 'local'
    throw error // 让调用层处理弹窗
  } finally {
    state.klineLoading = false
  }
}

/**
 * 切换 K 线模式
 */
function switchKLineMode(mode) {
  if (mode === state.klineMode && state.klineData) return

  state.klineMode = mode

  if (mode === 'local') {
    computeLocalKLine()
  }
  // AI 模式由外部调用 requestAIKLine()
}

/**
 * 计算起运年龄（基于出生月到节气的天数 ÷ 3）
 * 阳男阴女顺排：从出生日到下一个节气(节)的天数 ÷ 3
 * 阴男阳女逆排：从上一个节气(节)到出生日的天数 ÷ 3
 */
function calcDaYunInfo() {
  const fp = state.baziResult?.fourPillars
  if (!fp) return { startAge: 8, firstDaYun: '甲子' }

  const yearGan = fp.year.stem
  const isYang = ['甲', '丙', '戊', '庚', '壬'].includes(yearGan)
  const gender = state.birth.gender

  // 顺排/逆排判定
  const isForward = (gender === 'male' && isYang) || (gender === 'female' && !isYang)

  // 用 lunar-javascript 计算真实起运年龄
  const { year, month, day, hour } = state.birth
  let startAge = 8 // 兜底

  try {
    const solar = Solar.fromYmdHms(year, month, day, hour || 0, 0, 0)
    const lunar = solar.getLunar()

    // 顺排 → 下一个节，逆排 → 上一个节
    const targetJie = isForward ? lunar.getNextJie() : lunar.getPrevJie()
    if (targetJie && targetJie.getSolar()) {
      const jieSolar = targetJie.getSolar()
      const dayDiff = isForward
        ? jieSolar.subtract(solar)   // 顺排：出生 → 下一个节
        : solar.subtract(jieSolar)   // 逆排：上一个节 → 出生

      // 天数 ÷ 3 = 起运岁数（向上取整，至少 1 岁）
      startAge = Math.max(1, Math.ceil(dayDiff / 3))
    }
  } catch (e) {
    console.warn('[DaYun] 节气计算失败，使用默认 8 岁:', e.message)
    startAge = 8
  }

  // 计算第一步大运
  const monthStemIdx = '甲乙丙丁戊己庚辛壬癸'.indexOf(fp.month.stem)
  const monthBranchIdx = '子丑寅卯辰巳午未申酉戌亥'.indexOf(fp.month.branch)

  if (monthStemIdx === -1 || monthBranchIdx === -1) return { startAge: 8, firstDaYun: '甲子' }

  const step = isForward ? 1 : -1
  const firstStem = '甲乙丙丁戊己庚辛壬癸'[(monthStemIdx + step + 10) % 10]
  const firstBranch = '子丑寅卯辰巳午未申酉戌亥'[(monthBranchIdx + step + 12) % 12]

  return {
    startAge,
    firstDaYun: firstStem + firstBranch
  }
}

// ===== 计算属性 =====

const displayType = computed(() => state.hiddenType || state.primaryType)

const displayScores = computed(() => state.finalScores || state.preQuizScores)

const dominantWuxing = computed(() => {
  if (!state.baziResult?.wuxingCount) return null
  const counts = state.baziResult.wuxingCount
  let maxEl = null, maxCount = 0
  let secondEl = null, secondCount = 0
  for (const [el, count] of Object.entries(counts)) {
    if (count > maxCount) {
      secondEl = maxEl; secondCount = maxCount
      maxCount = count; maxEl = el
    } else if (count > secondCount) {
      secondCount = count; secondEl = el
    }
  }
  return { element: maxEl, count: maxCount, second: secondEl, secondCount, all: counts }
})

const consistencyLabel = computed(() => {
  const map = { high: '两系统高度一致', medium: '两系统基本同向', low: '两系统存在差异' }
  return map[state.consistency] || ''
})

export function usePersonality() {
  return {
    state,
    setBirth,
    submitQuiz,
    skipQuiz,
    computeLocalKLine,
    requestAIKLine,
    switchKLineMode,
    displayType,
    displayScores,
    dominantWuxing,
    consistencyLabel,
    reset
  }
}

function reset() {
  state.birth = { year: null, month: null, day: null, hour: 0, gender: 'male' }
  state.quizAnswers = {}
  state.baziResult = null
  state.baziScore = null
  state.wuxingScore = null
  state.wuyunScore = null
  state.preQuizScores = null
  state.finalScores = null
  state.primaryType = null
  state.secondaryType = null
  state.hiddenType = null
  state.allDistances = []
  state.consistency = 'medium'
  state.klineData = null
  state.klineMode = 'local'
  state.klineLoading = false
  state.klineError = null
  state.step = 'home'
  state.isCalculated = false
}
