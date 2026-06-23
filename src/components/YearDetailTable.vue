<template>
  <div class="year-table-wrapper">
    <!-- 大运标签栏 -->
    <div class="dayun-tabs">
      <button v-for="dy in dayunList" :key="dy.daYun"
        :class="['dayun-tab', { active: activeDayun === dy.daYun }]"
        @click="selectDayun(dy.daYun)">
        <span class="dayun-name">{{ dy.daYun }}</span>
        <span class="dayun-range">{{ dy.startAge }}-{{ dy.endAge }}岁</span>
        <span class="dayun-avg">{{ dy.score }}分</span>
      </button>
    </div>

    <!-- 表格 -->
    <div class="table-container">
      <table class="year-table">
        <thead>
          <tr>
            <th class="col-age">年龄</th>
            <th class="col-year">流年</th>
            <th class="col-score">评分</th>
            <th class="col-trend">趋势</th>
            <th class="col-reason">批断</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in currentDayunData" :key="item.age"
            :class="['year-row', { up: item.close >= item.open, down: item.close < item.open }]"
            @mouseenter="$emit('hover', item)"
            @click="$emit('select', item.age)">
            <td class="col-age"><span class="age-num">{{ item.age }}</span></td>
            <td class="col-year">
              <span class="year-val">{{ item.year }}</span>
              <span class="ganzhi">{{ item.ganZhi }}</span>
            </td>
            <td class="col-score">
              <div class="score-bar-wrap">
                <div class="score-bar" :style="{ width: item.score + '%', background: scoreColor(item) }"></div>
              </div>
              <span class="score-val">{{ item.score }}</span>
            </td>
            <td class="col-trend">
              <span :class="['trend-icon', item.close >= item.open ? 'up' : 'down']">
                {{ item.close >= item.open ? '▲' : '▼' }}
              </span>
            </td>
            <td class="col-reason">{{ item.reason }}</td>
          </tr>
        </tbody>
      </table>

      <div v-if="currentDayunData.length === 0" class="empty-state">
        没有匹配的记录
      </div>
    </div>

    <!-- 底部统计 -->
    <div class="table-footer">
      <span class="footer-stat">当前大运：<span class="up">{{ currentDayunUp }}</span> 年上升 · <span class="down">{{ currentDayunDown }}</span> 年调整</span>
      <span class="footer-stat">平均分：<span class="avg">{{ currentDayunAvg }}</span></span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'

const props = defineProps({
  data: { type: Array, default: () => [] },
  dayunList: { type: Array, default: () => [] }
})

const emit = defineEmits(['hover', 'select'])

// 当前选中大运
const activeDayun = ref('')

// dayunList 变化时默认选中第一个
watch(() => props.dayunList, (list) => {
  if (list.length > 0 && !activeDayun.value) {
    activeDayun.value = list[0].daYun
  }
}, { immediate: true })

// 当前大运下的年份数据
const currentDayunData = computed(() => {
  if (!activeDayun.value) return []
  const dy = props.dayunList.find(d => d.daYun === activeDayun.value)
  if (!dy) return []
  return props.data.filter(d => d.age >= dy.startAge && d.age <= dy.endAge)
})

// 统计
const currentDayunUp = computed(() =>
  currentDayunData.value.filter(d => d.close >= d.open).length
)
const currentDayunDown = computed(() =>
  currentDayunData.value.filter(d => d.close < d.open).length
)
const currentDayunAvg = computed(() => {
  const data = currentDayunData.value
  if (!data.length) return 0
  return Math.round(data.reduce((s, d) => s + d.score, 0) / data.length)
})

function selectDayun(daYun) {
  activeDayun.value = daYun
}

function scoreColor(item) {
  const score = item.score
  if (score >= 80) return '#22C55E'
  if (score >= 65) return '#4ADE80'
  if (score >= 50) return '#FBBF24'
  if (score >= 35) return '#FB923C'
  return '#EF4444'
}
</script>

<style scoped>
.year-table-wrapper {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  overflow: hidden;
}

