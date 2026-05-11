#!/usr/bin/env python3
import base64
import importlib.util
import json
import mimetypes
import re
import shutil
import sys
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlparse

import requests


ROOT = Path(__file__).resolve().parents[1]
DEMO_DIR = Path(__file__).resolve().parent
GENERATED_DIR = DEMO_DIR / "generated"
TMP_DIR = DEMO_DIR / ".tmp"

A_PLUS_SCRIPT = ROOT / "传盛A+&效果图" / "generate_aplus.py"
A_PLUS_DETAIL_PROMPTS = ROOT / "A+详情" / "提示词版本方案" / "新版prompt设计方案" / "prompts"

SUBMIT_URL = "https://grsai.dakka.com.cn/v1/draw/nano-banana"
RESULT_URL = "https://grsai.dakka.com.cn/v1/draw/result"
MODEL = "nano-banana-pro"
ASPECT = "16:9"
IMAGE_SIZE = "1K"
MAX_IMAGES = 8
VIDEO_APP_URL = "http://127.0.0.1:3002"
COLOR_APP_URL = "http://127.0.0.1:3003"


def load_aplus_module():
    spec = importlib.util.spec_from_file_location("generate_aplus_runtime", A_PLUS_SCRIPT)
    module = importlib.util.module_from_spec(spec)
    sys.modules["generate_aplus_runtime"] = module
    spec.loader.exec_module(module)
    return module


APLUS = load_aplus_module()


def json_response(handler, status, payload):
    body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Content-Length", str(len(body)))
    handler.end_headers()
    handler.wfile.write(body)


def read_json(handler):
    length = int(handler.headers.get("Content-Length", "0"))
    raw = handler.rfile.read(length)
    if not raw:
        return {}
    return json.loads(raw.decode("utf-8"))


def safe_slug(value):
    value = re.sub(r"[^\w\u4e00-\u9fff-]+", "-", value or "tool").strip("-")
    return value[:48] or "tool"


def save_data_url(data_url, folder, index):
    if not data_url:
        raise ValueError("图片数据为空")
    match = re.match(r"data:(image/[a-zA-Z0-9.+-]+);base64,(.+)", data_url)
    if not match:
        raise ValueError("图片格式必须是 data URL")
    mime, encoded = match.groups()
    suffix = mimetypes.guess_extension(mime) or ".jpg"
    path = folder / f"input_{index}{suffix}"
    path.write_bytes(base64.b64decode(encoded))
    return path


def save_named_slots(payload, folder):
    slots = payload.get("imageSlots") or {}
    saved = {}
    index = 1
    for name, value in slots.items():
        values = value if isinstance(value, list) else [value]
        saved_values = []
        for data_url in values:
            if data_url:
                saved_values.append(save_data_url(data_url, folder, f"{index}_{safe_slug(name)}"))
                index += 1
        if saved_values:
            saved[name] = saved_values if isinstance(value, list) else saved_values[0]
    return saved


def slot_list(slots, *names):
    result = []
    for name in names:
        value = slots.get(name)
        if isinstance(value, list):
            result.extend(value)
        elif value:
            result.append(value)
    return result


def data_url_from_path(path):
    mime = mimetypes.guess_type(str(path))[0] or "image/jpeg"
    return f"data:{mime};base64,{base64.b64encode(path.read_bytes()).decode('utf-8')}"


def images_to_data_urls(paths):
    urls = []
    for path in paths[:MAX_IMAGES]:
        if path.stat().st_size > 6 * 1024 * 1024:
            continue
        urls.append(data_url_from_path(path))
    return urls


def submit_job(prompt, images):
    payload = {
        "model": MODEL,
        "prompt": prompt,
        "aspectRatio": ASPECT,
        "imageSize": IMAGE_SIZE,
        "variants": 1,
        "webHook": "-1",
        "urls": images_to_data_urls(images),
    }
    response = requests.post(
        SUBMIT_URL,
        headers={"Authorization": f"Bearer {APLUS.API_KEY}", "Content-Type": "application/json"},
        json=payload,
        timeout=60,
    )
    response.raise_for_status()
    body = response.json()
    if body.get("code") != 0:
        raise RuntimeError(f"提交失败 code={body.get('code')}: {body.get('msg')}")
    return body["data"]["id"]


