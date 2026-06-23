<template>
  <div class="birth-page min-h-screen flex flex-col items-center px-6 py-8 w-full" style="background: var(--color-bg);">
    <div class="max-w-lg w-full flex-1 flex flex-col">
      <!-- 标题 -->
      <h2 class="text-2xl font-bold mb-6 glow-text" style="color: var(--color-primary);">
        {{ wording.birth.title }}
      </h2>

      <!-- 说明文案 -->
      <div class="p-4 rounded-xl mb-8 text-sm leading-relaxed"
        style="background: var(--color-surface); border: 1px solid var(--color-border); color: var(--color-text-light); white-space: pre-line;">
        {{ wording.birth.reason }}
      </div>

      <!-- 表单区 -->
      <div class="space-y-5 flex-1">
        <!-- 出生日期 -->
        <div>
          <label class="block text-sm font-medium mb-2" style="color: var(--color-text);">
            {{ wording.birth.yearLabel }}
          </label>
          <div class="grid grid-cols-3 gap-3">
            <select v-model="birth.year" class="birth-select">
              <option value="">{{ wording.birth.yearLabel }}</option>
              <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
            </select>
            <select v-model="birth.month" class="birth-select">
              <option value="">{{ wording.birth.monthLabel }}</option>
              <option v-for="m in 12" :key="m" :value="m">{{ m }}月</option>
            </select>
            <select v-model="birth.day" class="birth-select">
              <option value="">{{ wording.birth.dayLabel }}</option>
              <option v-for="d in maxDays" :key="d" :value="d">{{ d }}日</option>
            </select>
          </div>
        </div>

        <!-- 出生时辰 -->
        <div>
          <label class="block text-sm font-medium mb-2" style="color: var(--color-text);">
            {{ wording.birth.hourLabel }}
          </label>
          <select v-model="birth.hour" class="birth-select w-full">
            <option v-for="h in hours" :key="h.value" :value="h.value">
              {{ h.label }}
            </option>
          </select>
          <p v-if="birth.hour === 0" class="text-xs mt-1" style="color: var(--color-text-dim);">
            {{ wording.birth.unknownHourHint }}
          </p>
        </div>

        <!-- 性别 -->
        <div>
          <label class="block text-sm font-medium mb-2" style="color: var(--color-text);">
            {{ wording.birth.genderLabel }}
          </label>
          <div class="grid grid-cols-2 gap-3">
            <button :class="['gender-btn', { active: birth.gender === 'male' }]" @click="birth.gender = 'male'">
              ♂ {{ wording.birth.gender.male }}
            </button>
            <button :class="['gender-btn', { active: birth.gender === 'female' }]" @click="birth.gender = 'female'">
              ♀ {{ wording.birth.gender.female }}
            </button>
          </div>
        </div>
      </div>

      <!-- 按钮区 -->
      <div class="mt-8">
        <button class="btn-primary w-full" :disabled="!isFormValid" @click="handleNext">
          {{ wording.birth.cta }}
        </button>
      </div>

      <!-- 错误提示 -->
      <p v-if="errorMsg" class="text-sm mt-3 text-center" style="color: var(--color-down);">
        {{ errorMsg }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { UI_WORDING } from '@/config'
import { usePersonality } from '@/composables/usePersonality.js'

const router = useRouter()
const wording = UI_WORDING
const { setBirth } = usePersonality()

const birth = ref({
  year: null,
  month: null,
  day: null,
  hour: 0,
  gender: 'male'
})

const errorMsg = ref('')

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 80 }, (_, i) => currentYear - i - 5)

const hours = [
  { value: 0, label: '🌑 不知道时辰' },
  { value: 23, label: '🌙 子时 (23:00-01:00)' },
  { value: 1, label: '🌙 丑时 (01:00-03:00)' },
  { value: 3, label: '🌅 寅时 (03:00-05:00)' },
  { value: 5, label: '☀️ 卯时 (05:00-07:00)' },
  { value: 7, label: '☀️ 辰时 (07:00-09:00)' },
  { value: 9, label: '☀️ 巳时 (09:00-11:00)' },
  { value: 11, label: '🌤️ 午时 (11:00-13:00)' },
  { value: 13, label: '🌤️ 未时 (13:00-15:00)' },
  { value: 15, label: '🌅 申时 (15:00-17:00)' },
  { value: 17, label: '🌅 酉时 (17:00-19:00)' },
  { value: 19, label: '🌙 戌时 (19:00-21:00)' },
  { value: 21, label: '🌙 亥时 (21:00-23:00)' }
]

const maxDays = computed(() => {
  const m = birth.value.month
  if (!m) return 31
  if ([4, 6, 9, 11].includes(m)) return 30
  if (m === 2) {
    const y = birth.value.year || 2000
    return (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0 ? 29 : 28
  }
  return 31
})

const isFormValid = computed(() =>
  birth.value.year && birth.value.month && birth.value.day && birth.value.gender
)

function handleNext() {
  if (!isFormValid.value) {
    errorMsg.value = '请填写完整的出生信息'
    return
  }
  errorMsg.value = ''

  setBirth({
    year: birth.value.year,
    month: birth.value.month,
    day: birth.value.day,
    hour: birth.value.hour || 0,
    gender: birth.value.gender
  })

  router.push('/quiz')
}
</script>

<style scoped>
.birth-select {
  padding: 12px 16px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  font-size: 1rem;
  background: var(--color-surface);
  color: var(--color-text);
  cursor: pointer;
  appearance: auto;
  transition: border-color 0.2s;
}

.birth-select:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 15px var(--color-primary-glow);
}

.birth-select option {
  background: var(--color-bg-alt);
  color: var(--color-text);
}

.gender-btn {
  padding: 14px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  font-size: 1rem;
  background: var(--color-surface);
  color: var(--color-text-light);
  cursor: pointer;
  transition: all 0.2s ease;
}

.gender-btn:hover {
  border-color: var(--color-primary);
  background: rgba(0, 212, 255, 0.05);
}

.gender-btn.active {
  border-color: var(--color-primary);
  background: rgba(0, 212, 255, 0.1);
  color: var(--color-primary);
  font-weight: 600;
  box-shadow: 0 0 15px var(--color-primary-glow);
}
</style>
