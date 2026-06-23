/**
 * 十神性格演绎关键词库（玩梗版）
 * ===============================
 * 每个十神只有一个 main 文案段，不分层、不切割。
 * 天干地支十神融合后输出一段完整的性格描述。
 *
 * 天干=地支主星 → 双倍叠加
 * 天干≠地支主星 → 风格融合
 * 日主 → 地支主星接管
 */

export const SHISHEN_PROFILE = {
  '正官': {
    keyword: '严肃认真',
    desc: '你是那种"答应的事一定会做到"的人，靠谱到朋友叫你人形日程表。凡事讲规则、重流程，在别人还在头脑风暴的时候，你已经把执行方案写好了。不过有时候太稳了也会让人觉得——你倒是翻一次车让我看看啊。'
  },
  '正印': {
    keyword: '温和谦虚',
    desc: '你骨子里温和但不好欺负，不喜欢冲突，更擅长用理解和包容化解矛盾。学习能力是你隐藏的王牌，看起来不声不响，其实已经把对方研究透了。在人群中你像一杯温水，不烫嘴但暖胃。不过别碰你底线——脾气好不等于没脾气。'
  },
  '正财': {
    keyword: '世故保守',
    desc: '你对"稳定"有执念，做事之前先评估风险，没有七八成把握不会出手。精打细算不是抠，是对资源的尊重。在别人追风口的时候，你在研究怎么把眼前的事做扎实。你踩过的坑绝不会踩第二次——在这方面你精得像只老狐狸。'
  },
  '劫财': {
    keyword: '性急爱争',
    desc: '你骨子里有股不服输的劲儿，见不得自己比别人差。行动力拉满，说干就干，但也经常因为太急而翻车。不过翻车后你拍拍土说"再来"——这骨子狠劲也是你的超能力。你吃软不吃硬，来硬的那就正面刚，来软的反而让你心软。'
  },
  '伤官': {
    keyword: '尖锐高傲',
    desc: '你天生带刺——不是故意的，是智商和审美让你没法对平庸假装热情。说话一针见血，别人还在想怎么委婉表达的时候，你已经把真相拍在桌上了。遇到懂你的人你能掏心掏肺，遇到不在一个频道的你连表情都懒得做。'
  },
  '七杀': {
    keyword: '霸道果决',
    desc: '你天生自带"这是我的场子"的气场。做事雷厉风行，压力越大你越兴奋——别人逆风翻盘，你是逆风开挂。你往那一站，别人就知道谁说了算。偶尔因为太强势把人吓到，但你心里清楚：温柔不是你的风格，结果才是。'
  },
  '偏印': {
    keyword: '小众怪异',
    desc: '你的脑回路跟大多数人不在一个频道上。你喜欢研究冷门到没人问津的东西，并且乐在其中。主流是什么？你不关心。别人觉得你"怪"，但你怪得有深度——你不是不合群，你只是合的群还没出现。一旦出现了，你就是那个群的精神领袖。'
  },
  '偏财': {
    keyword: '豪放慷慨',
    desc: '你天生大方到让朋友怀疑你是不是在偷偷印钱。社交对你来说是本能，不是技能。朋友多路子广，赚钱的机会大多来自人脉——因为你舍得分享，所以机会愿意找你。你的金钱观是"钱花了才是自己的"，这种大气让你在人群中很有号召力。'
  },
  '食神': {
    keyword: '厚道随性',
    desc: '你是朋友圈里那个"跟他待着很舒服"的人。不争不抢，随遇而安，心肠软到看流浪猫视频都会眼眶发酸。你的生活哲学是"开心就好——前提是不影响别人开心"。你不是没有上进心，只是不想为了上进把生活搞得太狼狈。'
  },
  '比肩': {
    keyword: '自信性刚',
    desc: '你非常自信——自信到让人觉得你是不是太信自己了。你相信自己的判断，不太容易被说服，独立性强到"一个人就是一支队伍"。你的固执是你的铠甲也是软肋——但在没人可以依靠的时候，你从来不会让自己失望。'
  }
}

