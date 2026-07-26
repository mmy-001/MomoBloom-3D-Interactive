# 语音日记手写卡片 Demo

对应 Codex 任务：

- `019f9b0b-2dbe-7021-8bb0-608d5ba6accc`

这个 Demo 将一段带口水词的模拟语音转写依次经过：

```text
轻度语音清理
  → 受控 Prompt 请求包
  → diary-card.v1 JSON
  → 运行时字段校验
  → 自适应字号与排版
  → 蓝色手写卡片渲染
  → localStorage 日记保存
```

当前版本使用本地模拟服务，来源会明确标记为 `local-simulated`，不会伪装成真实语音识别或大模型调用。

## 运行

从仓库根目录执行：

```powershell
npm run demo:card
```

也可以直接在本目录执行：

```powershell
npm start
```

打开 <http://127.0.0.1:4317/>。

## 主要源码

- `src/transcript.mjs`：保守删除口水词，保留否定、事件和情绪变化。
- `src/prompt-builder.mjs`：生成 `voice-diary.v1` Prompt 与未来 API 请求包。
- `src/diary-schema.mjs`：校验 `diary-card.v1` JSON、情绪枚举和动画安全值。
- `src/diary-service.mjs`：唯一服务适配入口 `processTranscript()`。
- `src/diary-storage.mjs`：最多保存最近 30 篇日记。
- `src/app.mjs`：按钮状态机、JSON 查看器、手写渲染和保存反馈。
- `assets/blue-floral-phone-blank-v2.png`：去除旧标题后的蓝色空白纸张模板。

## JSON 与 API 边界

未来接真实服务时，只替换 `processTranscript()` 内部传输层：

```js
fetch("/api/diary/refine", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(request),
});
```

请求继续使用 `voice-diary.v1`，响应继续使用 `diary-card.v1`。API Key 只能放在服务端环境变量中。

前端继续负责：

- 字段校验与默认值；
- 标题和正文的字数限制与字号分档；
- 标题、正文和署名安全区域；
- 字体、蓝灰墨色、pop 与逐字动画；
- 浏览器本地日记保存。

不要让图片模型直接生成中文文字成图，否则文字正确率和布局稳定性都无法保证。

## 验证

```powershell
npm test
```

测试覆盖语音清理、Prompt 契约、JSON 校验、服务适配、字号分档、保存上限和静态服务器路径安全。