def poll_result(job_id, poll_interval=5, max_wait=600):
    deadline = time.time() + max_wait
    while time.time() < deadline:
        response = requests.post(
            RESULT_URL,
            headers={"Authorization": f"Bearer {APLUS.API_KEY}", "Content-Type": "application/json"},
            json={"id": job_id},
            timeout=30,
        )
        response.raise_for_status()
        body = response.json()
        if body.get("code") != 0:
            raise RuntimeError(f"轮询失败 code={body.get('code')}: {body.get('msg')}")
        data = body["data"]
        if data.get("status") == "succeeded":
            results = data.get("results") or []
            return results[0]["url"] if results else data.get("url", "")
        if data.get("status") == "failed":
            raise RuntimeError(data.get("failureReason") or "生成失败")
        time.sleep(poll_interval)
    raise TimeoutError("生成超时")


def download(url, out_path):
    response = requests.get(url, timeout=120)
    response.raise_for_status()
    out_path.write_bytes(response.content)


def run_generation(prompt, images, output_dir):
    output_dir.mkdir(parents=True, exist_ok=True)
    (output_dir / "prompt.txt").write_text(prompt, encoding="utf-8")
    for index, image in enumerate(images, 1):
        shutil.copy(image, output_dir / f"input_{index}{image.suffix}")
    job_id = submit_job(prompt, images)
    (output_dir / "job_id.txt").write_text(job_id, encoding="utf-8")
    remote_url = poll_result(job_id)
    (output_dir / "image_url.txt").write_text(remote_url, encoding="utf-8")
    download(remote_url, output_dir / "output.jpg")
    return {
        "jobId": job_id,
        "remoteUrl": remote_url,
        "imageUrl": f"./generated/{output_dir.relative_to(GENERATED_DIR).as_posix()}/output.jpg",
        "prompt": prompt,
    }


def effect_prompt(task, payload, slots):
    product_name = payload.get("productName") or "Fashion Apparel"
    target = payload.get("targetAudience") or "women, daily commute and vacation"
    brand = payload.get("brandName") or ""
    gender = payload.get("gender") or "female"
    global_style = APLUS._GLOBAL_STYLE_TPL.format(
        model_desc=APLUS.MODEL_DESC.get(gender, APLUS.MODEL_DESC["female"]),
        product_name=product_name,
        target_audience=target,
        brand_name=brand,
    )
    if task == "主图":
        _, block = APLUS.pick_archetype(0, payload.get("layout"))
        selected = slot_list(slots, "skuFront")
        if not selected:
            raise ValueError("主图需要上传正面 SKU 图")
        back = slot_list(slots, "skuBack")
        return APLUS._PROMPT_MAIN.format(global_style=global_style, archetype_block=block), (selected[:1] + back[:1]) if back else selected[:1]
    if task == "细节图":
        selected = slot_list(slots, "skuFront")
        if not selected:
            raise ValueError("细节图需要上传正面 SKU 图")
        return APLUS._PROMPT_DETAIL.format(global_style=global_style), selected[:1]
    if task == "尺寸图":
        selected = slot_list(slots, "skuFront", "sizeChart")
        if len(selected) < 2:
            raise ValueError("尺寸图需要上传正面 SKU 图和尺码表图")
        return APLUS._PROMPT_SIZE.format(global_style=global_style), selected[:2]
    if task == "多场景图":
        _, block = APLUS.pick_scene_layout(0, payload.get("layout"))
        selected = slot_list(slots, "skuFront", "skuBack")
        if not selected:
            raise ValueError("多场景图需要至少上传正面 SKU 图")
        return APLUS._PROMPT_SCENE.format(global_style=global_style, layout_block=block), selected[:2]
    if task == "颜色展示图":
        selected = slot_list(slots, "skuFront")
        if not selected:
            raise ValueError("颜色展示图需要上传正面 SKU 图")
        return APLUS._PROMPT_COLOR.format(global_style=global_style, num_colors=min(len(selected), MAX_IMAGES)), selected[:MAX_IMAGES]
    raise ValueError(f"未知图型：{task}")


EFFECT_TASKS = ["主图", "细节图", "尺寸图", "多场景图", "颜色展示图"]


def first_text_fence(markdown):
    match = re.search(r"```text\s*([\s\S]*?)```", markdown)
    if not match:
        raise ValueError("prompt 文件没有 text 代码块")
    return match.group(1).strip()


def layout_block(markdown, key):
    pattern = rf"###\s+{re.escape(key)}[\s\S]*?```text\s*([\s\S]*?)```"
    match = re.search(pattern, markdown)
    if match:
        return match.group(1).strip()
    generic = re.search(r"```text\s*([\s\S]*?)```", markdown)
    if not generic:
        raise ValueError(f"没有找到版式变量 {key}")
    return generic.group(1).strip()


