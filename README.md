# AIGC Tool Factory

标准化底座生产个性化工具 — 集成 A+ 图组、详情图、电商视频和 AI 调色四个 AIGC 工具的前端 Demo。

## 架构

```
Vercel (前端静态)  ──API_BASE──→  Railway (server.py 后端)
                                     ├── 生图 API (nano-banana) → grsai.dakka.com.cn
                                     ├── 视频工具 → Dify Chatflow API
                                     └── 调色工具 → DashScope (Qwen-VL + 图像生成)
```

## 本地运行

```bash
pip install -r requirements.txt
python3 server.py
```

访问 http://127.0.0.1:8011/ 或 http://127.0.0.1:8011/tool-factory-demo/

## 部署

### 前端 → Vercel
1. GitHub 导入本仓库 → Framework Preset 选 Other → Deploy
2. 部署后在 `index.html` 中配置 `window.__API_BASE__` 指向后端地址

### 后端 → Railway
1. https://railway.app/new → 从 GitHub 导入本仓库
2. 配置环境变量（见下方）
3. Railway 自动识别 `Procfile` 并启动

### 环境变量（Railway）

| 变量 | 必填 | 说明 |
|------|------|------|
| `GENERATE_API_KEY` | ✅ | 生图 API Key (grsai.dakka.com.cn) |
| `DIFY_BASE_URL` | ✅ | Dify API 地址 (如 `https://api.dify.ai/v1`) |
| `DIFY_API_KEY` | ✅ | Dify Chatflow API Key |
| `DASHSCOPE_API_KEY` | ✅ | 阿里云 DashScope API Key |
| `PORT` | ❌ | Railway 自动注入 |

### 前端连接后端

在 `index.html` 的 `<script>` 标签前添加：

```html
<script>window.__API_BASE__ = "https://your-railway-app.up.railway.app";</script>
```

## 工具说明

| 工具 | 输入 | 输出 |
|------|------|------|
| 传盛A+&效果图 | 正面 SKU 图(多张)、背面图(可选)、尺码表(可选) | 主图 / 细节图 / 尺寸图 / 多场景图 / 颜色展示图 |
| A+详情 | 正面图(多张)、背面/第二正面图(可选)、尺码表(可选) | 模特图 / 细节图 / 尺寸图 / 多规格图 |
| AI 电商视频 | 商品图、卖点、人群 | 视频规划 / 分镜 / Prompt (通过 Dify) |
| AI 调色 | 产品图、参考色图 | 调色图 / 色彩分析 (通过 DashScope) |
