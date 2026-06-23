<template>
  <div class="radar-container">
    <canvas ref="canvasRef"></canvas>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue'
import { Chart, RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip } from 'chart.js'
import { DIMENSIONS } from '@/config'

Chart.register(RadarController, RadialLinearScale, PointElement, LineElement, Filler, Tooltip)

const props = defineProps({
  scores: {
    type: Object,
    required: true
  },
  size: {
    type: Number,
    default: 300
  }
})

const canvasRef = ref(null)
let chartInstance = null

function createChart() {
  if (!canvasRef.value) return

  const ctx = canvasRef.value.getContext('2d')
  const labels = DIMENSIONS.map(d => `${d.emoji} ${d.label}`)
  const data = DIMENSIONS.map(d => props.scores[d.id] || 50)
  const colors = DIMENSIONS.map(d => d.wuxingColor)

  if (chartInstance) {
    chartInstance.destroy()
  }

  chartInstance = new Chart(ctx, {
    type: 'radar',
    data: {
      labels,
      datasets: [{
        data,
        backgroundColor: 'rgba(0, 212, 255, 0.12)',
        borderColor: 'rgba(0, 212, 255, 0.6)',
        borderWidth: 2,
        pointBackgroundColor: colors,
        pointBorderColor: colors,
        pointRadius: 5,
        pointHoverRadius: 7
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.raw.toFixed(0)} 分`
          }
        }
      },
      scales: {
        r: {
          beginAtZero: true,
          max: 100,
          min: 0,
          ticks: {
            stepSize: 20,
            backdropColor: 'transparent',
            font: { size: 10 },
            color: '#8888AA'
          },
          pointLabels: {
            font: { size: 13, weight: '500' },
            color: '#E8E8F0'
          },
          grid: {
            color: 'rgba(255,255,255,0.06)'
          },
          angleLines: {
            color: 'rgba(255,255,255,0.06)'
          }
        }
      },
      animation: {
        duration: 800,
        easing: 'easeOutQuart'
      }
    }
  })
}

onMounted(() => {
  nextTick(createChart)
})

watch(() => props.scores, () => {
  nextTick(createChart)
}, { deep: true })
</script>

<style scoped>
.radar-container {
  width: 100%;
  max-width: 380px;
  margin: 0 auto;
}
.radar-container canvas {
  width: 100% !important;
  height: auto !important;
}
</style>