def detail_prompt(task, payload, slots):
    product_category = payload.get("productCategory") or payload.get("productName") or "Fashion Apparel"
    target = payload.get("targetAudience") or "cross-border ecommerce customers"
    brand = payload.get("brandName") or ""
    language = payload.get("language") or "English"
    sku_count = min(max(int(payload.get("skuCount") or 2), 2), 8)
    mode = payload.get("inputMode") or "front_back"

    files = {
        "模特图": ("model-photo-cn.md", payload.get("layout") or "M-L1"),
        "细节图": ("detail-photo-cn.md", payload.get("layout") or "DT-L1"),
        "尺寸图": ("size-chart-cn.md", payload.get("layout") or "SC-L1"),
        "多规格图": ("multi-sku-cn.md", payload.get("layout") or f"MS-{min(sku_count, 8)}-L1"),
    }
    if task not in files:
        raise ValueError(f"未知图型：{task}")
    filename, layout_key = files[task]
    markdown = (A_PLUS_DETAIL_PROMPTS / filename).read_text(encoding="utf-8")
    prompt = first_text_fence(markdown)
    if mode == "dual_front":
        input_spec = (
            "- 图 1 = 第一张正面 SKU 照片（必需）。严格以图 1 为颜色 A 服装的唯一参考。\n"
            "- 图 2 = 第二张正面 SKU 照片（必需）。严格以图 2 为颜色 B 服装的唯一参考。\n"
            "- 模特分配：一个模特穿图 1 的服装，另一个模特穿图 2 的服装。"
        )
        garment_lock = (
            "- 模特 A：服装与图 1 像素级一致。\n"
            "- 模特 B：服装与图 2 像素级一致。\n"
            "- 各自独立参考，禁止跨图混淆颜色或细节。"
        )
    else:
        has_back = bool(slot_list(slots, "back"))
        if has_back:
            input_spec = (
                "- 图 1 = 正面 SKU 照片（必需）。严格以图 1 为该服装正面的唯一参考。\n"
                "- 图 2 = 背面 SKU 照片（已提供）。严格以图 2 为该服装背面的唯一参考。\n"
                "- 模特分配：至少一个模特展示正面，至少一个模特展示背面。"
            )
            garment_lock = (
                "- 正面模特：服装与图 1 像素级一致。\n"
                "- 背面模特：服装与图 2 像素级一致。\n"
                "- 背面颜色/图案如与正面不同，必须如实还原，不做统一。"
            )
        else:
            input_spec = (
                "- 图 1 = 正面 SKU 照片（必需）。严格以图 1 为该服装的唯一参考。\n"
                "- 未提供背面图。所有模特均展示正面，可采用不同姿势和角度。"
            )
            garment_lock = (
                "- 所有模特：服装与图 1 像素级一致。\n"
                "- 仅允许图 1 中可见的服装角度。"
            )
    prompt = (
        prompt.replace("{{INPUT_SPEC}}", input_spec)
        .replace("{{GARMENT_LOCK}}", garment_lock)
        .replace("{{COMPOSITION_ARCHETYPE}}", layout_block(markdown, layout_key))
        .replace("{{product_category}}", product_category)
        .replace("{{target_audience}}", target)
        .replace("{{brand_name}}", brand)
        .replace("{{language}}", language)
        .replace("{{sku_count}}", str(sku_count))
    )
    if task == "细节图":
        selected = slot_list(slots, "front")
        if not selected:
            raise ValueError("细节图需要上传正面图")
        return prompt, selected[:1]
    if task == "模特图":
        selected = slot_list(slots, "front")
        if not selected:
            raise ValueError("模特图需要上传正面图")
        back = slot_list(slots, "back")
        return prompt, (selected[:1] + back[:1]) if back else selected[:1]
    if task == "尺寸图":
        selected = slot_list(slots, "front", "back", "sizeChart")
        if "sizeChart" not in slots or not slot_list(slots, "front"):
            raise ValueError("尺寸图需要上传正面图和尺码表图")
        return prompt, selected[:3]
    if task == "多规格图":
        selected = slot_list(slots, "front")
        if not selected:
            raise ValueError("多规格图需要上传正面图")
        return prompt, selected[:sku_count]
    raise ValueError(f"未知图型：{task}")


DETAIL_TASKS = ["模特图", "细节图", "尺寸图", "多规格图"]