// 日主 - 当日柱天干为日主时，由地支十神接管性格描述
const RI_ZHU = {
  keyword: '本我',
  desc: '到了这个阶段，你越来越回归本真。不再刻意扮演谁，也不再被外界期待束缚。你的性格更多体现在行动和选择上——你怎么做事，比你是什么样的人更说明问题。'
}

/**
 * 融合两个十神为一段流畅的性格描述
 */
function blendTwoGods(god1, god2, isSame) {
  const p1 = SHISHEN_PROFILE[god1]
  const p2 = SHISHEN_PROFILE[god2]
  if (!p1) return p2?.desc || ''
  if (!p2) return p1.desc

  if (isSame) {
    // 相同十神：双倍强度
    return `${p1.desc} 这种气质是你从内到外统一的底色，不是装出来的，是刻在骨子里的。`
  }

  // 不同十神：风格融合输出一段话
  return `${p1.desc} 不过跟你打交道的人会发现，你的底色之上还透着一层「${p2.keyword}」——${p2.desc}`
}

/**
 * 提取十神简版描述（不包含完整desc，只取前半句定调）
 */
function shortDesc(godName) {
  const p = SHISHEN_PROFILE[godName]
  if (!p) return ''
  return p.desc.split('。')[0] + '。'
}

/**
 * 日柱专用：三段融合性格描述
 * 日柱地支(50%) + 月柱天干(30%) + 时柱天干(20%)
 */
function generateMiddleAgeDesc(branchGods, monthStemGod, hourStemGod) {
  const mainGod = branchGods[0]
  const subGods = branchGods.slice(1)
  const mainP = SHISHEN_PROFILE[mainGod]
  if (!mainP) return generateBlendFallback(monthStemGod, hourStemGod)

  let desc = mainP.desc

  // 月柱天干影响（30%）：青年时期的延续
  const monthP = SHISHEN_PROFILE[monthStemGod]
  if (monthP && monthStemGod !== mainGod && monthStemGod !== '日主') {
    desc += ` 经历过青年时期「${monthP.keyword}」的打磨，这份底色变得更加厚重而有层次。`
  }

  // 时柱天干影响（20%）：未来性格的影子
  const hourP = SHISHEN_PROFILE[hourStemGod]
  if (hourP && hourStemGod !== mainGod && hourStemGod !== monthStemGod && hourStemGod !== '日主') {
    desc += ` 同时往前看，你的性格里已经开始透出「${hourP.keyword}」的影子，那是未来走向的预兆。`
  }

  // 副星点缀（去重：排除已在主星或时干中出现过的十神）
  if (subGods.length > 0) {
    const exclude = new Set([mainGod, hourStemGod].filter(Boolean))
    const uniqueSubs = subGods.filter(g => !exclude.has(g))
    if (uniqueSubs.length > 0) {
      const subParts = uniqueSubs.map(g => shortDesc(g)).filter(Boolean)
      if (subParts.length > 0) {
        desc += ` 更深处，${subParts.join('')}`
      }
    }
  }

  return desc
}

function generateBlendFallback(monthStemGod, hourStemGod) {
  const parts = []
  const mp = SHISHEN_PROFILE[monthStemGod]
  const hp = SHISHEN_PROFILE[hourStemGod]
  if (mp) parts.push(`青年时期的「${mp.keyword}」底色在延续：${shortDesc(monthStemGod)}`)
  if (hp) parts.push(`同时已经能看出「${hp.keyword}」的影子在生长：${shortDesc(hourStemGod)}`)
  return parts.join(' ') || '这个阶段你的性格在不断沉淀中呈现丰富的层次。'
}

/**
 * 生成单个柱位的融合性格描述
 * @param {string} stemGod - 天干十神名（可能是'日主'）
 * @param {string[]} branchGods - 地支十神数组（第一个为主星）
 * @param {string} stageLabel - 年龄段标签
 * @param {object} [blendOpts] - 中年专用：{ monthStem, hourStem }
 * @returns {{ label: string, emoji: string, desc: string }}
 */
