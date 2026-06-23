<template>
  <div class="kline-chart-wrapper" ref="wrapperRef">
    <!-- 标题栏 -->
    <div class="chart-header">
      <div class="chart-title">
        <span class="title-dot"></span>
        <span>人生能量曲线 · 流年走势</span>
        <span class="title-badge">{{ data.length }}年</span>
      </div>
      <div class="chart-legend">
        <span class="legend-item"><span class="dot up"></span>能量上升</span>
        <span class="legend-item"><span class="dot down"></span>能量调整</span>
        <span v-if="peakYear" class="legend-item peak">
          <span class="star">★</span>巅峰年份
        </span>
      </div>
    </div>

    <!-- Canvas 图表区域 -->
    <div class="canvas-container" ref="containerRef">
      <canvas ref="canvasRef" class="kline-canvas"></canvas>
      <!-- 加载中占位 -->
      <div v-if="!data || data.length === 0" class="chart-placeholder">
        <span>暂无数据</span>
      </div>
    </div>

    <!-- Tooltip -->
    <transition name="tooltip-fade">
      <div v-if="tooltipData" class="kline-tooltip" :style="tooltipStyle"
        @mouseenter="tooltipPinned = true" @mouseleave="tooltipPinned = false">
        <!-- 固定按钮 -->
        <button class="tooltip-pin" @click="tooltipPinned = !tooltipPinned" :title="tooltipPinned ? '取消固定' : '固定'">
          {{ tooltipPinned ? '📌' : '📍' }}
        </button>

        <div class="tooltip-header">
          <span class="tooltip-year">{{ tooltipData.year }} 年</span>
          <span class="tooltip-ganzhi">{{ tooltipData.ganZhi }}</span>
          <span class="tooltip-age">({{ tooltipData.age }}岁)</span>
          <span :class="['tooltip-trend', tooltipData.close >= tooltipData.open ? 'up' : 'down']">
            {{ tooltipData.close >= tooltipData.open ? '▲ 上升' : '▼ 调整' }}
          </span>
        </div>

        <div class="tooltip-dayun" v-if="tooltipData.daYun">
          大运：<span class="dayun-tag">{{ tooltipData.daYun }}</span>
        </div>

        <div class="tooltip-grid">
          <div class="tooltip-stat">
            <span class="stat-label">开盘</span>
            <span class="stat-value">{{ tooltipData.open }}</span>
          </div>
          <div class="tooltip-stat">
            <span class="stat-label">收盘</span>
            <span class="stat-value">{{ tooltipData.close }}</span>
          </div>
          <div class="tooltip-stat">
            <span class="stat-label">最高</span>
            <span class="stat-value high">{{ tooltipData.high }}</span>
          </div>
          <div class="tooltip-stat">
            <span class="stat-label">最低</span>
            <span class="stat-value low">{{ tooltipData.low }}</span>
          </div>
        </div>

        <div class="tooltip-reason">{{ tooltipData.reason }}</div>
      </div>
    </transition>

    <!-- 大运快速导航 -->
    <div class="dayun-nav" v-if="dayunList && dayunList.length > 0">
      <button v-for="d in dayunList" :key="d.daYun" class="dayun-chip"
        :class="{ active: hoveredDayun === d.daYun }"
        @click="scrollToAge(d.startAge)"
        @mouseenter="highlightDayun(d.daYun)"
        @mouseleave="highlightDayun(null)">
        {{ d.daYun }} <span class="dayun-score">{{ d.score }}</span>
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch, nextTick, computed } from 'vue'

const props = defineProps({
  data: { type: Array, default: () => [] },
  peakYear: { type: Object, default: null },
  dayunList: { type: Array, default: () => [] },
  width: { type: Number, default: 0 },
  height: { type: Number, default: 420 }
})

const canvasRef = ref(null)
const wrapperRef = ref(null)
const containerRef = ref(null)
const tooltipData = ref(null)
const tooltipStyle = ref({})
const tooltipPinned = ref(false)
const hoveredDayun = ref(null)

let animationId = null
let resizeObserver = null

// 图表边距
const MARGIN = { top: 10, right: 20, bottom: 35, left: 45 }
const CANDLE_WIDTH_RATIO = 0.6

