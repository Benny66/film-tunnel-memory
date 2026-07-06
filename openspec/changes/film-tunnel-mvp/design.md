## Context

情侣胶片时光隧道是一个全新的移动端 H5 应用，目标是为情侣提供一个私密的、有胶片仪式感的票根记忆收藏工具。当前没有任何已有代码，从零开始构建。

技术约束：
- 移动端优先，需要完整的触摸交互支持
- 产品定位为个人/情侣私用工具，非多用户平台
- 前后端分离架构
- 七牛云作为唯一的外部存储服务

## Goals / Non-Goals

**Goals:**
- 实现流畅的横向胶片卷轴浏览体验（拖拽 + 惯性 + 视差）
- 实现完整的票根 CRUD 流程（拍照 → 裁切 → 录入 → 浏览 → 编辑/删除）
- 实现高品质的胶片视觉效果（齿孔、颗粒噪点、暗色调）
- 实现票根详情弹窗的共享元素展开动画
- 支持语音录制作为记忆介质
- iOS Safari 完整兼容

**Non-Goals:**
- 不做社交分享功能
- 不做多图/视频上传
- 不做主题切换或会员体系
- 不做时间胶囊功能
- 不做双人协作（单账户模式）
- 不做 PWA 或离线缓存（MVP 阶段）

## Decisions

### 1. 横向滚动方案：Embla Carousel + GSAP 分层

**选择**：Embla Carousel 负责滚动物理（拖拽、惯性、吸附），GSAP 负责视觉效果（齿孔位移、视差、入场动画）。

**替代方案**：
- GSAP ScrollTrigger 全包：移动端"上下滑 → 水平移"的映射在纯触摸设备上体验不自然，且需要自建触摸手势处理
- Flickity：物理感最好，但无 Vue3 官方适配器，维护活跃度下降
- CSS scroll-snap：零依赖但无惯性衰减，无物理感

**理由**：Embla 轻量（~6KB）、有 Vue3 官方包、提供 scrollProgress() API 可直接驱动 GSAP 视差层。职责分离清晰——Embla 不需要知道"胶片"，GSAP 不需要处理触摸。

### 2. Embla 关键配置

```
axis: 'x'                    横向滚动
align: 'center'              当前票根居中
dragFree: true               自由拖拽（有惯性）
loop: false                  时间线不循环
containScroll: 'trimSnaps'   边界处理
skipSnaps: false             不跳过吸附点
```

### 3. 胶片视觉分层架构

四层堆叠，各层独立驱动：

| z-index | 层 | 驱动方式 | 速率 |
|---------|------|----------|------|
| 100 | 颗粒噪点 | CSS animation | 固定不跟随 |
| 30 | 票根卡片 | Embla scroll | 1.0x |
| 20 | 胶片齿孔 | GSAP set() | 0.8x |
| 10 | 视差背景 | GSAP set() | 0.3x |

视差通过 Embla 的 `on('scroll')` 事件驱动：读取 `scrollProgress()` (-1~1)，乘以各层速率系数，用 `gsap.set()` 更新 `translateX`。

### 4. 票根详情弹窗：GSAP FLIP 共享元素展开

**选择**：记录点击卡片的 boundingRect，创建弹窗后用 GSAP 从卡片位置动画到弹窗目标位置。

**动画三阶段**（总 600ms）：
- Phase 1 (0-200ms)：照片从卡片位置 scale up 到弹窗位置 + 背景模糊
- Phase 2 (200-400ms)：文字信息从下方 stagger 滑入
- Phase 3 (400-600ms)：交互就绪

关闭动画反向执行，额外支持向下滑动手势关闭。

### 5. 图片裁切：vue-advanced-cropper

**选择**：vue-advanced-cropper，固定 3:4 裁切比例。

**替代方案**：cropperjs — 社区更大但 Vue3 需 wrapper，自定义能力较弱。

**理由**：原生 Vue3 Composition API 支持，移动端触摸体验优秀，stencil 系统可自定义裁切框外观。3:4 固定比例保证胶片视觉一致性。

### 6. 语音录制：MediaRecorder API

