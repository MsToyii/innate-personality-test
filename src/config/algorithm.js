/**
 * ④ 算法可调参数
 * ===============
 * 【调参】改变此处数值即可调整算法行为，无需改引擎代码
 * 所有百分比值使用 0-1 的小数表示
 */

export const ALGORITHM_CONFIG = {
  // 两系统融合权重（能量调性 + 元素能量）
  // 五运六气不参与性格评分，只用于养生建议
  weights: {
    bazi: 0.60,
    wuxing: 0.40
  },

  // 一致性检测 & 校准幅度（能量调性 vs 元素能量）
  consistency: {
    high: { range: 0.05, multiplier: 0.6 },
    medium: { range: 0.10, multiplier: 1.0 },
    low: { range: 0.15, multiplier: 1.4 }
  },

  // 问卷校准值限幅（百分比）
  calibrationLimit: { min: -25, max: 25 },

  // 曼哈顿距离匹配阈值
  matchThreshold: 25,

  // Top2 显示阈值（第二匹配类型距离差在此范围内才显示）
  top2Threshold: 10,

  // 隐藏款触发条件
  hidden: {
    extremeThreshold: 95,
    balanceStdMax: 8
  },

  // 分数归一化范围
  scoreRange: { min: 0, max: 100 }
}