def validate_batch_slots(kind, slots):
    missing = []
    if kind == "effects":
        if not slot_list(slots, "skuFront"):
            missing.append("正面 SKU 图")
    else:
        if not slot_list(slots, "front"):
            missing.append("正面图 / 图 1")
    if missing:
        raise ValueError("批量生成整套图组前请补充：" + "、".join(missing))


def post_json(url, payload, timeout=180):
    response = requests.post(url, json=payload, timeout=timeout)
    text = response.text
    try:
        body = response.json()
    except Exception:
        body = {"raw": text}
    if not response.ok:
        raise RuntimeError(body.get("error") or body.get("message") or text or f"HTTP {response.status_code}")
    return body


def call_video_tool(payload, folder):
    images = [save_data_url(value, folder, index) for index, value in enumerate(payload.get("images") or [], 1)]
    if not images:
        raise ValueError("请上传商品图片")
    uploaded = []
    for image in images:
        with image.open("rb") as handle:
            response = requests.post(
                f"{VIDEO_APP_URL}/api/dify/files/upload",
                files={"file": (image.name, handle, mimetypes.guess_type(str(image))[0] or "image/jpeg")},
                data={"user": "tool-factory"},
                timeout=120,
            )
        if not response.ok:
            raise RuntimeError(response.text or "Dify 文件上传失败")
        body = response.json()
        file_id = body.get("id") or body.get("file_id") or body.get("upload_file_id")
        uploaded.append({"fileId": file_id, "filename": body.get("name") or image.name, "source": "dify"})

    product_images = [
        {"transfer_method": "local_file", "type": "image", "upload_file_id": item["fileId"]}
        for item in uploaded
    ]
    product_basic = "\n".join([
        f"商品名称：{payload.get('productName') or ''}",
        f"核心卖点：{payload.get('coreSellingPoints') or ''}",
        f"目标人群：{payload.get('targetAudience') or ''}",
        f"视频类型：{payload.get('videoType') or ''}",
        f"模板：{payload.get('template') or ''}",
    ])
    chat_payload = {
        "files": product_images,
        "inputs": {
            "task_phase": "initial_planning",
            "product_name": payload.get("productName") or "",
            "core_selling_points": payload.get("coreSellingPoints") or "",
            "target_audience": payload.get("targetAudience") or "",
            "custom_requirements": payload.get("customRequirements") or "",
            "video_type": payload.get("videoType") or "",
            "template": payload.get("template") or "",
            "image_count": len(uploaded),
            "product_images": product_images,
            "product_basic_info": product_basic,
        },
        "query": f"请根据当前商品信息、图片素材、视频类型和模板，完成视频规划。\n商品信息：{product_basic}\n补充要求：{payload.get('customRequirements') or ''}",
        "response_mode": "blocking",
        "user": "tool-factory",
    }
    result = post_json(f"{VIDEO_APP_URL}/api/dify/chat", chat_payload, timeout=300)
    return {"uploadedFiles": uploaded, "answer": result.get("answer") or json.dumps(result, ensure_ascii=False)}


def call_color_tool(payload):
    product_image = payload.get("productImage")
    color_image = payload.get("colorImage")
    color_hex = payload.get("colorHex") or "#"
    if not product_image:
        raise ValueError("请上传产品图")
    if not color_image and color_hex == "#":
        raise ValueError("请上传参考色图或输入目标色号")

    analysis = None
    prompt = payload.get("prompt") or ""
    if color_image:
        analysis_body = post_json(
            f"{COLOR_APP_URL}/api/analyze-color",
            {"imageBase64": color_image, "algorithmColors": payload.get("algorithmColors")},
            timeout=90,
        )
        analysis = analysis_body.get("analysis")
        if analysis:
            color_hex = analysis.get("mainColor") or color_hex
            prompt = "\n".join([
                "将图中服装的颜色修改为以下目标颜色：",
                f"面料本色的整体主色色号 {analysis.get('mainColor')}。",
                f"亮部和受光区域使用色号 {analysis.get('highlightColor')}。",
                f"阴影和褶皱区域使用色号 {analysis.get('shadowColor')}。",
                "保留原图的服装版型、褶皱结构、面料质感和光影层次关系，只改变颜色，其他部分保持不变。",
            ])

    generate_payload = {
        "imageBase64": product_image,
        "colorHex": color_hex,
        "model": payload.get("model") or "wan2.7-image",
        "prompt": prompt or None,
    }
    try:
        generated = post_json(f"{COLOR_APP_URL}/api/generate", generate_payload, timeout=130)
        return {"analysis": analysis, "prompt": prompt, **generated}
    except Exception:
        async_body = post_json(f"{COLOR_APP_URL}/api/generate-async", generate_payload, timeout=90)
        task_id = async_body.get("taskId")
        if task_id:
            for _ in range(60):
                time.sleep(3)
                task = requests.get(f"{COLOR_APP_URL}/api/task/{task_id}", timeout=30).json()
                if task.get("status") == "SUCCEEDED" and task.get("images"):
                    return {"analysis": analysis, "prompt": prompt, "success": True, "imageUrl": task["images"][0], "taskId": task_id}
                if task.get("status") == "FAILED":
                    raise RuntimeError(task.get("error") or "调色任务失败")
        return {"analysis": analysis, "prompt": prompt, **async_body}


