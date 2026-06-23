<template>
  <div class="loading-page min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden w-full"
    style="background: var(--color-bg);">
    <!-- 背景光晕 -->
    <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-[0.06]"
      style="background: radial-gradient(circle, var(--color-primary) 0%, transparent 70%);"></div>

    <div class="text-center relative z-10">
      <!-- 旋转动画：科技罗盘 -->
      <div class="spinner mb-8">
        <svg class="spinner-ring-svg" width="100" height="100" viewBox="0 0 100 100">
          <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-border)" stroke-width="2" />
          <circle cx="50" cy="50" r="42" fill="none" stroke="var(--color-primary)" stroke-width="2"
            stroke-dasharray="264" stroke-dashoffset="200"
            style="animation: svg-spin 1.5s linear infinite; transform-origin: center;" />
        </svg>
        <div class="spinner-inner text-3xl">☯️</div>
      </div>

      <!-- 过渡文案 -->
      <p class="text-lg mb-2 glow-text" style="color: var(--color-primary);">
        {{ currentText }}
      </p>

      <p class="text-xs" style="color: var(--color-text-dim);">
        {{ textIndex + 1 }} / {{ loadingTexts.length }}
      </p>

      <!-- AI 模式提示 -->
      <p v-if="isAiMode" class="text-xs mt-4" style="color: var(--color-text-dim);">
        🤖 AI 深度测算中 · 约 5-15 秒
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { UI_WORDING } from '@/config'
import { usePersonality } from '@/composables/usePersonality.js'
import { incrementTestCount } from '@/utils/analytics.js'

const router = useRouter()
const wording = UI_WORDING
const { state } = usePersonality()

const textIndex = ref(0)
const currentText = ref('')
const isAiMode = ref(false)

// 深色科技风加载文案
const loadingTexts = [
  '扫描你的能量频率...',
  '解析先天调性密码...',
  '绘制人生能量曲线...',
  '校准五行元素配比...',
  '生成天赋档案中...'
]

onMounted(() => {
  currentText.value = loadingTexts[0]
  let i = 0
  const textInterval = setInterval(() => {
    i++
    if (i < loadingTexts.length) {
      textIndex.value = i
      currentText.value = loadingTexts[i]
    }
  }, 600)

  setTimeout(() => {
    clearInterval(textInterval)
    incrementTestCount()
    router.push('/result')
  }, 2500)
})
</script>

<style scoped>
.spinner {
  position: relative;
  width: 100px;
  height: 100px;
  margin: 0 auto;
}

.spinner-ring-svg {
  animation: spin 2s linear infinite;
}

.spinner-inner {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

@keyframes svg-spin {
  to { transform: rotate(360deg); }
}
</style>
