/**
 * DeepSeek AI 服务
 * =================
 * 封装 DeepSeek API（兼容 OpenAI 格式）调用
 * 模型：deepseek-v4-flash
 * 输入：八字排盘数据 → 输出：完整 K 线 JSON
 */

const DEEPSEEK_BASE_URL = 'https://api.deepseek.com'
const DEEPSEEK_MODEL = 'deepseek-v4-flash'

/**
 * 系统提示词：角色设定 + 输出格式约束
 */
const SYSTEM_PROMPT = `你是一位精通中国传统八字命理学的资深命理师，同时也是一位擅长用年轻人语境表达的性格分析师。
你的任务是根据用户的八字排盘数据，生成"人生K线图"所需的 JSON 数据和命理解读。

【核心要求】
1. 语言风格：年轻化、有网感、有温度，不要封建迷信腔调
2. 产出格式：严格按 JSON 结构输出，只输出纯 JSON，不要包含 markdown 代码块标记
3. K 线数据：每年一条，从起运年龄到约 85 岁，评分 0-100，要有明显的起伏波动（禁止平直线）
4. 解读维度：包含事业时机、财富周期、情感节奏、健康提示
5. 每年 reason 控制在 15-25 字，简洁有趣

【JSON 输出结构】
{
  "chartData": [
    {
      "age": 1,
      "year": 2025,
      "ganZhi": "乙巳",
      "daYun": "童限",
      "open": 50,
      "close": 55,
      "high": 60,
      "low": 45,
      "score": 55,
      "reason": "开局平稳，顺应天时"
    }
  ],
  "peakYear": { "year": 2055, "ganZhi": "乙亥", "age": 42, "score": 95 },
  "dayunList": [
    { "daYun": "戊申", "startAge": 8, "endAge": 17, "score": 70 }
  ],
  "analysis": {
    "career": { "text": "事业发展的核心周期与建议（60字内）", "score": 7 },
    "wealth": { "text": "财富积累的节奏与机会提示（60字内）", "score": 6 },
    "emotion": { "text": "情感关系的发展趋势（60字内）", "score": 7 },
    "health": { "text": "健康需要注意的年份与方面（60字内）", "score": 8 },
    "style": "一句话总结你的能量风格（20字内）"
  }
}`

/**
 * 构建用户提示词（含排盘数据）
 */
function buildUserPrompt(baziResult, birthYear, gender, daYunInfo) {
  const { fourPillars, dayMaster, shishen, wuxingCount } = baziResult

  // 格式化四柱
  const pillarsStr = `年柱：${fourPillars.year.full}（天干${fourPillars.year.stem}、地支${fourPillars.year.branch}）
月柱：${fourPillars.month.full}（天干${fourPillars.month.stem}、地支${fourPillars.month.branch}）
日柱：${fourPillars.day.full}（天干${fourPillars.day.stem}、地支${fourPillars.day.branch}）
时柱：${fourPillars.hour.full}（天干${fourPillars.hour.stem}、地支${fourPillars.hour.branch}）`

  // 格式化十神
  const shishenStr = `年干十神：${shishen.year.gan} / 年支十神：${shishen.year.zhi.join(', ')}
月干十神：${shishen.month.gan} / 月支十神：${shishen.month.zhi.join(', ')}
日干十神：${shishen.day.gan} / 日支十神：${shishen.day.zhi.join(', ')}
时干十神：${shishen.hour.gan} / 时支十神：${shishen.hour.zhi.join(', ')}`

  // 格式化五行
  const wuxingStr = Object.entries(wuxingCount)
    .map(([el, count]) => `${el}:${count}`)
    .join('、')

  return `请根据以下八字排盘数据，生成 ${daYunInfo.startAge}-${Math.min(daYunInfo.startAge + 79, 85)} 岁的人生 K 线数据和分析报告。起运年龄为 ${daYunInfo.startAge} 岁，请从该年龄开始逐年生成。

【基本信息】
性别：${gender === 'male' ? '男' : '女'}
出生年份：${birthYear}年
日主：${dayMaster}

【八字四柱】
${pillarsStr}

【十神分布】
${shishenStr}

【五行统计】
${wuxingStr}

【大运信息】
起运年龄：${daYunInfo.startAge}岁（虚岁）
第一步大运：${daYunInfo.firstDaYun}

请严格按照系统指令中的 JSON 结构输出。`
}

/**
 * 调用 DeepSeek API 生成 K 线数据
 * @param {object} baziResult - calcBazi() 的输出
 * @param {number} birthYear
 * @param {string} gender
 * @param {{ startAge: number, firstDaYun: string }} daYunInfo
 * @returns {Promise<object>} 解析后的 JSON 结果
 */
export async function requestDeepSeekKLine(baziResult, birthYear, gender, daYunInfo) {
  const apiKey = import.meta.env.VITE_DEEPSEEK_API_KEY
  if (!apiKey) {
    throw new Error('DEEPSEEK_API_KEY 未配置')
  }

  const userPrompt = buildUserPrompt(baziResult, birthYear, gender, daYunInfo)

  const response = await fetch(`${DEEPSEEK_BASE_URL}/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: DEEPSEEK_MODEL,
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
      max_tokens: 32000,
      stream: false
    })
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`DeepSeek API 请求失败 (${response.status}): ${errText}`)
  }

  const jsonResult = await response.json()
  const content = jsonResult.choices?.[0]?.message?.content

  if (!content) {
    throw new Error('AI 返回内容为空')
  }

  return parseAIResponse(content)
}

/**
 * 解析 AI 返回的文本，提取 JSON
 * 处理常见的 markdown 包裹和格式异常
 */
function parseAIResponse(content) {
  let jsonContent = content.trim()

  // 1. 尝试提取 ```json ... ``` 代码块
  const jsonBlockMatch = jsonContent.match(/```(?:json)?\s*([\s\S]*?)```/)
  if (jsonBlockMatch) {
    jsonContent = jsonBlockMatch[1].trim()
  } else {
    // 2. 尝试直接找最外层 JSON 对象
    const firstBrace = jsonContent.indexOf('{')
    const lastBrace = jsonContent.lastIndexOf('}')
    if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
      jsonContent = jsonContent.substring(firstBrace, lastBrace + 1)
    }
  }

  const data = JSON.parse(jsonContent)

  // 3. 校验数据完整性
  if (!data.chartData || !Array.isArray(data.chartData)) {
    throw new Error('AI 返回数据缺少 chartData 数组')
  }

  if (data.chartData.length < 80) {
    throw new Error(`AI 返回数据不完整：仅 ${data.chartData.length} 条，期望 100 条`)
  }

  // 4. 补充缺失的字段
  for (const item of data.chartData) {
    item.open = item.open ?? 50
    item.close = item.close ?? 50
    item.high = item.high ?? 50
    item.low = item.low ?? 50
    item.score = item.score ?? item.close ?? 50
    item.reason = item.reason || item.reason === '' ? item.reason : '平稳过渡'
  }

  return data
}

/**
 * 从 AI 返回数据提取标准化的 K-line 数组
 */
export function extractChartData(aiResult) {
  return aiResult.chartData || []
}

/**
 * 从 AI 返回数据提取分析报告
 */
export function extractAnalysis(aiResult) {
  return aiResult.analysis || null
}

/**
 * 从 AI 返回数据提取巅峰年份
 */
export function extractPeakYear(aiResult) {
  return aiResult.peakYear || null
}

/**
 * 从 AI 返回数据提取大运列表
 */
export function extractDaYunList(aiResult) {
  return aiResult.dayunList || []
}
