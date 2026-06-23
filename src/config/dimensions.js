/**
 * ① 五维人格维度定义
 * ====================
 * 修改此文件可改变：维度名称、描述文本、对应五行色、维度权重
 * 不涉及算法逻辑，纯数据配置
 */

export const DIMENSIONS = [
  {
    id: 'd1',
    key: 'action',
    label: '行动力',
    shortLabel: '动力',
    emoji: '⚡',
    wuxing: '木',
    wuxingColor: '#4CAF50',
    description: {
      low: '随遇而安，能躺着不坐着',
      mid: '看情况，该动就动',
      high: '目标驱动，闲不住'
    }
  },
  {
    id: 'd2',
    key: 'emotion',
    label: '情感底色',
    shortLabel: '情感',
    emoji: '❤️',
    wuxing: '火',
    wuxingColor: '#F44336',
    description: {
      low: '冷静克制，情绪波动小',
      mid: '正常范围，能收能放',
      high: '热情外放，感染力强'
    }
  },
  {
    id: 'd3',
    key: 'social',
    label: '社交模式',
    shortLabel: '社交',
    emoji: '💬',
    wuxing: '水',
    wuxingColor: '#2196F3',
    description: {
      low: '独处充电，社交耗电',
      mid: '弹性社交，看人下菜',
      high: '社交满电，局王体质'
    }
  },
  {
    id: 'd4',
    key: 'thinking',
    label: '思维风格',
    shortLabel: '思维',
    emoji: '🧠',
    wuxing: '金',
    wuxingColor: '#FFD700',
    description: {
      low: '直觉派，凭感觉做决定',
      mid: '混合型，看场景切换',
      high: '逻辑流，凡事讲道理'
    }
  },
  {
    id: 'd5',
    key: 'value',
    label: '价值取向',
    shortLabel: '价值',
    emoji: '🎯',
    wuxing: '土',
    wuxingColor: '#FF9800',
    description: {
      low: '理想主义，情怀优先',
      mid: '中间派，看情况站队',
      high: '现实主义，务实第一'
    }
  }
]

/**
 * 维度权重（用于曼哈顿距离计算）
 * 权重越高，该维度在类型匹配中的区分力越强
 */
export const DIMENSION_WEIGHTS = [1.0, 0.8, 0.8, 1.0, 0.9]
