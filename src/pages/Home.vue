<template>
  <div class="home-page min-h-screen flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden w-full"
    style="background: var(--color-bg);">
    <!-- 背景装饰 -->
    <div class="absolute inset-0 opacity-[0.03]" style="
      background-image:
        linear-gradient(var(--color-primary) 1px, transparent 1px),
        linear-gradient(90deg, var(--color-primary) 1px, transparent 1px);
      background-size: 60px 60px;
    "></div>
    <div class="absolute top-1/4 -left-32 w-96 h-96 rounded-full opacity-[0.08]"
      style="background: radial-gradient(circle, var(--color-primary) 0%, transparent 70%);"></div>
    <div class="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full opacity-[0.06]"
      style="background: radial-gradient(circle, var(--color-accent) 0%, transparent 70%);"></div>

    <!-- 主视觉 -->
    <div class="text-center max-w-lg mx-auto w-full relative z-10">
      <!-- 装饰图标 -->
      <div class="text-6xl mb-6 animate-pulse-glow relative">
        <span class="relative inline-block" style="filter: drop-shadow(0 0 20px var(--color-primary-glow));">☯️</span>
      </div>

      <!-- 标题 -->
      <h1 class="text-4xl font-bold mb-3 glow-text" style="color: var(--color-primary); font-family: var(--font-display);">
        {{ wording.home.title }}
      </h1>

      <!-- 副标题 -->
      <p class="text-lg mb-10" style="color: var(--color-text-light);">
        {{ wording.home.subtitle }}
      </p>

      <!-- CTA 按钮 -->
      <button class="btn-primary text-lg px-12 py-4 mb-6 pulse-glow" @click="$router.push('/birth')">
        {{ wording.home.cta }}
      </button>

      <!-- 社交证明 -->
      <p class="text-sm" style="color: var(--color-text-dim);">
        ⚡ {{ wording.home.socialProof(testCount) }}
      </p>

      <!-- 底部说明 -->
      <div class="mt-16 pt-8">
        <div class="tech-divider"></div>
        <p class="text-xs" style="color: var(--color-text-dim);">
          探索你的出厂设置 · 发现天赋能量曲线
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { UI_WORDING } from '@/config'
import { getTestCount } from '@/utils/analytics.js'

const wording = UI_WORDING
const testCount = ref(1024)

onMounted(() => {
  const count = getTestCount()
  if (count > 0) testCount.value = count + 1024
})
</script>

<style scoped>
@keyframes pulse-glow {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}
.animate-pulse-glow {
  animation: pulse-glow 3s ease-in-out infinite;
}
</style>
