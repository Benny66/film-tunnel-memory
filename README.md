# 🎞️ 胶片时光隧道

情侣票根记忆收藏 H5 应用。以复古胶片卷轴的形式，记录一起经历的电影票、交通卡、演出票、旅行门票。

## ✨ 特性

- **横向胶片卷轴** — Embla Carousel + GSAP 视差，阻尼拖拽、齿孔动画、颗粒噪点
- **票根 CRUD** — 拍照/相册上传 → 3:4 裁切 → 信息录入 → 时间线浏览 → 编辑/删除
- **双介质记忆** — 文字故事（500 字）+ 语音录制（60 秒）
- **沉浸详情** — GSAP FLIP 共享元素展开动画，滑动关闭
- **分类筛选** — 🚇 交通 / 🎬 影院 / 🎭 演出 / ✈️ 旅行
- **私密设计** — 无社交、无广告、无多用户
- **iOS Safari 适配** — MediaRecorder 兼容、safe-area、触摸优化

## 🛠️ 技术栈

| 层 | 技术 |
|---|------|
| 前端 | Vue 3 + TypeScript + Vite |
| 动画 | GSAP (视差/齿孔/FLIP 动画) |
| 滚动 | Embla Carousel (拖拽/惯性/吸附) |
| 裁切 | vue-advanced-cropper (3:4 固定比例) |
| 状态 | Pinia (乐观更新 + localStorage 缓存) |
| 后端 | Python + FastAPI + PyJWT |
| 数据库 | SQLite |
| 存储 | 七牛云对象存储 |

## 🚀 快速开始

### 1. 配置环境变量

```bash
# 后端
cp backend/.env.example backend/.env
# 编辑 backend/.env，填入你的配置：
# AUTH_USERNAME=couple
# AUTH_PASSWORD=your-password
# JWT_SECRET=your-secret
# QINIU_ACCESS_KEY=xxx
# QINIU_SECRET_KEY=xxx
# QINIU_BUCKET=xxx
# QINIU_DOMAIN=xxx
```

### 2. 启动后端

```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python main.py
# 运行在 http://localhost:8000
```

### 3. 启动前端

```bash
cd frontend
npm install
npm run dev
# 运行在 http://localhost:3000
```

### 4. 登录

打开 `http://localhost:3000`，使用 `.env` 中配置的账密登录。

## 📁 项目结构

```
film-tunnel-memory/
├── frontend/                        # Vue3 SPA
│   └── src/
│       ├── views/                   # 页面
│       │   ├── Login.vue            # 登录页
│       │   ├── Home.vue             # 首页（胶片卷轴）
│       │   └── Profile.vue          # 个人中心
│       ├── components/
│       │   ├── film/                # 胶片核心组件
│       │   │   ├── FilmStrip.vue    # Embla 卷轴容器
│       │   │   ├── FilmCard.vue     # 票根卡片
│       │   │   ├── FilmSprocket.vue # 齿孔层
│       │   │   ├── FilmParallax.vue # 视差背景
│       │   │   └── FilmGrain.vue    # 颗粒噪点
│       │   ├── detail/
│       │   │   └── TicketDetail.vue # 详情弹窗
│       │   ├── add/
│       │   │   ├── AddTicketPanel.vue  # 底部面板
│       │   │   ├── PhotoCapture.vue    # 拍照/相册
│       │   │   ├── PhotoCropper.vue    # 图片裁切
│       │   │   ├── TicketForm.vue      # 信息表单
│       │   │   └── VoiceRecorder.vue   # 语音录制
│       │   ├── filter/
│       │   │   └── CategoryFilter.vue  # 分类筛选
│       │   └── shared/
│       │       ├── AudioPlayer.vue     # 音频播放器
│       │       └── UploadProgress.vue  # 上传进度
│       ├── composables/
│       │   ├── useFilmScroll.ts     # Embla + GSAP 连接
│       │   ├── useVoiceRecord.ts    # MediaRecorder 录音
│       │   ├── useFileUpload.ts     # 七牛直传上传
│       │   └── useTicketTypes.ts    # 类型枚举
│       ├── stores/
│       │   ├── auth.ts              # JWT 鉴权状态
│       │   └── tickets.ts           # 票根数据 (乐观更新)
│       ├── api/index.ts             # Axios + 拦截器
│       └── router/index.ts          # Vue Router + 路由守卫
├── backend/                         # Python FastAPI
│   ├── main.py                      # 入口 + CORS
│   ├── config.py                    # 环境变量
│   ├── auth.py                      # JWT 签发/验证
│   ├── database.py                  # SQLite schema
│   ├── models/schemas.py            # Pydantic 数据模型
│   └── routers/
│       ├── auth.py                  # POST /api/login
│       └── tickets.py               # CRUD + stats + upload token
└── openspec/                        # 设计文档
    └── changes/film-tunnel-mvp/
        ├── proposal.md
        ├── design.md
        ├── specs/
        └── tasks.md
```

## 🔌 API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/login` | 登录，返回 JWT |
| GET | `/api/tickets` | 票根列表（?type= 筛选） |
| POST | `/api/tickets` | 创建票根 |
| GET | `/api/tickets/:id` | 获取单个票根 |
| PUT | `/api/tickets/:id` | 部分更新票根 |
| DELETE | `/api/tickets/:id` | 删除票根 |
| GET | `/api/tickets/stats` | 统计数据 |
| GET | `/api/upload/token?ext=` | 获取七牛上传凭证 |

所有 `/api/tickets*` 接口需要 `Authorization: Bearer <token>` 请求头。

## 🎨 设计规范

| 元素 | 值 |
|------|-----|
| 背景色 | `#0a0a0a` |
| 卡片底色 | `#f5f0e8` (老纸米色) |
| 强调色 | `#c4a35a` (金色) |
| 文字主色 | `#e8e0d0` |
| 票根比例 | 3:4 (宽:高) |
| 视差速率 | 背景 0.3x / 齿孔 0.8x / 卡片 1.0x |
| 触摸目标 | ≥ 44px (iOS HIG) |

## 📱 移动端适配

- `100dvh` 动态视口高度（解决 Safari 工具栏遮挡）
- `env(safe-area-inset-*)` 刘海屏/灵动岛安全区
- `@media (pointer: coarse)` 触摸设备最小高度 44px
- `@media (max-width: 380px)` 小屏幕卡片/网格适配
- `-webkit-overflow-scrolling: touch` 惯性滚动
- MediaRecorder Safari AAC 格式降级
