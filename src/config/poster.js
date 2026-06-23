/**
 * ⑦ 海报模板配置（Phase 3 启用）
 * ================================
 * 分享海报的视觉参数和布局配置
 */

export const POSTER_CONFIG = {
  // 海报尺寸
  width: 750,
  height: 1334,

  // 背景
  background: {
    color: '#F8F6F1',
    gradient: 'linear-gradient(135deg, #F8F6F1 0%, #FFF0F0 100%)'
  },

  // 二维码（占位，Phase 3 配置实际链接）
  qrcode: {
    url: 'https://example.com/test',
    size: 160
  },

  // 布局参数
  layout: {
    padding: 40,
    titleY: 100,
    radarY: 480,
    qrcodeY: 1100
  }
}
