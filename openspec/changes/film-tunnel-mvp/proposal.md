## Why

情侣之间共同经历的票根（电影票、交通卡、演出票、旅行门票）承载着独特的情感记忆，但这些纸质凭证会随时间褪色、丢失。需要一个私密的、有仪式感的数字化工具，让两个人的共同记忆以"胶片时光隧道"的形式永久保存，支持照片、文字故事和语音录制三种记忆介质。

## What Changes

- 新建完整的 Vue3 SPA 项目，实现横向胶片卷轴浏览体验
- 实现固定账密登录（.env 配置），替代 SMS 短信验证，降低实现复杂度
- 实现票根 CRUD 全流程：拍照/相册上传 → 裁切 → 填写信息 → 保存 → 浏览 → 编辑/删除
- 实现横向胶片滚动交互：Embla Carousel 处理拖拽物理 + GSAP 处理视觉动效（视差、齿孔、颗粒噪点）
- 实现票根详情弹窗：GSAP FLIP 共享元素展开动画
- 实现语音录制功能：MediaRecorder API，最长 60 秒，iOS Safari 兼容
- 实现分类筛选：交通、影院、演出、旅行四大类别
- 实现个人中心：统计信息、票根管理（编辑/删除）
- Python 后端：账密鉴权（JWT）、票根 CRUD API、文件上传代理
- 七牛云存储：票根图片和语音文件

## Capabilities

### New Capabilities
- `film-strip-scroll`: 横向胶片卷轴浏览，包含 Embla 拖拽滚动、齿孔动画、视差背景、颗粒噪点四层视觉系统
- `ticket-detail`: 票根详情弹窗，GSAP FLIP 共享元素展开动画，支持文字故事和语音播放
- `ticket-capture`: 票根录入流程，包含拍照/相册选择、图片裁切（vue-advanced-cropper）、信息表单、语音录制
- `auth-login`: 固定账密登录，.env 配置凭据，JWT 鉴权
- `ticket-api`: Python 后端票根 CRUD API、分类查询、文件上传代理
- `profile-center`: 个人中心，统计信息展示、票根列表管理

### Modified Capabilities
（无，这是全新项目）

## Impact

- **新建前端项目**：Vue3 + Vite + TypeScript，完整 SPA
- **新建后端项目**：Python (FastAPI)，RESTful API
- **外部依赖**：七牛云对象存储（图片/音频）、短信服务（已移除，改用账密）
- **新增 npm 依赖**：embla-carousel-vue、gsap、vue-advanced-cropper（内含 cropperjs）
- **新增 Python 依赖**：fastapi、uvicorn、pyjwt、qiniu（七牛 SDK）
- **部署**：前端静态部署 + Python 后端服务
