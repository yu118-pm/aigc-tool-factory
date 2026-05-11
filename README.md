# AIGC Tool Factory

标准化底座生产个性化工具 — 集成 A+ 图组、详情图、电商视频和 AI 调色四个 AIGC 工具的前端 Demo。

## 在线预览

部署到 Vercel 后可直接查看 UI 和工具工作流。实际图片生成需连接后端服务。

## 本地运行

```bash
python3 server.py
```

访问 http://127.0.0.1:8011/tool-factory-demo/

## 项目结构

```
├── index.html        # 入口
├── app.js            # 前端逻辑
├── styles.css        # 样式
├── server.py         # 后端 API (本地运行)
├── assets/           # 示例图片
├── vercel.json       # Vercel 部署配置
└── generated/        # 生成结果输出 (gitignore)
```

## 连接后端 API

前端通过 `window.__API_BASE__` 配置后端地址。本地运行时默认为空（同源）。

如需连接远程后端，在 `index.html` 的 `<script>` 标签前添加：

```html
<script>window.__API_BASE__ = "https://your-backend-server.com";</script>
```

## 工具说明

| 工具 | 输入 | 输出 |
|------|------|------|
| 传盛A+&效果图 | 正面 SKU 图(多张)、背面图(可选)、尺码表(可选) | 主图 / 细节图 / 尺寸图 / 多场景图 / 颜色展示图 |
| A+详情 | 正面图(多张)、背面/第二正面图(可选)、尺码表(可选) | 模特图 / 细节图 / 尺寸图 / 多规格图 |
| AI 电商视频 | 商品图、卖点、人群 | 视频规划 / 分镜 / Prompt |
| AI 调色 | 产品图、参考色图 | 调色图 / 色彩分析 |
