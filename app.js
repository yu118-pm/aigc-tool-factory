const API_BASE = window.__API_BASE__ || "";

const images = {
  hero: "./assets/hero.jpg",
  hero2: "./assets/hero2.jpg",
  model: "./assets/model.png",
  detail: "./assets/detail.png",
  size: "./assets/size.png",
  multi: "./assets/multi.png",
  scene: "./assets/scene.png",
  color: "./assets/color.png",
  colorProduct: "./assets/color-product.jpg",
  colorReference: "./assets/color-reference.jpg",
  colorResult: "./assets/color-result.jpg"
};

const tools = [
  {
    name: "传盛A+&效果图",
    type: "A+ 图组",
    cover: images.hero,
    desc: "面向服装 A+ 主图、效果图和图组生成的工具资产。",
    schema: "正面图、背面图(可选)、尺码表图、多色SKU图、商品名称、人群、品牌名",
    outputs: "主图 / 细节图 / 尺寸图 / 多场景图 / 颜色展示图"
  },
  {
    name: "A+详情",
    type: "详情图组",
    cover: images.detail,
    desc: "服装详情图、尺寸图、多规格图和细节图生成工具。",
    schema: "正面图、背面/第二正面图、尺码表图、多规格SKU图、品类、输入模式、SKU数量",
    outputs: "模特图 / 细节图 / 尺寸图 / 多规格图"
  },
  {
    name: "AI 电商视频生成",
    type: "视频生成",
    cover: images.scene,
    desc: "围绕商品图、卖点和平台规范生成电商视频素材。",
    schema: "商品图、卖点脚本、平台、视频比例、时长",
    outputs: "短视频脚本 / 分镜 / 商品视频"
  },
  {
    name: "AI 调色",
    type: "图像处理",
    cover: images.colorResult,
    desc: "面向产品图和色卡的智能调色、配色和风格统一工具。",
    schema: "原图、目标色卡、保真强度、输出规格",
    outputs: "调色图 / 色彩方案 / 批量色卡"
  }
];

const state = {
  view: "home",
  step: 0,
  reviewTab: "prompt",
  drawer: false,
  promptKind: "aplus-main",
  selectedTool: tools[0].name,
  busy: "",
  error: "",
  errorScope: "",
  aplusEffectsResults: [],
  aplusDetailResults: [],
  videoResult: null,
  colorResult: null,
  colorTune: {
    overlayColor: "#8F3F34",
    colorOpacity: 0,
    maskBase: "none",
    maskBaseOpacity: 20,
    tolerance: 70,
    showMask: false
  }
};

const steps = [
  ["提交视觉标准", "品牌、图型、参考图"],
  ["AI 推导配置", "生成 prompt 配置包"],
  ["Review & 发布", "透明检查并发布"],
  ["使用工具", "终端用户批量生图"]
];

function render() {
  document.querySelector("#app").innerHTML = `
    <div class="app-shell">
      ${renderTopbar()}
      ${renderSidebar()}
      <main class="main">${renderMain()}</main>
      ${renderDrawer()}
    </div>
  `;
  bindEvents();
}

function renderTopbar() {
  return `
    <header class="topbar">
      <button class="brand brand-button" data-home>
        <div class="brand-mark">A</div>
        <div>
          <div class="brand-title">AIGC Tool Factory</div>
          <div class="brand-sub">标准化底座生产个性化工具</div>
        </div>
      </button>
      <div class="top-actions">
        <span class="status-pill"><span class="dot"></span>在线工作区</span>
        <button class="primary-button" data-new-tool>新建工具</button>
      </div>
    </header>
  `;
}

function renderSidebar() {
  if (state.view !== "create") {
    return `
      <aside class="sidebar">
        <p class="sidebar-title">工具工厂</p>
        <button class="step active" data-home>
          <span class="step-index">✓</span>
          <span>
            <span class="step-name">已有工具</span>
            <span class="step-desc">已发布的工具资产</span>
          </span>
        </button>
        <button class="step" data-new-tool>
          <span class="step-index">+</span>
          <span>
            <span class="step-name">新建工具</span>
            <span class="step-desc">进入工具发布流程</span>
          </span>
        </button>
      </aside>
    `;
  }

  return `
    <aside class="sidebar">
      <p class="sidebar-title">工具发布流程</p>
      ${steps.map((step, index) => `
        <button class="step ${state.step === index ? "active" : ""} ${state.step > index ? "done" : ""}" data-step="${index}">
          <span class="step-index">${state.step > index ? "✓" : index + 1}</span>
          <span>
            <span class="step-name">${step[0]}</span>
            <span class="step-desc">${step[1]}</span>
          </span>
        </button>
      `).join("")}
      <button class="secondary-button side-action" data-home>返回工具工厂</button>
    </aside>
  `;
}

function renderMain() {
  if (state.view === "create") return renderCreateFlow();
  if (state.view === "tool") return renderToolDetail();
  return renderHome();
}