class Handler(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        path = unquote(urlparse(path).path)
        if path.startswith("/tool-factory-demo/"):
            relative = path[len("/tool-factory-demo/"):]
            return str(DEMO_DIR / relative)
        return str(ROOT / path.lstrip("/"))

    def do_POST(self):
        parsed = urlparse(self.path)
        try:
            if parsed.path == "/api/aplus-effects/generate":
                payload = read_json(self)
                result = self.handle_generate(payload, "effects")
                json_response(self, 200, {"success": True, **result})
                return
            if parsed.path == "/api/aplus-detail/generate":
                payload = read_json(self)
                result = self.handle_generate(payload, "detail")
                json_response(self, 200, {"success": True, **result})
                return
            if parsed.path == "/api/video/create":
                payload = read_json(self)
                folder = TMP_DIR / f"video-{int(time.time())}"
                folder.mkdir(parents=True, exist_ok=True)
                result = call_video_tool(payload, folder)
                json_response(self, 200, {"success": True, **result})
                return
            if parsed.path == "/api/color/generate":
                payload = read_json(self)
                result = call_color_tool(payload)
                json_response(self, 200, {"success": True, **result})
                return
            json_response(self, 404, {"error": "接口不存在"})
        except Exception as exc:
            json_response(self, 500, {"error": str(exc)})

    def handle_generate(self, payload, kind):
        run_id = f"{safe_slug(payload.get('productName'))}-{int(time.time())}"
        work_dir = TMP_DIR / run_id
        work_dir.mkdir(parents=True, exist_ok=True)
        slots = save_named_slots(payload, work_dir)
        if not slots:
            image_payloads = payload.get("images") or []
            if not image_payloads:
                raise ValueError("请至少上传 1 张图片")
            images = [save_data_url(data_url, work_dir, index) for index, data_url in enumerate(image_payloads, 1)]
            slots = {"skuFront": images[0], "front": images[0], "colorSkus": images, "multiSkus": images}
            if len(images) > 1:
                slots["skuBack"] = images[1]
                slots["back"] = images[1]
        batch = payload.get("batch", False)
        if batch:
            validate_batch_slots(kind, slots)
            tasks = list(EFFECT_TASKS if kind == "effects" else DETAIL_TASKS)
            if not slot_list(slots, "sizeChart"):
                tasks = [t for t in tasks if t != "尺寸图"]
            results = []
            errors = []
            for task in tasks:
                try:
                    if kind == "effects":
                        prompt, selected_images = effect_prompt(task, payload, slots)
                    else:
                        prompt, selected_images = detail_prompt(task, payload, slots)
                    output_dir = GENERATED_DIR / kind / run_id / safe_slug(task)
                    results.append({"task": task, **run_generation(prompt, selected_images, output_dir)})
                except Exception as exc:
                    errors.append({"task": task, "error": str(exc)})
            if not results:
                message = "；".join(f"{item['task']}：{item['error']}" for item in errors)
                raise ValueError(message or "批量生成失败")
            return {"results": results, "errors": errors, "runId": run_id}

        task = payload.get("task")
        if not task:
            raise ValueError("请选择生成图型")
        if kind == "effects":
            prompt, selected_images = effect_prompt(task, payload, slots)
        else:
            prompt, selected_images = detail_prompt(task, payload, slots)
        output_dir = GENERATED_DIR / kind / run_id / safe_slug(task)
        return run_generation(prompt, selected_images, output_dir)


def main():
    GENERATED_DIR.mkdir(parents=True, exist_ok=True)
    TMP_DIR.mkdir(parents=True, exist_ok=True)
    server = ThreadingHTTPServer(("127.0.0.1", 8011), Handler)
    print("Tool Factory server: http://127.0.0.1:8011/tool-factory-demo/")
    server.serve_forever()


if __name__ == "__main__":
    main()
