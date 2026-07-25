# MomoBloom 3D Interactive

可独立复用的 React / Three.js 3D 交互场景，包含：

- 铃兰云朵精灵和云海太阳茶杯两个 GLB 模型
- 用户提供的蓝色房间手机背景
- 点击跳跃、果冻形变、长按反馈、粒子、Duang 音效和设备振动
- 鼠标或触屏拖动旋转
- 自适应手机画面定位和按需渲染

## 本地体验

```powershell
cd "E:\file+desktop\hac\3D\MomoBloom-3D-Interactive"
npm install
npm run dev -- --port 4188
```

- 完整演示：<http://127.0.0.1:4188/>
- 可嵌入子页面：<http://127.0.0.1:4188/?embed=1>
- 原画质预览：<http://127.0.0.1:4188/?embed=1&profile=quality>

## 在其他 React 页面中引用

```powershell
npm install "file:E:\file+desktop\hac\3D\MomoBloom-3D-Interactive"
```

```tsx
import { MomoBloomScene } from "momo-bloom-3d";
import "momo-bloom-3d/style.css";

export function MomoBloomPage() {
  return (
    <MomoBloomScene
      performance="auto"
      sound
      vibration
      onReady={() => console.log("MomoBloom ready")}
    />
  );
}
```

单独使用一个模型：

```tsx
import { InteractiveSpirit } from "momo-bloom-3d";
import "momo-bloom-3d/style.css";

<InteractiveSpirit model="spirit" height={560} />;
```

## 性能档位

- `auto`：默认推荐。使用约 50% 几何量、1024 WebP 贴图和自适应 DPR。
- `balanced`：进一步限制 DPR，适合低功耗设备。
- `quality`：加载完整几何量和 2048 WebP 贴图，适合截图或高性能设备。

场景静止时停止 WebGL 连续重绘；交互、弹跳、粒子和旋转期间自动恢复渲染。

## 资源目录

```text
assets/
├─ backgrounds/blue-room-phone.png
└─ models/
   ├─ original/   原始 GLB，作为无损归档
   ├─ quality/    完整几何 + 2048 WebP
   └─ runtime/    默认运行时模型，约 50% 几何 + 1024 WebP
```

当前默认运行时模型：

- `spirit.optimized.glb`：1.07 MB（原始 36.06 MB）
- `spirit-base.optimized.glb`：1.12 MB（原始 30.88 MB）

重新生成运行时模型：

```powershell
npm run optimize:models
npm run inspect:assets
```

## 浏览器说明

- 浏览器会要求音效由第一次用户点击触发，这是正常的自动播放策略。
- 振动只会在支持 `navigator.vibrate` 的移动设备上生效。
- 若页面同时还有视频，建议让不可见的视频暂停，并优先使用 `performance="auto"`。