**选择**：直接使用浏览器原生 MediaRecorder API。

**格式兼容**：
- Chrome/Firefox → `audio/webm;codecs;opus`
- Safari → `audio/mp4` (AAC)

**录制时长限制**：最长 60 秒。

**iOS 关键注意事项**：
- Safari 14.5+ 支持 MediaRecorder（2021年4月后，覆盖率足够）
- AudioContext.resume() 必须在用户手势事件中调用
- 回放预览用 AudioContext 而非 `<audio>` 元素（规避 iOS 静音模式问题）

### 7. 登录鉴权：固定账密 + JWT

**选择**：用户名密码存储在 `.env` 文件，后端比对后签发 JWT。

**替代方案**：SMS 短信验证 — 需要短信服务商、费用、验证码生命周期管理，对个人工具来说过度。

**理由**：产品定位为个人/情侣私用，账密足够。JWT 无状态，适合前后端分离 SPA。

### 8. 技术栈确认

**前端**：Vue 3 + Vite + TypeScript + GSAP + Embla Carousel + vue-advanced-cropper
**后端**：Python + FastAPI + PyJWT + qiniu SDK
**存储**：结构化数据 → SQLite（单文件，零运维）；图片/音频 → 七牛云
**样式**：原生 CSS（CSS Variables + 组件 scoped styles），不引入 UI 框架

### 9. 项目结构

```
film-tunnel-memory/
├── frontend/                    # Vue3 SPA
│   ├── src/
│   │   ├── views/
│   │   │   ├── Home.vue         # 首页（胶片卷轴）
│   │   │   ├── Login.vue        # 登录页
│   │   │   └── Profile.vue      # 个人中心
│   │   ├── components/
│   │   │   ├── film/
│   │   │   │   ├── FilmStrip.vue
│   │   │   │   ├── FilmSprocket.vue
│   │   │   │   ├── FilmGrain.vue
│   │   │   │   ├── FilmCard.vue
│   │   │   │   └── FilmParallax.vue
│   │   │   ├── detail/
│   │   │   │   └── TicketDetail.vue
│   │   │   ├── add/
│   │   │   │   ├── AddTicketPanel.vue
│   │   │   │   ├── PhotoCapture.vue
│   │   │   │   ├── PhotoCropper.vue
│   │   │   │   ├── TicketForm.vue
│   │   │   │   └── VoiceRecorder.vue
│   │   │   ├── filter/
│   │   │   │   └── CategoryFilter.vue
│   │   │   └── shared/
│   │   │       ├── UploadProgress.vue
│   │   │       └── AudioPlayer.vue
│   │   ├── composables/
│   │   │   ├── useFilmScroll.ts
│   │   │   ├── useLazyLoad.ts
│   │   │   ├── useFileUpload.ts
│   │   │   └── useVoiceRecord.ts
│   │   ├── api/                 # 后端请求封装
│   │   ├── stores/              # Pinia 状态管理
│   │   ├── styles/
│   │   │   └── film.css
│   │   └── router/
│   └── .env
├── backend/                     # Python FastAPI
│   ├── main.py
│   ├── routers/
│   │   ├── auth.py
│   │   └── tickets.py
│   ├── models/
│   ├── services/
│   │   └── qiniu_service.py
│   └── .env
└── openspec/
```

### 10. 票根数据模型

```
Ticket {
  id:          string (uuid v4)
  name:        string       # 票根名称（如"霸王别姬"），必填
  type:        enum         # transit | cinema | performance | travel，必填
  date:        date (ISO)   # 事件日期，格式 'YYYY-MM-DD'，必填
  story:       string?      # 文字故事（选填，最多 500 字）
  image_url:   string       # 七牛云图片 URL，必填
  audio_url:   string?      # 七牛云音频 URL（选填）
  created_at:  datetime     # ISO 8601，服务端生成
  updated_at:  datetime     # ISO 8601，每次更新时刷新
}
```

**类型枚举（固定 4 种，MVP 不扩展）：**

| 值 | 图标 | 中文 |
|---|---|---|
| transit | 🚇 | 交通 |
| cinema | 🎬 | 影院 |
| performance | 🎭 | 演出 |
| travel | ✈️ | 旅行 |

