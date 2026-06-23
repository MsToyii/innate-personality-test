/**
 * ⑥ 产品推荐映射（Phase 4 启用）
 * ================================
 * 根据五行属性或人格类型推荐祈福研究院产品
 */

/**
 * 五行 → 产品系列映射
 */
export const WUXING_PRODUCT_MAP = {
  '金': 'gold-series',
  '木': 'wood-series',
  '水': 'water-series',
  '火': 'fire-series',
  '土': 'earth-series'
}

/**
 * 人格类型 → 推荐产品 ID 列表
 */
export const PERSONALITY_PRODUCT_MAP = {
  't1': [],
  't2': [],
  't3': [],
  't4': [],
  't5': [],
  't6': [],
  't7': [],
  't8': [],
  't9': [],
  't10': [],
  't11': [],
  't12': []
}

/**
 * 产品详情（用于展示，可在 Phase 4 填充）
 */
export const PRODUCTS = [
  // {
  //   id: 'product-1',
  //   name: '祈福香薰·木系列',
  //   description: '...',
  //   image: '/images/product-1.png',
  //   link: 'https://shop.example.com/product-1',
  //   wuxing: '木',
  //   personalities: ['t1', 't2']
  // }
]