function renderHome() {
  return `
    <section class="surface factory-hero">
      <div>
        <h1 class="screen-title">工具工厂</h1>
        <p class="screen-lead">管理已经发布的 AIGC 工具，也可以从视觉标准开始创建新的专属工具。</p>
      </div>
      <button class="primary-button" data-new-tool>新建工具</button>
    </section>
    <section class="tool-gallery">
      ${tools.map(tool => renderCoverTool(tool)).join("")}
      <button class="new-tool-card" data-new-tool>
        <span class="new-tool-plus">+</span>
        <strong>新建工具</strong>
        <span>提交视觉标准并发布为工具</span>
      </button>
    </section>
  `;
}

function renderCoverTool(tool) {
  return `
    <button class="cover-tool" data-open-tool="${tool.name}">
      <img src="${tool.cover}" alt="${tool.name}" />
      <span class="cover-shade"></span>
      <span class="cover-name">${tool.name}</span>
    </button>
  `;
}

function renderCreateFlow() {
  if (state.step === 0) return renderVisualStandard();
  if (state.step === 1) return renderAiPipeline();
  if (state.step === 2) return renderReview();
  return renderGenerator(false);
}

function renderVisualStandard() {
  return `
    <section class="surface">
      <h1 class="screen-title">提交视觉标准</h1>
      <p class="screen-lead">上传参考图、定义业务范围和约束规则，系统会把这些标准转成可发布的工具配置包。</p>
    </section>
    <section class="module">
      <div class="module-head">
        <h2 class="module-title">基础定位</h2>
        <span class="tag accent">已填写</span>
      </div>
      <div class="field-grid">
        <div class="field"><label>工具名称</label><input value="传盛 A+ 图生成器" /></div>
        <div class="field"><label>目标平台</label><input value="Amazon / 独立站 / Temu" /></div>
        <div class="field"><label>商品品类</label><input value="女装上衣 / 连衣裙 / 全品类服装" /></div>
        <div class="field"><label>输出图类型</label><input value="主图、细节图、尺寸图、多场景图、颜色展示图" /></div>
      </div>
    </section>
    <section class="module">
      <div class="module-head">
        <h2 class="module-title">视觉参考</h2>
        <span class="tag accent">已识别 18 张</span>
      </div>
      <div class="reference-grid">
        ${[images.hero, images.hero2, images.model, images.detail, images.size, images.multi].map(src => `<img src="${src}" alt="参考图" />`).join("")}
      </div>
    </section>
    <section class="module">
      <div class="field-grid">
        <div class="field"><label>风格补充描述</label><textarea>干净明亮的欧美电商杂志感，保留服装版型和颜色，画面适合 Amazon A+ 内容。</textarea></div>
        <div class="field"><label>约束规则</label><textarea>禁止价格、联系方式、第三方 Logo、虚假功能宣称；仅英文文案；符合亚马逊图片规范。</textarea></div>
      </div>
    </section>
    <div class="button-row"><button class="primary-button" data-next>开始 AI 推导</button></div>
  `;
}

function renderAiPipeline() {
  const pipeline = [
    ["分析参考图视觉风格", "识别出浅色背景、自然光、欧美模特、轻杂志感、大面积留白。"],
    ["拆解图型任务", "主图、细节图、尺寸图、多场景图、颜色图被拆成不同任务指令。"],
    ["生成版式 archetype 池", "为每类图生成 3-5 套可轮询注入的构图规则。"],
    ["生成终端输入 Schema", "把品牌开关和品类逻辑转成终端用户需要填写的变量。"],
    ["生成 Prompt 配置包", "组装全局风格、图型任务、版式变量、负向约束和输出规格。"]
  ];
  return `
    <section class="section-grid">
      <div class="module">
        <div class="module-head"><h2 class="module-title">AI 推导流水线</h2><span class="tag accent">运行中</span></div>
        <div class="pipeline">
          ${pipeline.map((item, index) => `
            <div class="pipeline-step">
              <div class="pipeline-icon">${index + 1}</div>
              <div><h3>${item[0]}</h3><p>${item[1]}</p></div>
              <div class="progress-line"></div>
            </div>
          `).join("")}
        </div>
      </div>
      <div class="module">
        <div class="module-head"><h2 class="module-title">推导结果摘要</h2><span class="tag">结构化配置</span></div>
        <div class="insight-grid">
          <div class="insight"><strong>视觉风格基底</strong><span>干净明亮 / 高级电商 / 欧美模特 / 留白 / 杂志感布光</span></div>
          <div class="insight"><strong>动态变量</strong><span>正面图、背面图(可选)、尺码表图、多色SKU图、商品名称、人群、品牌名</span></div>
          <div class="insight"><strong>组合策略</strong><span>固定 prompt + 图型任务 + archetype 轮询 + 用户变量</span></div>
        </div>
        <pre class="code">agent_config = {
  tool: "传盛 A+ 图生成器",
  image_types: ["main", "detail", "size", "scene", "color"],
  schema: ["sku_front", "sku_back?", "size_chart", "color_skus[]", "product_name", "target_audience", "brand_name?"],
  prompt_layers: ["global_style", "task", "archetype", "variables"]
}</pre>
      </div>
    </section>
    <div class="button-row"><button class="secondary-button" data-prev>上一步</button><button class="primary-button" data-next>进入 Review</button></div>
  `;
}

