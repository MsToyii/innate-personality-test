<template>
  <div class="result-page min-h-screen flex flex-col items-center px-4 sm:px-6 md:px-8 py-6 w-full" style="background: var(--color-bg);">
    <div class="w-full max-w-5xl">

      <!-- ===== 未计算兜底 ===== -->
      <div v-if="!state.isCalculated" class="flex flex-col items-center justify-center py-20">
        <p class="text-sm mb-4" style="color: var(--color-text-dim);">还没有出生数据</p>
        <button class="btn-primary" @click="$router.push('/birth')">去填写出生信息</button>
      </div>

      <!-- ===== 主内容 ===== -->
      <template v-if="state.isCalculated">

        <!-- ===== ① 人格标签 + 一句话梗概 ===== -->
        <div class="text-center mb-6">
          <div class="text-5xl mb-3 relative inline-block">
            <span :style="{ filter: 'drop-shadow(0 0 15px rgba(0,212,255,0.3))' }">
              {{ displayType?.emoji || '☯️' }}
            </span>
          </div>
          <p class="text-xs mb-2 tracking-widest" style="color: var(--color-text-dim);">
            {{ wording.result.title }}
          </p>
          <h1 class="text-3xl font-bold glow-text" style="color: var(--color-primary);">
            {{ displayType?.name || '未知' }}
          </h1>
          <p v-if="state.hiddenType" class="text-xs mt-2 px-3 py-1 inline-block rounded-full"
            style="background: rgba(124,58,237,0.15); color: var(--color-accent); border: 1px solid rgba(124,58,237,0.3);">
            ✨ 隐藏款人格
          </p>
          <div class="mt-4 p-4 rounded-2xl text-center"
            style="background: var(--color-surface); border: 1px solid var(--color-border);">
            <p class="text-lg font-medium leading-relaxed" style="color: var(--color-text);">
              "{{ displayType?.tagline || '' }}"
            </p>
          </div>
        </div>

        <!-- ===== ② 双模式选择器 ===== -->
        <div class="mode-selector mb-6">
          <div class="mode-buttons">
            <button :class="['mode-btn', { active: state.klineMode === 'local' }]"
              @click="switchToLocal">
              <span class="mode-icon">🖥</span>
              <span class="mode-label">本地测算</span>
              <span class="mode-desc">即时出结果</span>
            </button>
            <button :class="['mode-btn', { active: state.klineMode === 'ai', loading: state.klineLoading }]"
              @click="switchToAI">
              <span class="mode-icon">🤖</span>
              <span class="mode-label">AI 深度测算</span>
              <span class="mode-desc">DeepSeek 驱动</span>
              <span v-if="state.klineLoading" class="mode-spinner"></span>
            </button>
          </div>
          <transition name="toast-slide">
            <div v-if="showAIFailToast" class="ai-fail-toast">
              🤖 AI 繁忙，已启用本地算法
              <button class="toast-close" @click="showAIFailToast = false">✕</button>
            </div>
          </transition>
        </div>

        <!-- ===== ③ K 线模块（第一屏核心可视化） ===== -->

        <!-- AI 完成提示 -->
        <transition name="toast-slide">
          <div v-if="showScrollHint" class="scroll-hint">
            <span class="scroll-hint-icon">✨</span>
            <span>AI 测算完成！<strong>下滑</strong>查看能量曲线与详细解读</span>
            <span class="scroll-hint-arrow">↓</span>
          </div>
        </transition>

        <!-- 加载中 -->
        <div v-if="state.klineLoading" class="kline-loading">
          <div class="spinner-sm"></div>
          <span>🤖 AI 正在计算你的能量曲线...</span>
        </div>

        <!-- K 线图 + 流年表 + AI 分析 -->
        <template v-if="state.klineData">
          <div class="mb-6">
            <LifeKLineChart
              :data="state.klineData.chartData"
              :peakYear="state.klineData.peakYear"
              :dayunList="state.klineData.dayunList"
            />
          </div>
          <div class="mb-6">
            <YearDetailTable
              :data="state.klineData.chartData"
              :dayunList="state.klineData.dayunList"
              @hover="onTableHover"
              @select="onTableSelect"
            />
          </div>
          <div v-if="state.klineMode === 'ai' && state.klineData.analysis" class="mb-6">
            <div class="mb-4 flex items-center gap-2">
              <span class="w-1 h-5 bg-gradient-to-b from-cyan-400 to-purple-500 rounded-full"></span>
              <h3 class="text-lg font-bold" style="color: var(--color-text);">AI 多维解读</h3>
              <span class="text-xs px-2 py-0.5 rounded-full"
                style="background: rgba(0,212,255,0.1); color: var(--color-primary);">
                DeepSeek
              </span>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div class="result-card" v-if="aiAnalysis.career">
                <div class="flex items-center gap-2 mb-2" style="color: var(--color-primary);">
                  <span>💼</span>
                  <span class="font-semibold text-sm">事业时机</span>
                  <span class="ml-auto text-xs font-mono">{{ aiAnalysis.career.score }}/10</span>
                </div>
                <p class="text-sm" style="color: var(--color-text-light);">{{ aiAnalysis.career.text }}</p>
              </div>
              <div class="result-card" v-if="aiAnalysis.wealth">
                <div class="flex items-center gap-2 mb-2" style="color: var(--color-gold);">
                  <span>💰</span>
                  <span class="font-semibold text-sm">财富周期</span>
                  <span class="ml-auto text-xs font-mono">{{ aiAnalysis.wealth.score }}/10</span>
                </div>
                <p class="text-sm" style="color: var(--color-text-light);">{{ aiAnalysis.wealth.text }}</p>
              </div>
              <div class="result-card" v-if="aiAnalysis.emotion">
                <div class="flex items-center gap-2 mb-2" style="color: #F87171;">
                  <span>💕</span>
                  <span class="font-semibold text-sm">情感节奏</span>
                  <span class="ml-auto text-xs font-mono">{{ aiAnalysis.emotion.score }}/10</span>
                </div>
                <p class="text-sm" style="color: var(--color-text-light);">{{ aiAnalysis.emotion.text }}</p>
              </div>
              <div class="result-card" v-if="aiAnalysis.health">
                <div class="flex items-center gap-2 mb-2" style="color: #4ADE80;">
                  <span>🏃</span>
                  <span class="font-semibold text-sm">健康提示</span>
                  <span class="ml-auto text-xs font-mono">{{ aiAnalysis.health.score }}/10</span>
                </div>
                <p class="text-sm" style="color: var(--color-text-light);">{{ aiAnalysis.health.text }}</p>
              </div>
            </div>
            <div v-if="aiAnalysis.style" class="mt-4 p-4 rounded-xl text-center text-sm"
              style="background: linear-gradient(135deg, rgba(0,212,255,0.06), rgba(124,58,237,0.06)); border: 1px solid rgba(0,212,255,0.15);">
              <span style="color: var(--color-text-dim);">✨ 能量风格：</span>
              <span class="font-semibold" style="color: var(--color-primary);">{{ aiAnalysis.style }}</span>
            </div>
          </div>
        </template>

        <!-- ===== ④ 分割线 + 五维雷达图 ===== -->
        <div class="tech-divider"></div>

        <div class="mb-6" v-if="displayScores">
          <RadarChart :scores="displayScores" />
        </div>

        <!-- ===== ⑤ 五维解读引导 ===== -->
        <div class="mb-6 result-card">
          <h3 class="result-card-title" style="color: var(--color-primary);">📊 五个维度的解读</h3>
          <div class="space-y-3 mt-3">
            <div v-for="dim in dimensionGuide" :key="dim.id"
              class="flex items-start gap-3 p-2.5 rounded-xl"
              :style="{ background: dim.isHigh ? 'rgba(0,212,255,0.06)' : dim.isLow ? 'rgba(124,58,237,0.06)' : 'rgba(255,255,255,0.03)' }">
              <span class="text-lg flex-shrink-0">{{ dim.emoji }}</span>
              <div class="flex-1 min-w-0">
                <div class="flex items-center gap-2 mb-0.5">
                  <span class="text-sm font-semibold" style="color: var(--color-text);">{{ dim.label }}</span>
                  <span class="text-xs px-1.5 py-0.5 rounded" :style="levelStyle(dim.score)">{{ dim.score }} · {{ levelLabel(dim.score) }}</span>
                </div>
                <p class="text-xs leading-relaxed" style="color: var(--color-text-light);">{{ dim.levelDesc }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- ===== ⑥ 四柱性格时间线（替换原人格解读） ===== -->
        <div class="mb-6" v-if="personalityTimeline && personalityTimeline.length >= 4">
          <div class="flex items-center gap-2 mb-4">
            <span class="w-1 h-5 bg-gradient-to-b from-cyan-400 to-purple-500 rounded-full"></span>
            <h3 class="text-lg font-bold" style="color: var(--color-text);">人生四个阶段的你</h3>
          </div>
          <div class="timeline-stages">
            <div v-for="(stage, i) in personalityTimeline" :key="i"
              :class="['timeline-card', { active: stage.emoji }]">
              <div class="timeline-node">
                <div class="timeline-dot"></div>
                <div v-if="i < personalityTimeline.length - 1" class="timeline-line"></div>
              </div>
              <div class="timeline-content">
                <div class="flex items-center gap-2 mb-2">
                  <span class="text-xl">{{ stage.emoji || '✨' }}</span>
                  <h4 class="text-base font-bold" style="color: var(--color-primary);">{{ stage.label }}</h4>
                </div>
                <p class="text-sm leading-relaxed" style="color: var(--color-text-light); white-space: pre-line;">
                  {{ stage.desc }}
                </p>
              </div>
            </div>
          </div>
        </div>

        <!-- ===== ⑦ 能量档案（默认展开） ===== -->
        <div class="mb-6">
          <div class="flex items-center gap-2 mb-3 cursor-pointer select-none" @click="showDetails = !showDetails">
            <h3 class="text-base font-bold" style="color: var(--color-text);">📦 能量档案</h3>
            <span class="text-xs" style="color: var(--color-text-dim);">
              {{ showDetails ? '收起 ▲' : '展开 ▼' }}
            </span>
          </div>
          <div v-if="showDetails" class="space-y-3">
            <div v-if="state.baziResult" class="result-card">
              <h4 class="text-sm font-semibold mb-3" style="color: var(--color-primary-dim);">🏛️ 你的能量调性</h4>
              <div class="grid grid-cols-4 gap-2 text-center">
                <div v-for="p in pillars" :key="p.name" class="pillar-item">
                  <div class="text-xs mb-1" style="color: var(--color-text-dim);">{{ p.name }}</div>
                  <div class="text-lg font-bold" style="color: var(--color-primary);">{{ p.full }}</div>
                  <div class="text-xs mt-1" style="color: var(--color-text-dim);">{{ p.stem }}{{ p.branch }}</div>
                </div>
              </div>
              <div class="mt-3 pt-3 border-t text-center text-xs"
                style="border-color: var(--color-border); color: var(--color-text-dim);">
                主星：<b style="color: var(--color-text);">{{ state.baziResult.dayMaster }}</b>
              </div>
            </div>
            <div v-if="dominantWuxing" class="result-card">
              <h4 class="text-sm font-semibold mb-3" style="color: var(--color-gold);">🔥 元素能量</h4>
              <div class="space-y-2">
                <div v-for="el in wuxingList" :key="el.name" class="flex items-center gap-3">
                  <span class="text-sm w-8">{{ el.label }}</span>
                  <div class="flex-1 h-4 rounded-full overflow-hidden" style="background: rgba(255,255,255,0.06);">
                    <div class="h-full rounded-full transition-all duration-700" :style="{ width: el.pct + '%', background: el.color }"/>
                  </div>
                  <span class="text-xs w-5 text-right font-medium" style="color: var(--color-text-dim);">{{ el.count }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- ===== ⑧ 天时养生指南 ===== -->
        <div class="mb-6" v-if="wuyunWellness || liuqiWellness">
          <div class="result-card" style="border-left: 3px solid var(--wuxing-wood);">
            <h3 class="result-card-title" style="color: var(--wuxing-wood);">🌿 {{ wording.result.sections.wellness }}</h3>
            <div v-if="wuyunWellness" class="mt-3">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style="background: rgba(34,197,94,0.12); color: #4ADE80;">
                  五运 · {{ wuyunWellness.name }}
                </span>
              </div>
              <p class="text-sm leading-relaxed" style="color: var(--color-text-light);">{{ wuyunWellness.insight }}</p>
              <ul class="mt-2 space-y-1.5">
                <li v-for="(tip, i) in wuyunWellness.tips" :key="i"
                  class="text-sm flex items-start gap-2" style="color: var(--color-text-dim);">
                  <span style="color: var(--wuxing-wood);">✦</span>
                  <span>{{ tip }}</span>
                </li>
              </ul>
              <p v-if="wuyunWellness.wuxingAdvice" class="mt-2 text-sm px-3 py-2 rounded-lg"
                style="background: rgba(34,197,94,0.05); color: var(--color-text-light); border: 1px solid rgba(34,197,94,0.1);">
                🌱 {{ wuyunWellness.wuxingAdvice }}
              </p>
            </div>
            <div v-if="liuqiWellness" class="mt-4 pt-3" style="border-top: 1px dashed var(--color-border);">
              <div class="flex items-center gap-2 mb-2">
                <span class="text-xs font-semibold px-2 py-0.5 rounded-full"
                  style="background: rgba(56,189,248,0.12); color: #38BDF8;">
                  六气 · {{ liuqiWellness.name }}
                </span>
              </div>
              <p class="text-sm leading-relaxed" style="color: var(--color-text-light);">{{ liuqiWellness.insight }}</p>
              <p class="mt-2 text-sm px-3 py-2 rounded-lg" style="background: rgba(56,189,248,0.05); color: var(--color-text-light); border: 1px solid rgba(56,189,248,0.1);">
                💡 {{ liuqiWellness.tips }}
              </p>
            </div>
          </div>
        </div>

        <!-- ===== ⑨ Top2 提示 + 操作按钮 + 反馈 ===== -->
        <div v-if="state.secondaryType" class="mb-6 p-4 rounded-xl text-center text-sm"
          style="background: var(--color-surface); border: 1px dashed var(--color-border); color: var(--color-text-dim);">
          {{ wording.result.top2Hint(state.secondaryType.name) }}
        </div>
        <div class="space-y-3 mb-8">
          <button class="btn-primary w-full" @click="handleShare">
            📤 {{ wording.result.shareBtn }}
          </button>
          <button class="btn-outline w-full" @click="handleRetake">
            ↩ {{ wording.result.retakeBtn }}
          </button>
        </div>
        <div class="mb-8 p-4 rounded-xl" style="background: var(--color-surface);">
          <p class="text-sm font-medium mb-3" style="color: var(--color-text);">{{ wording.feedback.question }}</p>
          <div class="space-y-2">
            <button v-for="opt in wording.feedback.options" :key="opt.value"
              :class="['feedback-btn', { selected: feedback === opt.value }]"
              @click="handleFeedback(opt.value)">
              {{ opt.text }}
            </button>
          </div>
          <p v-if="feedback" class="text-xs mt-3 text-center" style="color: var(--color-gold);">
            感谢反馈 ✨
          </p>
        </div>

      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { UI_WORDING, DIMENSIONS, WUYUN_WELLNESS, LIUQI_WELLNESS } from '@/config'
import { generatePersonalityTimeline } from '@/config/shishen_keywords.js'
import { usePersonality } from '@/composables/usePersonality.js'
import { saveFeedback } from '@/utils/analytics.js'
import RadarChart from '@/components/RadarChart.vue'
import LifeKLineChart from '@/components/LifeKLineChart.vue'
import YearDetailTable from '@/components/YearDetailTable.vue'

const router = useRouter()
const wording = UI_WORDING
const { state, displayType, displayScores, dominantWuxing, reset, requestAIKLine, computeLocalKLine } = usePersonality()

const feedback = ref('')
const showDetails = ref(true)
const showAIFailToast = ref(false)
const showScrollHint = ref(false)

// ===== 四柱性格时间线 =====
const personalityTimeline = computed(() => {
  return generatePersonalityTimeline(state.baziResult)
})

// ===== 自动生成本地 K 线 =====
onMounted(() => {
  if (!state.klineData && state.isCalculated) {
    computeLocalKLine()
  }
})

// ===== 模式切换 =====
function switchToLocal() {
  if (state.klineLoading) return
  if (!state.klineData || state.klineMode !== 'local') {
    computeLocalKLine()
  }
  state.klineMode = 'local'
}

async function switchToAI() {
  if (state.klineLoading) return

  // 已有缓存 → 直接展示 + 下滑提示（不浪费算力）
  if (state.klineMode === 'ai' && state.klineData) {
    showScrollHint.value = true
    setTimeout(() => { showScrollHint.value = false }, 5000)
    return
  }

  try {
    await requestAIKLine()
    showScrollHint.value = true
    setTimeout(() => { showScrollHint.value = false }, 5000)
  } catch (e) {
    showAIFailToast.value = true
    setTimeout(() => { showAIFailToast.value = false }, 4000)
  }
}

// ===== AI 分析数据 =====
const aiAnalysis = computed(() => state.klineData?.analysis || {})

// ===== 八字四柱 =====
const pillars = computed(() => {
  if (!state.baziResult?.fourPillars) return []
  const fp = state.baziResult.fourPillars
  return [
    { name: '年', ...fp.year },
    { name: '月', ...fp.month },
    { name: '日', ...fp.day },
    { name: '时', ...fp.hour }
  ]
})

// ===== 五行 =====
const wuxingNames = ['木', '火', '土', '金', '水']
const wuxingColors = {
  '木': 'var(--wuxing-wood)', '火': 'var(--wuxing-fire)', '土': 'var(--wuxing-earth)',
  '金': 'var(--wuxing-metal)', '水': 'var(--wuxing-water)'
}
const wuxingEmojiMap = { '木': '🌳', '火': '🔥', '土': '🏔️', '金': '⚜️', '水': '💧' }

const wuxingList = computed(() => {
  if (!state.baziResult?.wuxingCount) return []
  const counts = state.baziResult.wuxingCount
  const maxVal = Math.max(...Object.values(counts), 1)
  return wuxingNames.map(name => ({
    name,
    label: wuxingEmojiMap[name] || '●',
    count: counts[name] || 0,
    pct: Math.round(((counts[name] || 0) / maxVal) * 100),
    color: wuxingColors[name]
  }))
})

// ===== 天时养生 =====
const wuyunYearGan = computed(() => state.baziResult?.fourPillars?.year?.stem || '')
const wuyunYearZhi = computed(() => state.baziResult?.fourPillars?.year?.branch || '')
const wuyunWellness = computed(() => WUYUN_WELLNESS[wuyunYearGan.value] || null)
const liuqiWellness = computed(() => LIUQI_WELLNESS[wuyunYearZhi.value] || null)

// ===== 五维解读引导 =====
const dimensionGuide = computed(() => {
  return DIMENSIONS.map(dim => {
    const score = Math.round(displayScores.value?.[dim.id] || 50)
    let levelDesc, isHigh, isLow
    if (score >= 70) {
      levelDesc = dim.description.high; isHigh = true; isLow = false
    } else if (score <= 40) {
      levelDesc = dim.description.low; isHigh = false; isLow = true
    } else {
      levelDesc = dim.description.mid; isHigh = false; isLow = false
    }
    return { id: dim.id, label: dim.label, emoji: dim.emoji, score, levelDesc, isHigh, isLow }
  })
})

function levelLabel(score) {
  if (score >= 70) return '偏高'
  if (score <= 40) return '偏低'
  return '中等'
}

function levelStyle(score) {
  if (score >= 70) return { background: 'rgba(0,212,255,0.12)', color: 'var(--color-primary)' }
  if (score <= 40) return { background: 'rgba(124,58,237,0.12)', color: 'var(--color-accent)' }
  return { background: 'rgba(255,255,255,0.05)', color: 'var(--color-text-dim)' }
}

// ===== 交互 =====
function onTableHover(item) {
  // 可联动 K 线图高亮
}

function onTableSelect(age) {
  // 滚动到图表对应位置
}

function handleFeedback(value) {
  feedback.value = value
  saveFeedback('accuracy', value, {
    type: displayType.value?.name,
    scores: displayScores.value
  })
}

function handleShare() {
  const text = `${displayType.value?.emoji || ''} 我的先天人格是「${displayType.value?.name || '未知'}」！\n"${displayType.value?.tagline || ''}"\n\n测测你的 👉`
  if (navigator.share) {
    navigator.share({ title: '先天人格测试', text }).catch(() => {})
  } else {
    navigator.clipboard.writeText(text + window.location.origin).then(() => {
      alert('已复制分享文案到剪贴板！')
    }).catch(() => {})
  }
}

function handleRetake() {
  reset()
  router.push('/')
}
</script>

<style scoped>
/* ===== 模式选择器 ===== */
.mode-selector { position: relative; }
.mode-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.mode-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  cursor: pointer;
  transition: all 0.25s ease;
  position: relative;
}

.mode-btn:hover {
  border-color: var(--color-border-light);
}

.mode-btn.active {
  border-color: var(--color-primary);
  background: rgba(0, 212, 255, 0.06);
  box-shadow: 0 0 15px rgba(0, 212, 255, 0.08);
}

.mode-btn.loading {
  opacity: 0.7;
  pointer-events: none;
}

.mode-icon { font-size: 1.3rem; }
.mode-label { font-size: 0.85rem; font-weight: 600; color: var(--color-text); }
.mode-desc { font-size: 0.65rem; color: var(--color-text-dim); }

.mode-spinner {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 12px;
  height: 12px;
  border: 2px solid transparent;
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: sp 0.6s linear infinite;
}

@keyframes sp { to { transform: rotate(360deg); } }

/* ===== AI 失败 Toast ===== */
.ai-fail-toast {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 8px;
  padding: 10px 16px;
  border-radius: 10px;
  font-size: 0.8rem;
  background: rgba(245, 158, 11, 0.1);
  border: 1px solid rgba(245, 158, 11, 0.2);
  color: var(--color-gold);
}

.toast-close {
  background: none;
  border: none;
  color: var(--color-gold);
  cursor: pointer;
  font-size: 0.85rem;
  opacity: 0.6;
}

.toast-slide-enter-active,
.toast-slide-leave-active {
  transition: all 0.3s ease;
}
.toast-slide-enter-from,
.toast-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

/* ===== K 线加载 ===== */
.kline-loading {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 40px;
  color: var(--color-text-dim);
  font-size: 0.85rem;
}

.spinner-sm {
  width: 18px;
  height: 18px;
  border: 2px solid var(--color-border);
  border-top-color: var(--color-primary);
  border-radius: 50%;
  animation: sp 0.6s linear infinite;
}

/* ===== 四柱 ===== */
.pillar-item {
  padding: 10px 4px;
  background: rgba(255,255,255,0.03);
  border-radius: 10px;
  border: 1px solid var(--color-border);
}

/* ===== 反馈按钮 ===== */
.feedback-btn {
  display: block;
  width: 100%;
  padding: 12px 16px;
  background: var(--color-bg-alt);
  border: 1px solid var(--color-border);
  border-radius: 10px;
  font-size: 0.85rem;
  color: var(--color-text-light);
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: center;
}

.feedback-btn:hover {
  border-color: var(--color-primary);
  background: rgba(0, 212, 255, 0.05);
}

.feedback-btn.selected {
  border-color: var(--color-primary);
  background: rgba(0, 212, 255, 0.1);
  color: var(--color-primary);
  font-weight: 600;
}

/* ===== 四柱时间线 ===== */
.timeline-stages {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.timeline-card {
  display: flex;
  gap: 16px;
  position: relative;
  padding-bottom: 8px;
}

.timeline-node {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 20px;
  flex-shrink: 0;
  padding-top: 6px;
}

.timeline-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--color-primary);
  box-shadow: 0 0 10px var(--color-primary-glow);
  flex-shrink: 0;
  z-index: 1;
}

