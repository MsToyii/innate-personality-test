/**
 * ③ 8 题校准问卷
 * ===============
 * 【修改题目】：改 question 字段
 * 【修改选项】：改 options 中对应项的 text/calibration
 * 【修改校准值】：改 calibration 对象中的维度值
 * 【新增题目】：复制一条记录，修改 id/question/affects/options
 */

export const QUESTIONS = [
  {
    id: 'q1',
    question: '周末朋友临时约你出去玩，你的第一反应是？',
    affects: ['d1', 'd3'],
    options: [
      { value: 'A', text: '好呀！马上收拾出门', calibration: { d1: +4, d3: +3 } },
      { value: 'B', text: '看什么活动再决定', calibration: { d1: 0, d3: 0 } },
      { value: 'C', text: '不太想动，除非很熟的人', calibration: { d1: -3, d3: -3 } },
      { value: 'D', text: '周末是我的独处时间', calibration: { d1: -1, d3: -5 } }
    ]
  },
  {
    id: 'q2',
    question: '面对一项有明确截止时间的任务，你通常是？',
    affects: ['d1', 'd4'],
    options: [
      { value: 'A', text: '提前规划，按部就班完成', calibration: { d1: +5, d4: +4 } },
      { value: 'B', text: '前期悠哉，后期冲刺', calibration: { d1: 0, d4: 0 } },
      { value: 'C', text: '拖到最后，爆发式输出', calibration: { d1: -4, d4: -3 } },
      { value: 'D', text: '边做边看，不设严格计划', calibration: { d1: -1, d4: -4 } }
    ]
  },
  {
    id: 'q3',
    question: '在微信群里，你通常是哪种存在？',
    affects: ['d3', 'd2'],
    options: [
      { value: 'A', text: '常年潜水，偶尔冒泡', calibration: { d3: -4, d2: -1 } },
      { value: 'B', text: '看到感兴趣的话题才说话', calibration: { d3: 0, d2: 0 } },
      { value: 'C', text: '活跃分子，带气氛那种', calibration: { d3: +5, d2: +4 } },
      { value: 'D', text: '有事说事，说完就消失', calibration: { d3: -3, d2: -3 } }
    ]
  },
  {
    id: 'q4',
    question: '买一件价格不低的东西（比如超过500块），你一般是？',
    affects: ['d5', 'd4'],
    options: [
      { value: 'A', text: '做足功课，对比性价比才下手', calibration: { d5: +5, d4: +3 } },
      { value: 'B', text: '对上眼了就买，相信眼缘', calibration: { d5: -4, d4: -4 } },
      { value: 'C', text: '放购物车几天再决定', calibration: { d5: 0, d4: 0 } },
      { value: 'D', text: '犹豫到活动结束也没买', calibration: { d5: -2, d4: -4 } }
    ]
  },
  {
    id: 'q5',
    question: '朋友心情不好来找你倾诉，你一般？',
    affects: ['d2', 'd4'],
    options: [
      { value: 'A', text: '先接住情绪，再给出建议', calibration: { d2: +3, d4: 0 } },
      { value: 'B', text: '直接帮ta分析问题出在哪', calibration: { d2: -3, d4: +5 } },
      { value: 'C', text: '陪着一起，先哭了再说', calibration: { d2: +5, d4: -4 } },
      { value: 'D', text: '不太会安慰，但可以陪着', calibration: { d2: 0, d4: 0 } }
    ]
  },
  {
    id: 'q6',
    question: '和朋友规划旅行，你更倾向？',
    affects: ['d4', 'd1'],
    options: [
      { value: 'A', text: '攻略做到小时级，全部排好才安心', calibration: { d4: +5, d1: +3 } },
      { value: 'B', text: '定大方向，到了再随机应变', calibration: { d4: -3, d1: 0 } },
      { value: 'C', text: '交给别人做，我跟着走就行', calibration: { d4: -5, d1: -3 } },
      { value: 'D', text: '我出想法，别人来执行', calibration: { d4: 0, d1: +2 } }
    ]
  },
  {
    id: 'q7',
    question: '被当众批评了，你通常的反应是？',
    affects: ['d2', 'd3'],
    options: [
      { value: 'A', text: '表面平静，内心翻腾一整天', calibration: { d2: -4, d3: -2 } },
      { value: 'B', text: '当场回应或解释清楚', calibration: { d2: +3, d3: +2 } },
      { value: 'C', text: '转头跟朋友疯狂吐槽', calibration: { d2: 0, d3: +4 } },
      { value: 'D', text: '琢磨有没有道理，有就改', calibration: { d2: +1, d3: 0 } }
    ]
  },
  {
    id: 'q8',
    question: '你更认同下面哪种说法？',
    affects: ['d5', 'd1'],
    options: [
      { value: 'A', text: '事在人为，努力可以改变一切', calibration: { d5: +5, d1: +3 } },
      { value: 'B', text: '七分努力三分运气，有些事强求不来', calibration: { d5: 0, d1: 0 } },
      { value: 'C', text: '选对方向比努力重要', calibration: { d5: -3, d1: +2 } },
      { value: 'D', text: '再努力也就那样，不如躺平', calibration: { d5: -5, d1: -5 } }
    ]
  },
  // ===== 新增 8 道玩梗风格题目（q9-q16） =====
  {
    id: 'q9',
    question: '朋友眼中的你更接近哪种生物？',
    affects: ['d3', 'd2'],
    options: [
      { value: 'A', text: '人形 Siri——有问必答，精准高效', calibration: { d3: -2, d4: +4 } },
      { value: 'B', text: '情绪树洞——谁有事都来找你聊', calibration: { d2: +5, d3: +3 } },
      { value: 'C', text: '行走的气氛组——你在就不会冷场', calibration: { d3: +6, d2: +3 } },
      { value: 'D', text: '查无此人——朋友圈常年隐身', calibration: { d3: -5, d2: -3 } }
    ]
  },
  {
    id: 'q10',
    question: '你的社交电量大概是？',
    affects: ['d3', 'd1'],
    options: [
      { value: 'A', text: '满格，社交恐怖分子本尊', calibration: { d3: +6, d1: +2 } },
      { value: 'B', text: '看人看心情，熟人面前是 E 人', calibration: { d3: 0, d1: 0 } },
      { value: 'C', text: '半天一充，需要独处回血', calibration: { d3: -3, d1: -2 } },
      { value: 'D', text: '常年飞行模式，勿扰', calibration: { d3: -5, d1: -4 } }
    ]
  },
  {
    id: 'q11',
    question: '遇到困难你的本能反应是？',
    affects: ['d1', 'd4'],
    options: [
      { value: 'A', text: '干就完了，想那么多干嘛', calibration: { d1: +5, d4: -3 } },
      { value: 'B', text: '找朋友支招，集思广益', calibration: { d1: +2, d3: +3 } },
      { value: 'C', text: '先睡一觉，明天再说', calibration: { d1: -4, d4: -4 } },
      { value: 'D', text: '打开小红书/知乎搜攻略', calibration: { d4: +5, d1: -1 } }
    ]
  },
  {
    id: 'q12',
    question: '发朋友圈的频率大概是？',
    affects: ['d2', 'd3'],
    options: [
      { value: 'A', text: '日更博主——生活全记录', calibration: { d2: +4, d3: +5 } },
      { value: 'B', text: '周更选手——精选时刻', calibration: { d2: 0, d3: 0 } },
      { value: 'C', text: '年更账号——一年一两条', calibration: { d2: -3, d3: -3 } },
      { value: 'D', text: '没开通/三天可见', calibration: { d2: -2, d3: -5 } }
    ]
  },
  {
    id: 'q13',
    question: '哪句话更像你的口头禅？',
    affects: ['d5', 'd2'],
    options: [
      { value: 'A', text: '没事，问题不大', calibration: { d5: 0, d2: +4 } },
      { value: 'B', text: '这个 ROI 怎么样？', calibration: { d5: +5, d4: +3 } },
      { value: 'C', text: '哎，算了算了', calibration: { d5: -4, d2: -2 } },
      { value: 'D', text: '我不管我不管！', calibration: { d5: -3, d2: +5 } }
    ]
  },
  {
    id: 'q14',
    question: '上班/上课摸鱼你最常用的姿势是？',
    affects: ['d1', 'd4'],
    options: [
      { value: 'A', text: '假装在认真，其实在想午饭', calibration: { d1: -3, d4: -2 } },
      { value: 'B', text: '一边干活一边刷手机，多线程摸鱼', calibration: { d1: +2, d4: +3 } },
      { value: 'C', text: '光明正大休息——我效率高我先歇了', calibration: { d1: +4, d4: -3 } },
      { value: 'D', text: '不摸鱼，我就是最卷的那个', calibration: { d1: +5, d5: +3 } }
    ]
  },
  {
    id: 'q15',
    question: '收到一条暧昧消息，你第一反应是？',
    affects: ['d2', 'd4'],
    options: [
      { value: 'A', text: '心跳加速——冷静——该怎么回在线等', calibration: { d2: +5, d4: -2 } },
      { value: 'B', text: '分析 ta 是什么意思，图什么', calibration: { d2: -3, d4: +5 } },
      { value: 'C', text: '截图发闺蜜群一起分析', calibration: { d2: +2, d3: +4 } },
      { value: 'D', text: '已读不回，装作没看到', calibration: { d2: -4, d3: -3 } }
    ]
  },
  {
    id: 'q16',
    question: '你的人生信条更接近？',
    affects: ['d5', 'd1'],
    options: [
      { value: 'A', text: '来都来了，不留遗憾', calibration: { d1: +4, d2: +3 } },
      { value: 'B', text: '安全第一，稳中求胜', calibration: { d5: +5, d4: +3 } },
      { value: 'C', text: '开心就好，其他不重要', calibration: { d5: -4, d2: +5 } },
      { value: 'D', text: '尽人事，听天命', calibration: { d5: 0, d4: 0 } }
    ]
  }
]

/**
 * 问卷全局配置
 */
export const QUIZ_CONFIG = {
  totalQuestions: 16,
  skipEnabled: true,
  skipLabel: '不想答题，直接看结果',
  skipHint: '跳过问卷也能得出结果，但加几道题会让它更像你',
  animationDelay: 300
}