// ===== 绘制主逻辑 =====
function draw() {
  const canvas = canvasRef.value
  const container = containerRef.value
  if (!canvas || !container || !props.data || props.data.length === 0) return

  const dpr = window.devicePixelRatio || 1
  const rect = container.getBoundingClientRect()
  const w = props.width || rect.width || 600
  const h = props.height

  canvas.width = w * dpr
  canvas.height = h * dpr
  canvas.style.width = w + 'px'
  canvas.style.height = h + 'px'

  const ctx = canvas.getContext('2d')
  ctx.scale(dpr, dpr)

  // 清除
  ctx.clearRect(0, 0, w, h)

  const chartW = w - MARGIN.left - MARGIN.right
  const chartH = h - MARGIN.top - MARGIN.bottom

  // 数据范围
  let maxScore = 100
  let minScore = 0
  for (const d of props.data) {
    if (d.high > maxScore) maxScore = d.high
    if (d.low < minScore) minScore = d.low
  }
  maxScore = Math.max(maxScore + 5, 100)
  minScore = Math.max(Math.min(minScore - 5, 0), -10)

  const dataLen = props.data.length
  const candleW = chartW / dataLen
  const candleBodyW = Math.max(candleW * CANDLE_WIDTH_RATIO, 2)

  // ===== 绘制网格 =====
  ctx.strokeStyle = 'rgba(255,255,255,0.04)'
  ctx.lineWidth = 1
  const gridLines = 5
  for (let i = 0; i <= gridLines; i++) {
    const y = MARGIN.top + (chartH / gridLines) * i
    ctx.beginPath()
    ctx.moveTo(MARGIN.left, y)
    ctx.lineTo(MARGIN.left + chartW, y)
    ctx.stroke()
  }

  // ===== Y 轴标签 =====
  ctx.fillStyle = 'rgba(136,136,170,0.6)'
  ctx.font = '10px sans-serif'
  ctx.textAlign = 'right'
  ctx.textBaseline = 'middle'
  for (let i = 0; i <= gridLines; i++) {
    const y = MARGIN.top + (chartH / gridLines) * i
    const val = Math.round(maxScore - (maxScore - minScore) * (i / gridLines))
    ctx.fillText(val.toString(), MARGIN.left - 8, y)
  }

  // ===== X 轴标签（每 10 年标一次） =====
  ctx.fillStyle = 'rgba(136,136,170,0.6)'
  ctx.font = '10px sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'top'
  const labelInterval = Math.max(1, Math.floor(10 / (chartW / dataLen / 10)))
  for (let i = 0; i < dataLen; i += labelInterval) {
    const d = props.data[i]
    if (!d) continue
    const x = MARGIN.left + (i / dataLen) * chartW
    ctx.fillText(d.age.toString(), x, MARGIN.top + chartH + 8)
  }
  // X 轴 label
  ctx.fillStyle = 'rgba(136,136,170,0.4)'
  ctx.font = '9px sans-serif'
  ctx.fillText('年龄', MARGIN.left + chartW - 2, MARGIN.top + chartH + 22)

  // ===== 大运分隔线 =====
  if (props.dayunList && props.dayunList.length > 0) {
    for (const d of props.dayunList) {
      const idx = props.data.findIndex(p => p.age === d.startAge)
      if (idx <= 0) continue
      const x = MARGIN.left + (idx / dataLen) * chartW

      ctx.strokeStyle = 'rgba(124,58,237,0.15)'
      ctx.lineWidth = 1
      ctx.setLineDash([3, 3])
      ctx.beginPath()
      ctx.moveTo(x, MARGIN.top)
      ctx.lineTo(x, MARGIN.top + chartH)
      ctx.stroke()
      ctx.setLineDash([])

      // 大运标签
      ctx.fillStyle = 'rgba(124,58,237,0.5)'
      ctx.font = '9px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.fillText(d.daYun, x, MARGIN.top - 2)
    }
  }

  // ===== 基线 (50 分) =====
  const baseY = yScale(50, minScore, maxScore, MARGIN.top, chartH)
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'
  ctx.lineWidth = 1
  ctx.setLineDash([4, 4])
  ctx.beginPath()
  ctx.moveTo(MARGIN.left, baseY)
  ctx.lineTo(MARGIN.left + chartW, baseY)
  ctx.stroke()
  ctx.setLineDash([])

  // ===== 绘制 K 线 =====
  for (let i = 0; i < dataLen; i++) {
    const d = props.data[i]
    const x = MARGIN.left + (i / dataLen) * chartW + candleW / 2

    const openY = yScale(d.open, minScore, maxScore, MARGIN.top, chartH)
    const closeY = yScale(d.close, minScore, maxScore, MARGIN.top, chartH)
    const highY = yScale(d.high, minScore, maxScore, MARGIN.top, chartH)
    const lowY = yScale(d.low, minScore, maxScore, MARGIN.top, chartH)

    const isUp = d.close >= d.open
    const color = isUp ? '#EF4444' : '#22C55E'
    const bodyTop = Math.min(openY, closeY)
    const bodyBottom = Math.max(openY, closeY)
    const bodyH = Math.max(bodyBottom - bodyTop, 2)

    // 高亮的大运
    if (hoveredDayun.value && d.daYun === hoveredDayun.value) {
      ctx.fillStyle = 'rgba(124,58,237,0.06)'
      ctx.fillRect(MARGIN.left + (i / dataLen) * chartW, MARGIN.top, candleW, chartH)
    }

    // 巅峰标注（红色五星）
    if (props.peakYear && d.age === props.peakYear.age) {
      ctx.fillStyle = '#EF4444'
      ctx.font = 'bold 11px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'bottom'
      ctx.fillText('★', x, highY - 10)
      ctx.fillStyle = 'rgba(239,68,68,0.08)'
      ctx.beginPath()
      ctx.arc(x, highY, 20, 0, Math.PI * 2)
      ctx.fill()
    }

    // 画影线（wick）
    ctx.strokeStyle = color
    ctx.lineWidth = 1
    ctx.beginPath()
    ctx.moveTo(x, highY)
    ctx.lineTo(x, lowY)
    ctx.stroke()

    // 画实体（body）
    ctx.fillStyle = isUp ? '#EF4444' : '#22C55E'
    const bodyX = x - candleBodyW / 2
    ctx.fillRect(bodyX, bodyTop, candleBodyW, bodyH)

    // 实体边框
    ctx.strokeStyle = isUp ? 'rgba(239,68,68,0.3)' : 'rgba(34,197,94,0.3)'
    ctx.lineWidth = 0.5
    ctx.strokeRect(bodyX, bodyTop, candleBodyW, bodyH)
  }
}

