# 先天人格测试

> 基于中国传统生辰文化的性格探索工具 | Vue3 + Vite SPA

## 🚀 快速开始

```bash
cd web             # 进入网页程序目录
npm install
npm run dev        # 开发 → http://localhost:5173
npm run build      # 生产构建
npm run preview    # 预览构建结果
```

## ⚙️ 二次开发指南

### 核心设计理念：内容即配置

所有可编辑内容集中在 `src/config/` 目录。**修改标签、描述、参数、题目都不需要动逻辑代码。**

### 常见修改场景

| 你想做什么 | 改哪个文件 | 怎么改 |
|-----------|-----------|--------|
| 新增/修改人格类型 | `src/config/types.js` | 在 `PERSONALITY_TYPES` 数组加/改一条 |
| 修改解读文案 | `src/config/types.js` | 改对应类型的 `tagline`/`behavior`/`talent`/`reminder` |
| 调整类型模板向量 | `src/config/types.js` | 改 `template: [D1,D2,D3,D4,D5]` |
| 修改题目或选项 | `src/config/questions.js` | 改 `QUESTIONS` 数组 |
| 调整算法权重 | `src/config/algorithm.js` | 改 `weights` 对象 |
| 改UI文案（标题、按钮等） | `src/config/wording.js` | 改 `UI_WORDING` 对象 |
| 修改禁止词/替换词 | `src/config/wording.js` | 改 `UI_WORDING.forbidden` |
| 修改维度名称 | `src/config/dimensions.js` | 改 `DIMENSIONS` 数组中对应项 |
| 配置产品推荐 | `src/config/products.js` | Phase 4 启用 |

### 项目结构

```
先天人格测试项目/
├── web/               ← 🔧 网页程序（Vite + Vue3）
│   ├── src/
│   │   ├── config/      # 知识库（纯数据配置，不改代码）
│   │   ├── engine/      # 算法引擎
│   │   ├── composables/ # 状态管理
│   │   ├── pages/       # 页面
│   │   ├── components/  # 通用组件
│   │   └── utils/       # 工具函数
│   ├── public/
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
└── docs/              ← 📄 文档
    ├── README.md
    └── 先天人格测试-实施文档.md
```

```
web/src/
├── config/           ← 🔧 知识库（纯数据配置，不改代码）
│   ├── dimensions.js   # 五维定义
│   ├── types.js        # 12+人格类型（核心）
│   ├── questions.js    # 8题问卷
│   ├── algorithm.js    # 算法参数
│   ├── wording.js      # UI文案/禁止词
│   ├── products.js     # 产品推荐（Phase4）
│   ├── poster.js       # 海报模板（Phase3）
│   └── index.js        # 统一导出
├── engine/           ← 🧮 算法引擎（八字/五行/五运六气/融合/匹配）
│   ├── bazi.js         # 八字排盘
│   ├── wuxing.js       # 五行旺衰
│   ├── wuyunliuqi.js   # 五运六气
│   ├── fusion.js       # 三系统融合
│   └── matcher.js      # 类型匹配
├── composables/      # 状态管理
│   └── usePersonality.js
├── pages/            ← 📄 页面
│   ├── Home.vue        # 首页
│   ├── BirthInfo.vue   # 出生信息输入
│   ├── Loading.vue     # 加载动画
│   └── Result.vue      # 结果页
├── components/       # 通用组件
│   ├── RadarChart.vue  # 五维雷达图
│   └── QuizProgress.vue # 答题进度条
├── utils/
│   ├── camouflage.js   # 伪装话术生成
│   └── analytics.js    # 反馈收集
├── App.vue
├── main.js
└── style.css
```

### 技术栈

| 依赖 | 用途 |
|------|------|
| Vue 3 | 前端框架 |
| Vite | 构建工具 |
| TailwindCSS 4 | 样式 |
| Chart.js | 五维雷达图 |
| lunar-javascript | 八字排盘（农历/干支/十神） |
| vue-router 4 | 单页路由 |

### 隐私设计

- 所有计算在浏览器本地完成，不上传服务器
- 不注册、不登录、不收集个人身份信息
- 用户出生信息只存在于内存中

### 分期计划

- **Phase 1** ✅ 核心链路（首页→输入→加载→结果）+ 算法引擎 + 配置知识库
- **Phase 2** ⏳ 8题校准问卷 + 伪装话术（100%完成）
- **Phase 3** ⏳ 分享海报 + 裂变 + 反馈
- **Phase 4** ⏳ 产品推荐位 + 商业联动
- **Phase 5** ⏳ AI增强（DeepSeek API 个性化解读）