function renderReview() {
  const tabs = {
    prompt: "Prompt 结构",
    rules: "图型规则",
    form: "终端表单"
  };
  return `
    <section class="module">
      <div class="module-head">
        <h2 class="module-title">Review & 发布</h2>
        <span class="tag accent">Prompt 透明可见</span>
      </div>
      <div class="review-layout">
        <div class="review-tabs">
          ${Object.entries(tabs).map(([key, label]) => `<button class="review-tab ${state.reviewTab === key ? "active" : ""}" data-review="${key}">${label}</button>`).join("")}
        </div>
        <div>${renderReviewTab()}</div>
      </div>
    </section>
    <div class="button-row"><button class="secondary-button" data-prev>上一步</button><button class="primary-button" data-next>发布并试用工具</button></div>
  `;
}

function renderReviewTab() {
  if (state.reviewTab === "rules") {
    return `
      <div class="section-grid">
        ${["主图：Hero 模特 + 安全文案区", "细节图：面料 / 工艺 / 领口特写", "尺寸图：尺码信息可视化", "多场景图：生活方式场景池", "颜色图：多 SKU 平铺展示"].map(text => `<div class="config-block" style="padding:14px"><strong>${text}</strong><p class="block-desc">每类图都有固定任务指令和可轮询版式池。</p></div>`).join("")}
      </div>
    `;
  }
  if (state.reviewTab === "form") {
    return `
      <div class="field-grid">
        ${["正面 SKU 图上传", "背面/第二角度图上传(可选)", "尺码表图上传", "多色 SKU 图上传(≥ 2 张)", "商品名称", "目标人群 / 卖点", "品牌名(可选)"].map(field => `<div class="field"><label>${field}</label><input value="发布后终端用户填写" /></div>`).join("")}
      </div>
      <p class="block-desc" style="margin-top:8px">输出图类型无需选择，批量生成整套图组（主图 / 细节图 / 尺寸图 / 多场景图 / 颜色展示图）。</p>
    `;
  }
  return `
    <div class="prompt-block"><h3>全局风格基底</h3><pre class="code">clean bright ecommerce lookbook, natural daylight, neutral background, editorial composition</pre></div>
    <div class="prompt-block"><h3>图型任务指令</h3><pre class="code">Generate an Amazon A+ main hero banner for apparel. Preserve garment silhouette, color and texture.</pre></div>
    <div class="prompt-block"><h3>动态注入</h3><pre class="code">{{COMPOSITION_ARCHETYPE}} + {{product_name}} + {{Target Audience}} + {{platform_rules}}</pre></div>
  `;
}

function renderToolDetail() {
  const tool = tools.find(item => item.name === state.selectedTool) || tools[0];
  if (tool.name === "传盛A+&效果图") return renderAplusEffectsTool(true);
  if (tool.name === "A+详情") return renderAplusDetailTool();
  if (tool.name === "AI 电商视频生成") return renderVideoTool();
  return renderColorTool();
}

function renderGenerator(inToolView = false) {
  return renderAplusEffectsTool(inToolView);
}

function fileSlot(id, label, desc, multiple = false, meta = "") {
  return `
    <label class="slot-upload">
      <input id="${id}" type="file" accept="image/*" ${multiple ? "multiple" : ""} />
      ${meta ? `<span class="slot-meta">${meta}</span>` : ""}
      <span class="slot-label">${label}</span>
      <span class="slot-desc">${desc}</span>
    </label>
  `;
}