function yScale(val, min, max, top, height) {
  return top + height - ((val - min) / (max - min)) * height
}

// ===== Tooltip 交互 =====
function handleMouseMove(e) {
  if (tooltipPinned.value) return

  const canvas = canvasRef.value
  if (!canvas || !props.data.length) return

  const rect = canvas.getBoundingClientRect()
  const x = e.clientX - rect.left
  const y = e.clientY - rect.top
  const chartW = rect.width - MARGIN.left - MARGIN.right

  if (x < MARGIN.left || x > MARGIN.left + chartW || y < MARGIN.top || y > rect.height - MARGIN.bottom) {
    tooltipData.value = null
    return
  }

  const idx = Math.floor(((x - MARGIN.left) / chartW) * props.data.length)
  const clampedIdx = Math.max(0, Math.min(props.data.length - 1, idx))
  const d = props.data[clampedIdx]
  if (!d) { tooltipData.value = null; return }

  tooltipData.value = d

  // 计算 tooltip 位置
  const tooltipX = Math.min(x + 15, rect.width - 260)
  const tooltipY = Math.max(10, y - 120)
  tooltipStyle.value = {
    left: tooltipX + 'px',
    top: tooltipY + 'px'
  }

  draw()
}

function handleMouseLeave() {
  if (!tooltipPinned.value) {
    tooltipData.value = null
  }
  draw()
}

function scrollToAge(age) {
  const idx = props.data.findIndex(d => d.age === age)
  if (idx === -1) return
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  const chartW = rect.width - MARGIN.left - MARGIN.right
  const targetX = MARGIN.left + (idx / props.data.length) * chartW

  tooltipData.value = props.data[idx]
  tooltipPinned.value = true
  tooltipStyle.value = {
    left: Math.min(targetX + 15, rect.width - 260) + 'px',
    top: '10px'
  }
}

function highlightDayun(dayun) {
  hoveredDayun.value = dayun
  draw()
}

// ===== 响应式 =====
function handleResize() {
  if (animationId) cancelAnimationFrame(animationId)
  animationId = requestAnimationFrame(draw)
}

watch(() => props.data, () => {
  nextTick(handleResize)
}, { deep: true })

onMounted(() => {
  nextTick(() => {
    draw()
    resizeObserver = new ResizeObserver(handleResize)
    if (containerRef.value) resizeObserver.observe(containerRef.value)
  })
})

onUnmounted(() => {
  if (resizeObserver) resizeObserver.disconnect()
  if (animationId) cancelAnimationFrame(animationId)
})
</script>