/* ===== 大运标签栏 ===== */
.dayun-tabs {
  display: flex;
  gap: 6px;
  padding: 12px 16px;
  overflow-x: auto;
  scrollbar-width: thin;
  border-bottom: 1px solid var(--color-border);
}

.dayun-tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1px;
  padding: 8px 14px;
  border-radius: 10px;
  border: 1px solid var(--color-border);
  background: var(--color-bg-alt);
  cursor: pointer;
  flex-shrink: 0;
  transition: all 0.2s ease;
  min-width: 64px;
}

.dayun-tab:hover {
  border-color: var(--color-primary);
  background: rgba(0, 212, 255, 0.05);
}

.dayun-tab.active {
  border-color: var(--color-primary);
  background: rgba(0, 212, 255, 0.1);
  box-shadow: 0 0 12px rgba(0, 212, 255, 0.08);
}

.dayun-name {
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--color-text);
  font-family: var(--font-mono);
}

.dayun-range {
  font-size: 0.6rem;
  color: var(--color-text-dim);
}

.dayun-avg {
  font-size: 0.6rem;
  padding: 1px 6px;
  border-radius: 4px;
  background: rgba(0, 212, 255, 0.08);
  color: var(--color-primary);
  font-weight: 600;
}

.dayun-tab.active .dayun-avg {
  background: rgba(0, 212, 255, 0.15);
}

/* ===== 表格 ===== */
.table-container {
  max-height: 400px;
  overflow-y: auto;
  scrollbar-width: thin;
}

.year-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.8rem;
}

.year-table thead {
  position: sticky;
  top: 0;
  z-index: 2;
}

.year-table th {
  padding: 10px 8px;
  text-align: left;
  font-weight: 600;
  color: var(--color-text-dim);
  background: var(--color-bg-alt);
  border-bottom: 1px solid var(--color-border);
  white-space: nowrap;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.year-table td {
  padding: 8px 8px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.03);
  transition: background 0.15s;
}

.year-row:hover {
  background: rgba(0, 212, 255, 0.03);
}

.year-row.up:hover { background: rgba(34, 197, 94, 0.04); }
.year-row.down:hover { background: rgba(239, 68, 68, 0.04); }

.col-age { width: 50px; }
.col-year { width: 110px; }
.col-score { width: 120px; }
.col-trend { width: 45px; }
.col-reason { min-width: 150px; }

.age-num {
  font-family: var(--font-mono);
  font-weight: 600;
  color: var(--color-text);
}

.year-val {
  font-weight: 600;
  color: var(--color-text);
  margin-right: 4px;
}

.ganzhi {
  font-size: 0.7rem;
  color: var(--color-text-dim);
}

.score-bar-wrap {
  display: inline-block;
  width: 50px;
  height: 4px;
  background: rgba(255, 255, 255, 0.06);
  border-radius: 2px;
  vertical-align: middle;
  margin-right: 6px;
  overflow: hidden;
}

.score-bar {
  height: 100%;
  border-radius: 2px;
  transition: width 0.3s;
}

.score-val {
  font-family: var(--font-mono);
  font-weight: 600;
  font-size: 0.75rem;
  vertical-align: middle;
}

.trend-icon {
  font-size: 0.8rem;
}

.trend-icon.up { color: #EF4444; }
.trend-icon.down { color: #22C55E; }

.col-reason {
  color: var(--color-text-light);
  font-size: 0.75rem;
}

/* 空状态 */
.empty-state {
  padding: 40px;
  text-align: center;
  color: var(--color-text-dim);
  font-size: 0.85rem;
}

/* 底部统计 */
.table-footer {
  display: flex;
  gap: 16px;
  padding: 10px 18px;
  border-top: 1px solid var(--color-border);
  font-size: 0.75rem;
  color: var(--color-text-dim);
}

.footer-stat .up { color: #22C55E; font-weight: 600; }
.footer-stat .down { color: #EF4444; font-weight: 600; }
.footer-stat .avg { color: var(--color-text); font-weight: 600; }
</style>
