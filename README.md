# MomoBloom 页面效果源码合集

这个仓库保存三个已经独立验证过的网页效果。朋友克隆仓库后，可以分别运行它们，再在新的应用壳中编排页面顺序与交互逻辑。

> 当前仓库的目标是“保留每个效果的可复刻源码”，不是把三个页面强行耦合成一个成品应用。

## 源码对应关系

| Codex 任务 ID | 效果 | 源码位置 | 本地地址 |
| --- | --- | --- | --- |
| `019f9ab8-9baa-7cc1-aa06-387652e0ef8f` | 开场视频、小精灵过渡、2.5D 加载画面与真实加载状态衔接 | [`demos/flower-intro`](demos/flower-intro)；最终进入的 3D 场景位于仓库根目录 | `http://127.0.0.1:4173/loading-handoff-test.html` |
| `019f9a92-55e1-7df0-bf67-342b079e90fd` | 紫花/粉花 720×720 帧序列动画，速度与清晰度版本 | [`demos/flower-intro`](demos/flower-intro) | `http://127.0.0.1:4173/` |
| `019f9b0b-2dbe-7021-8bb0-608d5ba6accc` | 语音转写清理、受控 Prompt、日记 JSON 校验、本地保存与蓝色手写卡片渲染 | [`demos/handwriting-card`](demos/handwriting-card) | `http://127.0.0.1:4317/` |
| — | 可复用 React / Three.js 小精灵 3D 场景 | 仓库根目录的 [`src`](src)、[`demo`](demo) 与 [`assets`](assets) | `http://127.0.0.1:4188/` |

前两个任务共用 `demos/flower-intro`，因为双花动画后来被用作开场/加载衔接页面的一部分。它们不是缺失了两个目录，而是同一条视觉链路的两个阶段。

## 一次克隆，分别运行

环境要求：

- Node.js 20 或更高版本
- npm 10 或更高版本
- 支持 WebGL 的现代浏览器

```powershell
git clone https://github.com/mmy-001/MomoBloom-3D-Interactive.git
cd MomoBloom-3D-Interactive
npm install
```

### 1. 运行 3D 场景

```powershell
npm run dev -- --port 4188
```

- 完整演示：<http://127.0.0.1:4188/>
- 可嵌入页面：<http://127.0.0.1:4188/?embed=1>
- 高画质预览：<http://127.0.0.1:4188/?embed=1&profile=quality>

### 2. 运行开场与双花动画

```powershell
npm run demo:flower
```

- 双花动画：<http://127.0.0.1:4173/>
- 开场/加载衔接：<http://127.0.0.1:4173/loading-handoff-test.html>
- 视频匹配实验：<http://127.0.0.1:4173/video-match-test.html>

### 3. 运行手写卡片

```powershell
npm run demo:card
```

- 语音日记手写卡片：<http://127.0.0.1:4317/>

## 给重构者的拼装边界

建议新增一个应用壳，只负责页面路由和状态编排，不要直接改坏三个已经验证过的效果：

```text
开场视频/双花动画
        ↓
真实资源加载进度
        ↓
3D 场景首帧 onReady
        ↓
业务页面或手写卡片
```

关键约定：

- 3D 场景已有 `onReady`，页面只有在第一帧真实渲染后才进入完成状态。
- 加载进度必须来自实际资源加载，不要用固定计时器伪造 100%。
- 语音识别服务只提供原始转写；后端大模型按 `diary-card.v1` 返回结构化日记 JSON，前端负责校验、字号、换行、安全区域、墨色、动画与本地保存。
- 视频、帧序列、字体、底图和 GLB 运行资源已经随源码保存，运行时不依赖本机绝对路径。
- API 密钥、Cloudflare Token 和模型密钥只能配置为本地或部署环境变量，不能提交进 Git。

## 验证

```powershell
npm run verify
```

这个命令会依次执行：

- 3D 组件测试、类型检查和库构建；
- 双花/开场 Demo 的测试；
- 手写卡片 Demo 的测试。

## 部署建议

- GitHub：保存源码、版本历史和 Pull Request。
- Cloudflare Workers Static Assets：部署最终拼装后的网页和 API。
- Cloudflare R2：正式环境托管较大的视频、GLB 或用户上传文件。

当前仓库先保留完整运行素材，确保朋友离线克隆后能够复刻效果。完成最终拼装后，可以把大体积媒体迁移到 R2，并在仓库中保留资源清单、校验值和上传脚本。