<style scoped>
.kline-chart-wrapper {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  padding: 16px;
  position: relative;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
  flex-wrap: wrap;
  gap: 8px;
}

.chart-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  color: var(--color-text);
}

.title-dot {
  width: 4px;
  height: 16px;
  background: var(--color-primary);
  border-radius: 2px;
  box-shadow: 0 0 8px var(--color-primary-glow);
}

.title-badge {
  font-size: 0.7rem;
  padding: 2px 8px;
  border-radius: 99px;
  background: rgba(0, 212, 255, 0.1);
  color: var(--color-primary);
  font-weight: 500;
}

.chart-legend {
  display: flex;
  gap: 12px;
  font-size: 0.75rem;
  color: var(--color-text-dim);
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 2px;
}

.dot.up { background: #EF4444; }
.dot.down { background: #22C55E; }
.star { color: #EF4444; font-size: 0.85rem; }
.legend-item.peak { color: var(--color-down); }

.canvas-container {
  position: relative;
  width: 100%;
  height: v-bind('height + "px"');
  min-height: 300px;
}

.kline-canvas {
  width: 100% !important;
  height: 100% !important;
  display: block;
}

.chart-placeholder {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-dim);
  font-size: 0.9rem;
}

/* ===== Tooltip ===== */
.kline-tooltip {
  position: absolute;
  width: 250px;
  background: rgba(11, 11, 26, 0.95);
  border: 1px solid var(--color-border-light);
  border-radius: 12px;
  padding: 14px;
  backdrop-filter: blur(16px);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5);
  z-index: 100;
  pointer-events: auto;
}

.tooltip-pin {
  position: absolute;
  top: 6px;
  right: 6px;
  background: none;
  border: none;
  cursor: pointer;
  font-size: 0.8rem;
  padding: 2px;
  opacity: 0.6;
}

.tooltip-pin:hover { opacity: 1; }

.tooltip-header {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 8px;
}

.tooltip-year {
  font-size: 1rem;
  font-weight: 700;
  color: var(--color-text);
}

.tooltip-ganzhi {
  font-size: 0.75rem;
  color: var(--color-text-dim);
  font-weight: 500;
}

.tooltip-age {
  font-size: 0.75rem;
  color: var(--color-text-dim);
}

.tooltip-trend {
  font-size: 0.7rem;
  padding: 1px 6px;
  border-radius: 4px;
  font-weight: 600;
  margin-left: auto;
}

.tooltip-trend.up {
  background: rgba(34, 197, 94, 0.15);
  color: #22C55E;
}

.tooltip-trend.down {
  background: rgba(239, 68, 68, 0.15);
  color: #EF4444;
}

.tooltip-dayun {
  font-size: 0.75rem;
  color: var(--color-text-dim);
  margin-bottom: 10px;
}

.dayun-tag {
  color: var(--color-accent);
  font-weight: 600;
}

.tooltip-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
  margin-bottom: 10px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.03);
  border-radius: 8px;
}

.tooltip-stat {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
}

.stat-label {
  color: var(--color-text-dim);
}

.stat-value {
  color: var(--color-text);
  font-weight: 600;
  font-family: var(--font-mono);
}

.stat-value.high { color: #22C55E; }
.stat-value.low { color: #EF4444; }

.tooltip-reason {
  font-size: 0.8rem;
  color: var(--color-text-light);
  line-height: 1.5;
}

/* ===== Tooltip 过渡 ===== */
.tooltip-fade-enter-active,
.tooltip-fade-leave-active {
  transition: opacity 0.2s ease;
}
.tooltip-fade-enter-from,
.tooltip-fade-leave-to {
  opacity: 0;
}

/* ===== 大运导航 ===== */
.dayun-nav {
  display: flex;
  gap: 6px;
  margin-top: 12px;
  flex-wrap: wrap;
}

.dayun-chip {
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 0.7rem;
  background: rgba(124, 58, 237, 0.08);
  border: 1px solid transparent;
  color: var(--color-text-dim);
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 4px;
}

.dayun-chip:hover {
  border-color: rgba(124, 58, 237, 0.3);
  color: var(--color-accent);
  background: rgba(124, 58, 237, 0.12);
}

.dayun-chip.active {
  border-color: var(--color-accent);
  color: var(--color-accent);
  background: rgba(124, 58, 237, 0.15);
}

.dayun-score {
  font-family: var(--font-mono);
  opacity: 0.6;
}
</style>