function variableMap(rows) {
  return `
    <div class="variable-map">
      <div class="variable-map-title">Prompt 变量映射</div>
      ${rows.map(row => `
        <div class="variable-row">
          <code>${row[0]}</code>
          <span>${row[1]}</span>
          <strong>${row[2]}</strong>
        </div>
      `).join("")}
    </div>
  `;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function renderAplusEffectsTool(inToolView = false) {
  const promptMap = {
    "主图": ["1-主图.md", "HERO_SINGLE / HERO_ACCENT / MODULAR_COLLAGE"],
    "细节图": ["2-细节图.md", "CIRCLE_CALLOUT / FABRIC_MACRO / MOSAIC_TILE"],
    "尺寸图": ["3-尺寸图.md", "MODEL_TABLE / TABLE_DOMINANT / DIAGRAM"],
    "多场景图": ["4-多场景展示图.md", "FILMSTRIP / ASYMMETRIC / POLAROID"],
    "颜色展示图": ["5-颜色展示图.md", "DUAL_HERO_GRID / ROW_GRID / FLATLAY"]
  };
  const results = state.aplusEffectsResults;

  return `
    <section class="module">
      <div class="module-head">
        <div>
          <h2 class="module-title">传盛 A+ 图生成器</h2>
          <p class="block-desc">基于 <code>传盛A+&效果图/A+/prompts</code> 的五类图型 prompt，输入 SKU 与业务变量后批量生成 A+ 图组。</p>
        </div>
        <span class="tag accent">已发布工具</span>
      </div>
      <div class="tool-workbench">
        <div class="tool-form-panel">
          <div class="input-section-title">按 Prompt 变量上传</div>
          <div class="slot-grid">
            ${fileSlot("effects-front", "正面 SKU 图", "支持多张。每张对应一个 SKU / 颜色，用于各图型生成。", true, "图 1..N — 所有图型共用")}
            ${fileSlot("effects-back", "背面 / 第二角度图", "单张。主图和多场景图可选使用，展示服装背面角度。", false, "图 2 — 主图(可选)·多场景图(可选)")}
            ${fileSlot("effects-size", "尺码表图", "单张，可选。未上传则跳过尺寸图生成。", false, "可选 — 仅尺寸图")}
          </div>
          ${variableMap([
    ["图 1 (正面)", "正面 SKU 图", "主图 / 细节图 / 尺寸图 / 多场景图 / 颜色展示图"],
    ["图 2 (背面)", "背面或第二角度", "主图(可选) / 多场景图(可选)"],
    ["尺码表图", "商家尺寸表图片", "尺寸图(必需)"]
  ])}
          <div class="field" style="margin-top:12px"><label>商品名称</label><input id="effects-product" value="Summer V Neck Tank Top" /></div>
          <div class="field" style="margin-top:12px"><label>目标人群 / 卖点</label><textarea id="effects-audience">women, casual vacation and daily commute; lightweight, breathable, easy to match.</textarea></div>
          <div class="field" style="margin-top:12px"><label>品牌名</label><input id="effects-brand" placeholder="可选" /></div>
          <div class="input-section-title" style="margin-top:14px">批量输出图型（整套生成，无需选择）</div>
          <div class="tag-row">
            ${["主图", "细节图", "尺寸图", "多场景图", "颜色展示图"].map(item => `<span class="tag accent">${item}</span>`).join("")}
          </div>
          ${state.error && state.errorScope === "effects" ? `<p class="error-line">${escapeHtml(state.error)}</p>` : ""}
          <button class="primary-button" style="width:100%; margin-top:14px" data-generate-effects ${state.busy ? "disabled" : ""}>
            ${state.busy === "effects" ? "批量生成中，正在依次调用生图模型..." : "批量生成整套 A+ 图组"}
          </button>
        </div>
        <div class="tool-result-panel">
          <div class="module-head compact-head">
            <h3 class="module-title">生成结果</h3>
            <span class="tag">${results.length} 张图</span>
          </div>
          <div class="results-grid">
          ${results.length ? results.map((item) => {
    const [promptFile, archetype] = promptMap[item.task] || ["prompt.md", "custom"];
    return `
            <article class="result-card">
              <img src="${item.imageUrl}" alt="${item.task}" />
              <div class="result-info">
                <span>
                  <span class="result-name">${item.task}</span>
                  <span class="result-sub">${promptFile}</span>
                </span>
                <button class="mini-link" data-drawer data-prompt="aplus-main">查看 Prompt</button>
              </div>
              <div class="result-meta">${archetype} · job ${item.jobId}</div>
            </article>
          `}).join("") : `<div class="empty-result">上传 SKU 图片后点击生成，结果会保存到 <code>tool-factory-demo/generated</code>。</div>`}
          </div>
        </div>
      </div>
    </section>
    <div class="button-row">
      ${inToolView ? `<button class="secondary-button" data-home>返回工具工厂</button>` : `<button class="secondary-button" data-prev>上一步</button><button class="primary-button" data-home>完成发布</button>`}
    </div>
  `;
}

function renderAplusDetailTool() {
  const promptMap = {
    "模特图": ["model-photo-cn.md", "M-L1 / M-L2 / M-L3"],
    "细节图": ["detail-photo-cn.md", "DT-L1 / DT-L2 / DT-L3"],
    "尺寸图": ["size-chart-cn.md", "SC-L1 ~ SC-L6"],
    "多规格图": ["multi-sku-cn.md", "2-SKU ~ 8-SKU 自适应"]
  };
  const results = state.aplusDetailResults;

  return `
    <section class="module">
      <div class="module-head">
        <div>
          <h2 class="module-title">A+详情图生成器</h2>
          <p class="block-desc">基于 <code>A+详情/提示词版本方案/新版prompt设计方案</code> 的新版 prompt 体系，按模特图、细节图、尺寸图、多规格图生成详情页素材。</p>
        </div>
        <span class="tag accent">已发布工具</span>
      </div>
      <div class="tool-workbench">
        <div class="tool-form-panel">
          <div class="input-section-title">按 Prompt 变量上传</div>
          <div class="slot-grid">
            ${fileSlot("detail-front", "正面图", "支持多张。每张对应一个 SKU，多规格图按数量映射。", true, "图 1..N — 所有图型共用")}
            ${fileSlot("detail-back", "背面图 / 第二正面图", "单张。模特图必需，尺寸图可选。front_back=背面，dual_front=第二颜色正面。", false, "图 2 — 模特图(必需)·尺寸图(可选)")}
            ${fileSlot("detail-size", "尺码表图", "单张，可选。未上传则跳过尺寸图生成。", false, "可选 — 仅尺寸图")}
          </div>
          ${variableMap([
    ["图 1 (正面)", "正面 SKU 图", "模特图 / 细节图 / 尺寸图 / 多规格图"],
    ["图 2 (背面)", "背面或第二正面图", "模特图(必需) / 尺寸图(可选)"],
    ["图 3 (尺码表)", "商家尺寸表图片", "尺寸图(必需)"]
  ])}
          <div class="field" style="margin-top:12px"><label>商品名称 / 品类</label><input id="detail-product" value="Women Satin Blouse" /></div>
          <div class="field-grid" style="margin-top:12px">
            <div class="field"><label>输入模式</label><select id="detail-mode"><option value="front_back">front_back（一正一背）</option><option value="dual_front">dual_front（双正面）</option></select></div>
            <div class="field"><label>SKU 数量</label><select id="detail-sku"><option>2</option><option>3</option><option selected>4</option><option>6</option><option>8</option></select></div>
          </div>
          <div class="field" style="margin-top:12px"><label>品牌名</label><input id="detail-brand" placeholder="可选" /></div>
          <div class="field" style="margin-top:12px"><label>目标人群</label><textarea id="detail-audience">women, clean premium ecommerce lookbook, daily commute and lifestyle scenes.</textarea></div>
          <div class="input-section-title" style="margin-top:14px">批量输出图型（整套生成，无需选择）</div>
          <div class="tag-row">
            ${["模特图", "细节图", "尺寸图", "多规格图"].map(item => `<span class="tag accent">${item}</span>`).join("")}
          </div>
          ${state.error && state.errorScope === "detail" ? `<p class="error-line">${escapeHtml(state.error)}</p>` : ""}
          <button class="primary-button" style="width:100%; margin-top:14px" data-generate-detail ${state.busy ? "disabled" : ""}>
            ${state.busy === "detail" ? "批量生成中，正在依次调用生图模型..." : "批量生成整套详情图组"}
          </button>
        </div>
        <div class="tool-result-panel">
          <div class="module-head compact-head"><h3 class="module-title">详情图组</h3><span class="tag">${results.length} 张图</span></div>
          <div class="results-grid">
            ${results.length ? results.map((item) => {
    const [promptFile, archetype] = promptMap[item.task] || ["prompt.md", "custom"];
    return `
              <article class="result-card">
                <img src="${item.imageUrl}" alt="${item.task}" />
                <div class="result-info">
                  <span><span class="result-name">${item.task}</span><span class="result-sub">${promptFile}</span></span>
                  <button class="mini-link" data-drawer data-prompt="aplus-detail">查看 Prompt</button>
                </div>
                <div class="result-meta">${archetype} · job ${item.jobId}</div>
              </article>
            `}).join("") : `<div class="empty-result">上传素材后点击生成，结果会保存到 <code>tool-factory-demo/generated</code>。</div>`}
          </div>
        </div>
      </div>
    </section>
    <div class="button-row"><button class="secondary-button" data-home>返回工具工厂</button></div>
  `;
}

function renderVideoTool() {
  const result = state.videoResult;
  return `
    <section class="module">
      <div class="module-head">
        <div>
          <h2 class="module-title">AI 电商视频生成</h2>
          <p class="block-desc">上传商品图并提交到 Dify Chatflow，返回真实的视频规划、分镜和 Seedance Prompt。</p>
        </div>
        <span class="tag accent">Dify 已接入</span>
      </div>
      <div class="tool-workbench">
        <div class="tool-form-panel">
          ${fileSlot("video-images", "商品图片", "主图、细节图或场景图，可多选", true)}
          <div class="field" style="margin-top:12px"><label>商品名称</label><input id="video-product" value="Satin Blouse" /></div>
          <div class="field" style="margin-top:12px"><label>核心卖点</label><textarea id="video-points">柔软缎面、通勤可穿、日夜多场景搭配。</textarea></div>
          <div class="field" style="margin-top:12px"><label>目标人群</label><input id="video-audience" value="25-35 岁跨境女装消费者" /></div>
          <div class="field-grid" style="margin-top:12px">
            <div class="field"><label>视频类型</label><select id="video-type"><option>商品卖点短视频</option><option>场景种草视频</option><option>信息流广告视频</option></select></div>
            <div class="field"><label>模板</label><select id="video-template"><option>9:16 TikTok / Reels</option><option>1:1 商品广告</option><option>16:9 店铺横版</option></select></div>
          </div>
          <div class="field" style="margin-top:12px"><label>补充要求</label><textarea id="video-requirements">自然光、快节奏转场、突出面料光泽和穿搭场景。</textarea></div>
          ${state.error && state.errorScope === "video" ? `<p class="error-line">${escapeHtml(state.error)}</p>` : ""}
          <button class="primary-button" style="width:100%; margin-top:14px" data-generate-video ${state.busy ? "disabled" : ""}>
            ${state.busy === "video" ? "正在上传并请求 Dify..." : "生成视频规划"}
          </button>
        </div>
        <div class="tool-result-panel">
          ${result ? `
            <div class="module-head compact-head"><h3 class="module-title">Dify 返回结果</h3><span class="tag">${result.uploadedFiles?.length || 0} 个 file_id</span></div>
            <pre class="code result-code">${escapeHtml(result.answer)}</pre>
          ` : `<div class="empty-result">提交后这里会显示 Dify Chatflow 的真实规划文本、分镜与 Seedance Prompt。</div>`}
        </div>
      </div>
    </section>
    <div class="button-row"><button class="secondary-button" data-home>返回工具工厂</button></div>
  `;
}

function renderColorTool() {
  const result = state.colorResult;
  const tune = state.colorTune;
  const targetColor = result?.analysis?.mainColor || result?.colorHex || tune.overlayColor;
  if (targetColor && targetColor !== tune.overlayColor && /^#[0-9a-fA-F]{6}$/.test(targetColor)) {
    tune.overlayColor = targetColor;
  }
  return `
    <section class="module">
      <div class="module-head">
        <div>
          <h2 class="module-title">AI 调色</h2>
          <p class="block-desc">上传产品图和参考色图，先调用 Qwen-VL 颜色分析，再调用 DashScope 生成改色结果。</p>
        </div>
        <span class="tag accent">DashScope 已接入</span>
      </div>
      <div class="tool-workbench">
        <div class="tool-form-panel">
          <div class="slot-grid">
            ${fileSlot("color-product", "产品图", "需要被改色的商品图")}
            ${fileSlot("color-reference", "参考色图", "用于 Qwen-VL 分析目标色")}
          </div>
          <div class="field-grid" style="margin-top:12px">
            <div class="field"><label>备用目标色号</label><input id="color-hex" value="#8F3F34" /></div>
            <div class="field"><label>模型</label><select id="color-model"><option value="wan2.7-image">wan2.7-image</option><option value="wan2.7-image-pro">wan2.7-image-pro</option></select></div>
          </div>
          ${state.error && state.errorScope === "color" ? `<p class="error-line">${escapeHtml(state.error)}</p>` : ""}
          <button class="primary-button" style="width:100%; margin-top:14px" data-generate-color ${state.busy ? "disabled" : ""}>
            ${state.busy === "color" ? "正在分析颜色并生成..." : "开始生成改色图"}
          </button>
        </div>
        <div class="tool-result-panel">
          ${result ? `
            <div class="color-result-layout">
              ${result.imageUrl ? `
                <div class="color-tune-preview">
                  <img src="${result.imageUrl}" alt="调色结果" />
                  <span class="color-tune-base ${tune.maskBase}" style="opacity:${tune.maskBase === "none" ? 0 : tune.maskBaseOpacity / 100}"></span>
                  <span class="color-tune-overlay" style="background:${tune.overlayColor}; opacity:${tune.colorOpacity / 100}"></span>
                  ${tune.showMask ? `<span class="color-tune-mask"></span>` : ""}
                </div>
              ` : ""}
              <div>
                ${result.analysis ? `<div class="insight"><strong>Qwen-VL 颜色分析</strong><span>${result.analysis.colorTone || ""}<br>${result.analysis.mainColor || ""} / ${result.analysis.highlightColor || ""} / ${result.analysis.shadowColor || ""}</span></div>` : ""}
                ${result.imageUrl ? renderColorTunePanel() : ""}
                <div class="prompt-block"><h3>最终 Prompt</h3><pre class="code">${escapeHtml(result.prompt || "")}</pre></div>
              </div>
            </div>
          ` : `<div class="empty-result">提交后这里会显示 Qwen-VL 分析色号、最终 Prompt 和 DashScope 生成图。</div>`}
        </div>
      </div>
    </section>
    <div class="button-row"><button class="secondary-button" data-home>返回工具工厂</button></div>
  `;
}

function renderColorTunePanel() {
  const tune = state.colorTune;
  return `
    <div class="tune-panel">
      <div class="module-head compact-head">
        <h3 class="module-title">色彩蒙版微调</h3>
        <span class="tag">结果后处理</span>
      </div>
      <div class="field-grid">
        <div class="field">
          <label>叠加颜色</label>
          <input id="tune-color" type="color" value="${tune.overlayColor}" data-tune="overlayColor" />
        </div>
        <div class="field">
          <label>亮度版</label>
          <select id="tune-base" data-tune="maskBase">
            <option value="none" ${tune.maskBase === "none" ? "selected" : ""}>不叠加</option>
            <option value="white" ${tune.maskBase === "white" ? "selected" : ""}>白色提亮</option>
            <option value="black" ${tune.maskBase === "black" ? "selected" : ""}>黑色压暗</option>
          </select>
        </div>
      </div>
      <div class="slider-grid">
        <label>颜色叠加强度 <strong>${tune.colorOpacity}%</strong><input type="range" min="0" max="100" value="${tune.colorOpacity}" data-tune="colorOpacity" /></label>
        <label>亮度版强度 <strong>${tune.maskBaseOpacity}%</strong><input type="range" min="0" max="100" value="${tune.maskBaseOpacity}" data-tune="maskBaseOpacity" /></label>
        <label>蒙版容差 <strong>${tune.tolerance}</strong><input type="range" min="0" max="160" value="${tune.tolerance}" data-tune="tolerance" /></label>
      </div>
      <label class="check-row">
        <input type="checkbox" data-tune="showMask" ${tune.showMask ? "checked" : ""} />
        显示蓝色蒙版预览
      </label>
      <div class="button-row compact-row">
        <button class="secondary-button" data-tune-reset>重置微调</button>
        <button class="primary-button" data-download-color>下载当前结果</button>
      </div>
    </div>
  `;
}

function renderDrawer() {
  if (!state.drawer) return "";
  const prompts = {
    "aplus-main": {
      title: "传盛 A+ Prompt 组装",
      body: `全局风格基底
+ 图型任务指令（主图 / 细节图 / 尺寸图 / 多场景图 / 颜色展示图）
+ 对应版式变量（COMPOSITION_ARCHETYPE / DETAIL_ARCHETYPE / SIZE_ARCHETYPE）
+ product_name = "Summer V Neck Tank Top"
+ Target Audience = "women, casual vacation and daily commute"
+ platform_rules = "Amazon US A+ compliance"`
    },
    "aplus-detail": {
      title: "A+详情 Prompt 组装",
      body: `新版 prompt 体系
+ model-photo-cn / detail-photo-cn / size-chart-cn / multi-sku-cn
+ 输入规格变量（front_back / dual_front / multi_sku）
+ 服装锁定变量 GARMENT_LOCK
+ 版式变量 COMPOSITION_ARCHETYPE
+ sku_count 与尺码表完整性校验`
    },
    color: {
      title: "AI 调色 Prompt 组装",
      body: `Qwen-VL 颜色分析
+ mainColor / highlightColor / shadowColor
+ texture = "matte satin fabric"
+ 保留服装版型、褶皱结构和光影层次
+ 只改变服装颜色，人物、背景、配饰保持不变`
    }
  };
  const prompt = prompts[state.promptKind] || prompts["aplus-main"];
  return `
    <aside class="drawer open">
      <div class="drawer-head">
        <h2>${prompt.title}</h2>
        <button class="close-button" data-close>×</button>
      </div>
      <div class="prompt-block"><h3>最终 Prompt</h3><pre class="code">${prompt.body}</pre></div>
      <p class="block-desc">真实版本中这里会展示完整 prompt、版本号、调用模型、输入变量和结果追踪 ID。</p>
    </aside>
  `;
}

function bindEvents() {
  document.querySelectorAll("[data-home]").forEach(button => {
    button.addEventListener("click", () => {
      state.view = "home";
      state.drawer = false;
      render();
    });
  });
  document.querySelectorAll("[data-new-tool]").forEach(button => {
    button.addEventListener("click", () => {
      state.view = "create";
      state.step = 0;
      state.drawer = false;
      render();
    });
  });
  document.querySelectorAll("[data-open-tool]").forEach(button => {
    button.addEventListener("click", () => {
      state.view = "tool";
      state.selectedTool = button.dataset.openTool;
      state.drawer = false;
      render();
    });
  });
  document.querySelectorAll("[data-step]").forEach(button => {
    button.addEventListener("click", () => {
      state.step = Number(button.dataset.step);
      render();
    });
  });
  document.querySelectorAll("[data-next]").forEach(button => {
    button.addEventListener("click", () => {
      state.step = Math.min(3, state.step + 1);
      render();
    });
  });
  document.querySelectorAll("[data-prev]").forEach(button => {
    button.addEventListener("click", () => {
      state.step = Math.max(0, state.step - 1);
      render();
    });
  });
  document.querySelectorAll("[data-review]").forEach(button => {
    button.addEventListener("click", () => {
      state.reviewTab = button.dataset.review;
      render();
    });
  });
  document.querySelectorAll("[data-drawer]").forEach(button => {
    button.addEventListener("click", () => {
      state.promptKind = button.dataset.prompt || "aplus-main";
      state.drawer = true;
      render();
    });
  });
  document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
      state.drawer = false;
      render();
    });
  });
  document.querySelectorAll("[data-generate-effects]").forEach(button => {
    button.addEventListener("click", generateAplusEffects);
  });
  document.querySelectorAll("[data-generate-detail]").forEach(button => {
    button.addEventListener("click", generateAplusDetail);
  });
  document.querySelectorAll("[data-generate-video]").forEach(button => {
    button.addEventListener("click", generateVideo);
  });
  document.querySelectorAll("[data-generate-color]").forEach(button => {
    button.addEventListener("click", generateColor);
  });
  document.querySelectorAll(".slot-upload input").forEach(input => {
    input.addEventListener("change", () => {
      const files = Array.from(input.files || []).map(file => file.name);
      const desc = input.closest(".slot-upload")?.querySelector(".slot-desc");
      if (desc && files.length) {
        desc.textContent = files.length > 1 ? `${files.length} 个文件：${files.slice(0, 2).join("、")}` : files[0];
        input.closest(".slot-upload")?.classList.add("selected");
      }
    });
  });
  document.querySelectorAll("[data-tune]").forEach(input => {
    input.addEventListener("input", () => {
      const key = input.dataset.tune;
      if (input.type === "checkbox") {
        state.colorTune[key] = input.checked;
      } else if (input.type === "range") {
        state.colorTune[key] = Number(input.value);
      } else {
        state.colorTune[key] = input.value;
      }
      render();
    });
  });
  document.querySelectorAll("[data-tune-reset]").forEach(button => {
    button.addEventListener("click", () => {
      state.colorTune = {
        overlayColor: state.colorResult?.analysis?.mainColor || "#8F3F34",
        colorOpacity: 0,
        maskBase: "none",
        maskBaseOpacity: 20,
        tolerance: 70,
        showMask: false
      };
      render();
    });
  });
  document.querySelectorAll("[data-download-color]").forEach(button => {
    button.addEventListener("click", () => {
      const url = state.colorResult?.imageUrl;
      if (url) window.open(url, "_blank");
    });
  });
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function readImageInputs(inputId) {
  const files = Array.from(document.querySelector(`#${inputId}`)?.files || []);
  return Promise.all(files.map(fileToDataUrl));
}