.timeline-line {
  width: 2px;
  flex: 1;
  background: linear-gradient(to bottom, var(--color-primary), transparent);
  min-height: 20px;
}

.timeline-content {
  flex: 1;
  padding: 12px 16px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  margin-bottom: 12px;
  transition: border-color 0.2s;
}

.timeline-content:hover {
  border-color: var(--color-primary);
}

/* ===== 滚动提示 ===== */
.scroll-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 14px 20px;
  margin-bottom: 20px;
  border-radius: 14px;
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.1), rgba(124, 58, 237, 0.08));
  border: 1px solid rgba(0, 212, 255, 0.2);
  color: var(--color-text);
  font-size: 0.9rem;
  animation: hintPulse 2s ease-in-out infinite;
}

.scroll-hint-icon { font-size: 1.2rem; }

.scroll-hint strong {
  color: var(--color-primary);
}

.scroll-hint-arrow {
  display: inline-block;
  font-size: 1.3rem;
  color: var(--color-primary);
  animation: arrowBounce 1.5s ease-in-out infinite;
}

@keyframes arrowBounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(6px); }
}

@keyframes hintPulse {
  0%, 100% { box-shadow: 0 0 10px rgba(0, 212, 255, 0.05); }
  50% { box-shadow: 0 0 25px rgba(0, 212, 255, 0.15); }
}

.toast-slide-enter-active,
.toast-slide-leave-active {
  transition: all 0.4s ease;
}
.toast-slide-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}
.toast-slide-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}
</style>
