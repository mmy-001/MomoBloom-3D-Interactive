# 开场与双花动画 Demo

这个目录对应两个连续任务：

- `019f9a92-55e1-7df0-bf67-342b079e90fd`：紫花/粉花视频抽帧后的高清序列动画。
- `019f9ab8-9baa-7cc1-aa06-387652e0ef8f`：开场视频、小精灵、2.5D 加载画面和 3D 页面加载衔接。

## 运行

从仓库根目录执行：

```powershell
npm run demo:flower
```

也可以直接在本目录执行：

```powershell
npm start
```

页面：

- `/`：双花动画。
- `/loading-handoff-test.html`：开场与加载衔接测试。
- `/video-match-test.html`：视频与页面色彩、节奏匹配测试。

## 运行资源

- `assets/frames`：紫花 720×720 WebP 帧序列。
- `assets/pink-frames`：粉花 720×720 WebP 帧序列。
- `assets/video-match`：开场视频、背景、小精灵与加载核心素材。
- `src`：播放、加载状态和页面渲染逻辑。
- `tests`：素材完整性、时序与状态机测试。

最终拼装时，可以保留这里的视觉和状态机代码，把跳转目标替换成仓库根目录导出的 `MomoBloomScene`。