async function readSingleImage(inputId) {
  const values = await readImageInputs(inputId);
  return values[0] || "";
}

async function postGeneration(url, payload) {
  const response = await fetch(API_BASE + url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok || !data.success) {
    throw new Error(data.error || "生成失败");
  }
  return data;
}

async function generateAplusEffects() {
  try {
    const payload = {
      batch: true,
      productName: document.querySelector("#effects-product").value,
      targetAudience: document.querySelector("#effects-audience").value,
      brandName: document.querySelector("#effects-brand").value,
      imageSlots: {
        skuFront: await readImageInputs("effects-front"),
        skuBack: await readSingleImage("effects-back"),
        sizeChart: await readSingleImage("effects-size")
      }
    };
    state.busy = "effects";
    state.error = "";
    state.errorScope = "effects";
    render();
    const result = await postGeneration("/api/aplus-effects/generate", payload);
    state.aplusEffectsResults = [...(result.results || []), ...state.aplusEffectsResults];
    if (result.errors?.length) {
      state.error = result.errors.map(item => `${item.task}：${item.error}`).join("；");
      state.errorScope = "effects";
    }
  } catch (error) {
    state.error = error.message;
    state.errorScope = "effects";
  } finally {
    state.busy = "";
    render();
  }
}

async function generateAplusDetail() {
  try {
    const payload = {
      batch: true,
      productName: document.querySelector("#detail-product").value,
      productCategory: document.querySelector("#detail-product").value,
      targetAudience: document.querySelector("#detail-audience").value,
      brandName: document.querySelector("#detail-brand").value,
      skuCount: document.querySelector("#detail-sku").value,
      inputMode: document.querySelector("#detail-mode").value,
      language: "English",
      imageSlots: {
        front: await readImageInputs("detail-front"),
        back: await readSingleImage("detail-back"),
        sizeChart: await readSingleImage("detail-size")
      }
    };
    state.busy = "detail";
    state.error = "";
    state.errorScope = "detail";
    render();
    const result = await postGeneration("/api/aplus-detail/generate", payload);
    state.aplusDetailResults = [...(result.results || []), ...state.aplusDetailResults];
    if (result.errors?.length) {
      state.error = result.errors.map(item => `${item.task}：${item.error}`).join("；");
      state.errorScope = "detail";
    }
  } catch (error) {
    state.error = error.message;
    state.errorScope = "detail";
  } finally {
    state.busy = "";
    render();
  }
}

