<template>
  <div class="quiz-page min-h-screen flex flex-col items-center px-6 py-8 w-full" style="background: var(--color-bg);">
    <div class="max-w-lg w-full flex-1 flex flex-col">
      <!-- 进度条 -->
      <QuizProgress :current="currentIndex + 1" :total="questions.length" />

      <!-- 题目区 -->
      <div class="flex-1 flex flex-col justify-center py-8">
        <h3 class="text-lg font-medium mb-8 text-center" style="color: var(--color-text);">
          {{ currentQuestion.question }}
        </h3>

        <!-- 选项 -->
        <div class="space-y-3">
          <button
            v-for="opt in currentQuestion.options"
            :key="opt.value"
            class="quiz-option"
            :class="{ selected: answers[currentQuestion.id] === opt.value }"
            @click="selectOption(opt.value)"
          >
            <span class="option-letter">{{ opt.value }}</span>
            <span class="option-text">{{ opt.text }}</span>
          </button>
        </div>
      </div>

      <!-- 底部按钮 -->
      <div class="flex gap-3 mt-4">
        <button v-if="currentIndex > 0" class="btn-outline flex-1" @click="prevQuestion">
          ← 上一题
        </button>
        <button v-if="currentIndex < questions.length - 1" class="btn-primary flex-1"
          :disabled="!answers[currentQuestion.id]" @click="nextQuestion">
          下一题 →
        </button>
        <button v-if="currentIndex === questions.length - 1" class="btn-primary flex-1"
          :disabled="answeredCount < questions.length" @click="handleComplete">
          🚀 完成，看结果
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { QUESTIONS } from '@/config'
import { usePersonality } from '@/composables/usePersonality.js'
import QuizProgress from '@/components/QuizProgress.vue'

/** Fisher-Yates 洗牌 */
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const router = useRouter()
const { submitQuiz } = usePersonality()

const questions = ref([])
const currentIndex = ref(0)
const answers = reactive({})

// 组件挂载时打乱题目顺序和选项顺序
onMounted(() => {
  questions.value = shuffle(QUESTIONS).map(q => ({
    ...q,
    options: shuffle(q.options)
  }))
})

const currentQuestion = computed(() => questions.value[currentIndex.value] || { id: '', question: '', options: [] })
const answeredCount = computed(() => Object.keys(answers).length)

function selectOption(value) {
  answers[currentQuestion.value.id] = value
  if (currentIndex.value < questions.value.length - 1) {
    setTimeout(() => { currentIndex.value++ }, 200)
  }
}

function nextQuestion() {
  if (currentIndex.value < questions.value.length - 1) currentIndex.value++
}

function prevQuestion() {
  if (currentIndex.value > 0) currentIndex.value--
}

function handleComplete() {
  submitQuiz({ ...answers })
  router.push('/loading')
}
</script>

<style scoped>
.quiz-option {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 16px 18px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 14px;
  cursor: pointer;
  transition: all 0.2s ease;
  text-align: left;
}

.quiz-option:hover {
  border-color: var(--color-primary);
  background: rgba(0, 212, 255, 0.05);
}

.quiz-option.selected {
  border-color: var(--color-primary);
  background: rgba(0, 212, 255, 0.1);
  box-shadow: 0 0 15px var(--color-primary-glow);
}

.option-letter {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--color-bg-alt);
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--color-text-dim);
  flex-shrink: 0;
  transition: all 0.2s ease;
}

.quiz-option.selected .option-letter {
  background: var(--color-primary);
  color: #0B0B1A;
}

.option-text {
  font-size: 0.95rem;
  line-height: 1.5;
  color: var(--color-text);
}
</style>