export function generateStageDescription(stemGod, branchGods, stageLabel, blendOpts) {
  // 中年专用：三源融合逻辑
  if (blendOpts) {
    const desc = generateMiddleAgeDesc(branchGods, blendOpts.monthStem, blendOpts.hourStem)
    const mainGod = branchGods[0]
    const emojiMap = {
      '正官': '🏛️', '正印': '📖', '正财': '💰', '劫财': '⚔️',
      '伤官': '🗡️', '七杀': '👑', '偏印': '🔮', '偏财': '🎲',
      '食神': '🍜', '比肩': '⛰️'
    }
    return {
      label: stageLabel,
      emoji: emojiMap[mainGod] || '✨',
      desc
    }
  }

  const mainBranchGod = branchGods[0]
  const subBranchGods = branchGods.slice(1)
  const isDayMaster = stemGod === '日主' || stemGod === '日元'

  let desc = ''

  if (isDayMaster) {
    if (mainBranchGod && SHISHEN_PROFILE[mainBranchGod]) {
      desc = blendTwoGods(mainBranchGod, subBranchGods[0], false)
    } else {
      desc = RI_ZHU.desc
    }
  } else if (mainBranchGod && mainBranchGod === stemGod) {
    desc = blendTwoGods(stemGod, stemGod, true)
    if (subBranchGods.length > 0) {
      const subDesc = subBranchGods
        .map(g => SHISHEN_PROFILE[g]?.desc)
        .filter(Boolean)
        .join('。')
      if (subDesc) {
        desc += ` 同时，你的骨子里还有另一面：${subDesc}`
      }
    }
  } else if (mainBranchGod && SHISHEN_PROFILE[mainBranchGod]) {
    desc = blendTwoGods(stemGod, mainBranchGod, false)
    if (subBranchGods.length > 0) {
      const subDesc = subBranchGods
        .map(g => SHISHEN_PROFILE[g]?.desc)
        .filter(Boolean)
        .join('。')
      if (subDesc) {
        desc += ` 更深一层来看，${subDesc}`
      }
    }
  } else if (SHISHEN_PROFILE[stemGod]) {
    desc = SHISHEN_PROFILE[stemGod].desc
  }

  const emojiMap = {
    '正官': '🏛️', '正印': '📖', '正财': '💰', '劫财': '⚔️',
    '伤官': '🗡️', '七杀': '👑', '偏印': '🔮', '偏财': '🎲',
    '食神': '🍜', '比肩': '⛰️'
  }

  const stemEmoji = emojiMap[stemGod]
  const branchEmoji = mainBranchGod ? emojiMap[mainBranchGod] : ''
  const mainEmoji = stemEmoji || branchEmoji || '✨'

  return {
    label: stageLabel,
    emoji: mainEmoji,
    desc: desc || '这个阶段你的性格在不断的自我调整和演化中，呈现出多元而丰富的状态。'
  }
}

/**
 * 从 baziResult 生成完整四柱性格时间线
 * @param {object} baziResult - calcBazi() 的输出
 * @returns {Array<{ label, emoji, desc }>}
 */
export function generatePersonalityTimeline(baziResult) {
  if (!baziResult?.shishen) return []

  const { shishen } = baziResult
  const stages = [
    { key: 'year', label: '少年（19岁以前）', pillar: '年' },
    { key: 'month', label: '青年（20-35岁）', pillar: '月' },
    { key: 'day', label: '中年（36-59岁）', pillar: '日' },
    { key: 'hour', label: '成熟（60岁以上）', pillar: '时' }
  ]

  return stages.map(s => {
    const pillar = shishen[s.key]
    const stemGod = pillar.gan
    const branchGods = pillar.zhi || []

    // 中年柱特殊处理：日柱地支(50%)+月柱天干(30%)+时柱天干(20%)
    if (s.key === 'day') {
      return generateStageDescription(stemGod, branchGods, s.label, {
        monthStem: shishen.month.gan,
        hourStem: shishen.hour.gan
      })
    }

    return generateStageDescription(stemGod, branchGods, s.label)
  })
}