### 11. 数据库：SQLite

选择 SQLite，理由：个人工具零运维、单文件、性能足够。

```sql
CREATE TABLE tickets (
    id          TEXT PRIMARY KEY,        -- UUID v4
    name        TEXT NOT NULL,
    type        TEXT NOT NULL CHECK(type IN ('transit','cinema','performance','travel')),
    date        TEXT NOT NULL,           -- 'YYYY-MM-DD'
    story       TEXT,                    -- nullable, 应用层校验 ≤500 字
    image_url   TEXT NOT NULL,
    audio_url   TEXT,                    -- nullable
    created_at  TEXT NOT NULL,           -- ISO 8601 datetime
    updated_at  TEXT NOT NULL            -- ISO 8601 datetime
);

CREATE INDEX idx_tickets_date ON tickets(date);
CREATE INDEX idx_tickets_type ON tickets(type);
```

日期存为 TEXT ISO 格式（SQLite 官方推荐），排序正确且人可读。

### 12. API 设计决策

**不分页：** 个人工具票根数量在几十到几百，一次返回全部，按 date 升序排列。未来如需扩展再加分页。

**PUT 部分更新：** PUT /api/tickets/:id 只更新请求体中传了的字段，未传字段保持不变。

**硬删除：** DELETE 物理删除记录，不加 is_deleted 软删除字段。前端做确认弹窗拦截误操作。

**统一错误格式：** 使用 FastAPI 内置 HTTPException 的 `{ "detail": ... }` 格式。校验错误返回 400 + 字段级 detail 数组。

**响应格式：**
- 单对象：直接返回 Ticket 对象
- 列表：`{ "tickets": [...] }`
- 统计：`{ "total": N, "byType": { "transit": N, ... } }`

### 13. 七牛上传流程与 Key 生成

采用**后端预生成 key** 策略，存储路径逻辑集中在后端：

```
完整流程：
1. 前端 GET /api/upload/token → 后端返回 { token, domain, key }
   key 格式: tickets/{YYYY}/{MM}/{uuid}.{ext}
2. 前端直传七牛: PUT https://upload.qiniu.com
   Headers: { Authorization: "UpToken {token}" }
   Body: 文件 blob
3. 七牛返回 { key, hash }
4. 前端拼接完整 URL: https://{domain}/{key}
5. 前端 POST /api/tickets 携带 imageUrl (和可选 audioUrl)
```

### 14. 前端状态管理：乐观更新

Pinia store 采用乐观更新策略：

```
CRUD 操作流程：
1. 立即更新本地 store（用户感知即时响应）
2. 后台发 API 请求
3. 成功：不做额外操作（store 已更新）
4. 失败：回滚 store 状态 + 显示错误提示

本地缓存策略：
1. 首次加载：从 localStorage 读缓存 → 立即渲染
2. 同时发 API 请求 → 响应后更新 store + 写入缓存
3. CRUD 操作：乐观更新 store → 同步更新缓存
```

## Risks / Trade-offs

**[iOS Safari MediaRecorder 兼容性]** → Safari 14.5+ (2021.4) 才支持。若需兼容更早版本，需引入 RecordRTC polyfill。MVP 阶段假设 iOS 15+ 覆盖率已足够（2024年后占比 > 95%）。

**[SVG feTurbulence 性能]** → 颗粒噪点的 SVG filter 在低端设备上可能掉帧。缓解方案：提供 200x200 预渲染噪点 PNG 作为降级方案；移动端降低 opacity 或直接关闭动画。

**[七牛云依赖]** → 所有图片和音频存储依赖七牛。若七牛服务异常，整个上传功能不可用。MVP 阶段接受此风险。

**[单账户限制]** → 固定账密意味着只能一对情侣使用。若未来需要多用户，需要重构鉴权层。MVP 阶段足够。

**[Embla dragFree 模式下的懒加载]** → dragFree 模式下用户可以快速滑过大量票根，需要在 scroll 事件中做防抖的 IntersectionObserver 检查，避免加载过多图片。