async function generateVideo() {
  try {
    const payload = {
      images: await readImageInputs("video-images"),
      productName: document.querySelector("#video-product").value,
      coreSellingPoints: document.querySelector("#video-points").value,
      targetAudience: document.querySelector("#video-audience").value,
      videoType: document.querySelector("#video-type").value,
      template: document.querySelector("#video-template").value,
      customRequirements: document.querySelector("#video-requirements").value
    };
    state.busy = "video";
    state.error = "";
    state.errorScope = "video";
    render();
    state.videoResult = await postGeneration("/api/video/create", payload);
  } catch (error) {
    state.error = error.message;
    state.errorScope = "video";
  } finally {
    state.busy = "";
    render();
  }
}

async function generateColor() {
  try {
    const payload = {
      productImage: await readSingleImage("color-product"),
      colorImage: await readSingleImage("color-reference"),
      colorHex: document.querySelector("#color-hex").value,
      model: document.querySelector("#color-model").value
    };
    state.busy = "color";
    state.error = "";
    state.errorScope = "color";
    render();
    state.colorResult = await postGeneration("/api/color/generate", payload);
    const mainColor = state.colorResult?.analysis?.mainColor || payload.colorHex;
    if (/^#[0-9a-fA-F]{6}$/.test(mainColor)) {
      state.colorTune.overlayColor = mainColor;
    }
  } catch (error) {
    state.error = error.message;
    state.errorScope = "color";
  } finally {
    state.busy = "";
    render();
  }
}

render();
