<template>
  <div class="quiz-progress">
    <div class="progress-bar">
      <div
        class="progress-fill"
        :style="{ width: `${(current / total) * 100}%` }"
      />
    </div>
    <div class="progress-text">{{ current }} / {{ total }}</div>
  </div>
</template>

<script setup>
defineProps({
  current: { type: Number, required: true },
  total: { type: Number, required: true }
})
</script>

<style scoped>
.quiz-progress {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
}

.progress-bar {
  flex: 1;
  height: 6px;
  background: var(--color-border);
  border-radius: 999px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: var(--color-primary);
  border-radius: 999px;
  transition: width 0.4s ease;
}

.progress-text {
  font-size: 0.875rem;
  color: var(--color-text-light);
  min-width: 40px;
  text-align: right;
}
</style>
