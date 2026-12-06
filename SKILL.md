---
name: personal-story-pixel-mv
description: >-
  Director-grade workflow for crafting customized, code-driven 1080p pixel-art
  "Personal Story" Music Videos (MV) synced to real song audio and lyrics.
  Covers story & character discovery interviews (1 / 2 / multi-protagonist
  relationships, shared memories, personal easter eggs), exact vocal timestamp
  calibration, lyric-to-scene storyboard & color-script planning, cute Q-version
  chibi pixel animation, mandatory still-frame visual QC, and offline 1080p MP4
  rendering via Headless Chrome + FFmpeg.
  Triggers on: 做像素MV, 像素风MV, 音乐MV, 给闺蜜/朋友/对象做MV, 定制MV,
  用这首歌做个MV, personal story mv, pixel art music video, 歌词生成MV.
---

# Personal Story Pixel MV Studio

将一首歌、一段真实人生或彼此相伴的回忆，像拍电影一样制作成 **1080p 代码驱动像素叙事音乐 MV**（类似小红书爆款像素 MV，但 100% 定制专属人物、真实记忆场景与精准卡点字幕）。

---

## 工作流总览（严格按 7 阶段推进）

```
Phase 1 导演前期访谈（人物/关系/故事/彩蛋/色系）
   ↓
Phase 2 音频提取 & 逐句听轨校准（精确到 0.1s，单句一行）
   ↓
Phase 3 歌词逐句拆解 + 分镜脚本 & 色系规划（用户确认）
   ↓
Phase 4 复制引擎模板 & 定制 Q 版主角（正面/背面/换装）
   ↓
Phase 5 编写分镜场景与转场（遵循像素视觉工艺铁律）
   ↓
Phase 6 强制关键帧视觉自检（--stills-only + read_file 逐帧验货）
   ↓
Phase 7 原生 1080p 带原声离线渲染 & 局部精修迭代
```

---

## Phase 1：导演前期访谈（动手写代码前必做！）

在写任何代码前，先以 **MV 导演** 的身份向用户收集故事素材（用一轮清爽简洁的问题问齐，不要分成五六轮碎问；详细提问维度见 [references/director-interview-guide.md](./references/director-interview-guide.md)）：

1. **歌曲与音频素材**
   - 歌名、歌手、完整歌词（或要截取的高潮精华片段，推荐 90–115 秒）。
   - 用户是否已有本地音频 / 录屏视频（MP3/M4A/WAV/MP4）？有则直接提取原声；无则先用内置氛围预览音轨，预留 `--audio` 合成接口。
2. **主人公设定（核心！）**
   - **有几位主人公？**（1 位独角戏 / 2 位双人故事 / 3 位及以上群像）
   - **若多位，彼此是什么关系？**（闺蜜 / 恋人 / 家人 / 同学室友 / 自己与宠物 / 过去的自己与现在的自己）
   - **外貌与穿搭特征**：发型发色（长发/短发/染发）、眼镜、标志性衣服配色；鼓励用户发照片参考（用于提炼可爱 Q 版识别特征）。
3. **个人故事弧线与专属记忆彩蛋**
   - **你对这首歌的理解 & 故事主线**：想讲怎样的情绪变化？（如：孤独宇宙/独自生活 → 遇见对方 → 一起经历生活的酸甜苦辣 → 奔向自由与未来）
   - **必须还原的真实场景 & 私人彩蛋**：具体看过的电影/综艺名字、常去的店名/咖啡馆/酒吧、一起唱过的 KTV 曲目、去过的地方（海岛/山林/某座城市）、做过的独特小事（魔术、划船、骑行、健身动作等）。
4. **色系与情绪基调（Color Script）**
   - 确认整支 MV 的色系演进（例如：深邃璀璨星穹 → 清透正常夜色 → 暖光居家 → 鲜活高饱和户外自然/海岛 → 橘粉夕阳晚霞）。
   - **⚠️ 铁律**：不要为了表达“孤独”强行给前半段叠加发灰/去饱和滤镜（会显得暗淡发闷），应使用**正常清透黑夜**或**浩瀚星穹里的孤单光点**来传达孤独感！

---

## Phase 2：音频提取与逐句听轨校准（绝不盲猜时间戳！）

1. 若用户提供的是录屏或视频（位于工作区外时需单独一条 `BypassSandbox: true` 命令提取到当前项目目录）：
   ```bash
   ffmpeg -y -i "<source_video>" -vn -c:a aac -b:a 192k "<workspace>/song_audio.m4a"
   ```
2. 将人声段按 25–30 秒切成单声道 16kHz MP3 放入 `scratch/`，**使用 `read_file` 直接听音频**，把每一句歌词的精确入点/出点校准到 **0.1 秒**（特别是主歌进唱、副歌鼓点爆发、尾奏收束）：
   ```bash
   ffmpeg -y -ss 0 -t 30 -i "<workspace>/song_audio.m4a" -ac 1 -ar 16000 "<scratch>/seg_00_30.mp3"
   ffmpeg -y -ss 30 -t 35 -i "<workspace>/song_audio.m4a" -ac 1 -ar 16000 "<scratch>/seg_30_65.mp3"
   ffmpeg -y -ss 65 -t 40 -i "<workspace>/song_audio.m4a" -ac 1 -ar 16000 "<scratch>/seg_65_105.mp3"
   ```
3. **字幕与文字层铁律**：
   - **单句一行，绝不并列**：严禁把两个短句拼成 `xxx，xxxx` 或 `xxx xxxx`（如必须拆成 `交叉路口` → `自己生活`、`每个背影` → `每个场景` → `都有发过的梦`）。
   - **默认高清无衬线描边体**：在 `lrc.js` 的统一 `drawOverlay(dctx, t)` 中以 `scale(2,2)` 绘制 `PingFang SC` + 深色描边（`index.html` 与 `render_mv.py` 共享单一真相源，绝不同步漂移；仅当用户明确要求点阵/手写等字体时才更换）。

---

## Phase 3：歌词拆解 + 分镜脚本与色系规划

在写代码前，先阅读 [references/scene-recipes.md](./references/scene-recipes.md) 汲取 8 套高分导演配方（诗意抽象开场、高级孤独日常、情绪破冰转折、3 段微编舞、电影名场面致敬如《La La Land》、歌词隐喻转译、4 连回忆蒙太奇、拍立得仪式感结局），再向用户输出一张清晰的 **分镜对轨表**并征得确认：
- **时间轴** ↔ **单行歌词** ↔ **画面内容与 3 段动作编排** ↔ **色系情绪**

分镜设计必须遵循 4 条导演铁律：
1. **歌词字面 + 情感双重对轨**：歌词唱到什么意象，画面必须精准呼应（如「一个人走」就真在走夜路、「交叉路口」出现红绿灯斑马线、「雨」下暴雨撑伞、「花/土壤」出现土壤根系开花、「一个人自转的寂寞」可反向破题为两人海边旋转共舞、「泡沫」升起海面彩虹泡泡）。
2. **节奏防无聊（4–5 秒动作刷新律）**：单个静态循环动作绝不超过 4–5 秒！若某句乐段长达 6–10 秒，必须拆成 **3 段递进演技**（如吃零食→欢呼→碰杯；或海边舞踢腿→旋转交换→海报定格）或**切入关联副场景**（如客厅看综艺→暖光厨房一起做饭、夕阳划船→背影牵手奔向夕阳）。
3. **开场去重与电影感**：开场前奏不要和后面的城市街景撞景，推荐用**抽象/宏大意象**（如璀璨银河星穹中的孤独光点与微型孤星、复古星穹钟楼）奠定诗意基调。
4. **仪式感收尾**：结尾设计有记忆点的收束仪式（如看夕阳 → 推镜头以夕阳为背景比耶 → 快门闪光 → 复古拍立得相机缓缓吐出并显影出合影）。

---

## Phase 4：初始化像素工程与定制主角

1. 从本 Skill 的 `templates/` 目录完整拷贝 6 个即用工程文件到用户的 MV 工作目录（拷贝完毕即可直接 `--stills-only` 跑通！注：若终端沙盒无法直接 `cp ~/.agents/skills`，直接用 `read_file` + `write_file` 写入工作目录即可）：
   - [templates/engine.js](./templates/engine.js) — `320×180` 原生 Uint32 帧缓冲引擎（含 12 级丝绒 `ditherSky`、`ditherRect`、`ditherCircle`、带 `maxY` 淡出的 `ditherDiagonalBand`、`applyFilmVignette` 及平滑 `softGlow` / `softCone` / `softBeam`）
   - [templates/scene_kit.js](./templates/scene_kit.js) — **手绘插画级场景组件库**（内置 8 套大师级色板 `PALETTES`、圆角色相偏移描边 `outlinedBox`、三色阶砖墙、带月光沿的分层天际线、陨石坑明月、十字星辉、三层柔彩云、水平云丝、发光小彩灯串、径向抖动复古时钟、悬浮溶解拍立得）
   - [templates/sprites.js](./templates/sprites.js) — **通用 Q 版人物与电影级道具库**（支持 `long / short / boy / ponytail / bun` 5 种发型与自定义发色/服饰/眼镜、背影奔跑 `drawChibiBack`、电影致敬双人舞 `drawDancePartner`、大黄伞、音符、复古拍立得机身）
   - [templates/lrc.js](./templates/lrc.js) — 单句一行歌词时间轴 + **统一 `drawOverlay(dctx, t)` 单一真相源**（同时供 `index.html` 与 `render_mv.py` 调用，改一次两处自动同步！）
   - [templates/scenes.js](./templates/scenes.js) — **黄金起手场景骨架**（已内含宇宙孤点开场 + 海边暮紫《La La Land》三段舞 + 夕阳拍立得无损吐纸大结局，在此基础上扩展/替换中段专属故事即可！）
   - [templates/index.html](./templates/index.html) & [templates/render_mv.py](./templates/render_mv.py) — 原生 1080p 交互预览器与**零 HTTP 端口离线渲染器**（自动打包全部 JS，100% 兼容沙盒，支持 `--stills-only --stills "3.5,15.0,26.0"` 快速验货与末尾 3 秒音频淡出）
2. 按 Phase 1 访谈结果定制每位主角的发型、发色、服饰与背影形态。**不要擅自加入用户未要求的宠物/吉祥物**。

---

## Phase 5：场景绘制与手绘级像素美学工艺

编写 `scenes.js` 时，务必先阅读三份核心工艺文档，并直接复用 `scene_kit.js` 与 `sprites.js` 中的色板与组件：
- **[references/pixel-art-aesthetics-guide.md](./references/pixel-art-aesthetics-guide.md)**（手绘插画级 7 大美学法则）
- **[references/scene-recipes.md](./references/scene-recipes.md)**（8 套高分导演分镜配方与电影名场面编舞）
- **[references/visual-craft-checklist.md](./references/visual-craft-checklist.md)**（避坑与工程自检清单）

关键硬约束：
- 天空/水面/墙面/路面一律用 `ditherSky` / `ditherRect` / `ditherCircle` 做出手绘级编织肌理，斜向星云带务必传 `maxY` 柔和淡出防止深紫噪点落入暖粉地平线，每帧结尾叠加 `pb.applyFilmVignette(0.18)`；灯光光晕/光锥一律用平滑半透明 `softGlow` / `softCone` / `softBeam`。
- 严格把控前景/人物/中景/背景的遮挡层次（料理岛台/餐桌/小船船身挡住下半身，镜面反射先画倒影再覆半透明玻璃膜，拍立得吐纸用 `pb.buf32.slice` 无损裁剪避免天空色阶接缝）。
- 所有场景道具必须一眼可辨（健身房高位下拉配重塔+滑轮钢索、真实电影片名/综艺/酒吧招牌/KTV 歌名、电影致敬服装与路灯长椅）。
- 打包器会把 `engine.js / lrc.js / scene_kit.js / sprites.js / scenes.js` 拼入同一脚本作用域，**切勿在不同文件重复声明同名顶层函数或常量**（如 `outlinedBox` 统一由 `scene_kit.js` 提供）。

---

## Phase 6：强制关键帧视觉自检门禁（不可跳过！）

**严禁跳过看图直接跑 3 分钟全片渲染！**
1. 在 `render_mv.py` 的 `sample_times` 中填入本次新建/修改场景的代表时间点，执行：
   ```bash
   rm -rf preview_frames && python3 render_mv.py --stills-only
   ```
2. 用 `read_file` **逐张肉眼检查**每一张生成的 PNG，重点排查：
   - 人物高度与桌台/椅子/船身是否穿帮或太矮；
   - 手臂/道具/光圈/文字是否遮挡人脸或越界；
   - 字幕字体是否清晰锐利、单句一行、与当下画面严丝合缝；
   - 有无黑边、杂点、色阶断层。
3. 发现任何瑕疵立即修复并重出样图复检，全部通过后再进 Phase 7。

---

## Phase 7：原生 1080p 带原声离线渲染与迭代

1. 执行全片离线渲染（使用后台运行 + `NotificationTimeoutSeconds: 300`，**不要轮询**，等待系统完成通知）：
   ```bash
   python3 render_mv.py --fps 30 --duration <总时长> --audio "<workspace>/song_audio.m4a" --offset 0.0 --out "<workspace>/<歌名>_像素MV_带原声最终版.mp4"
   ```
2. 渲染完成后，用可点击 `file://` 链接交付最终 MP4，并清晰列出每个时间段的故事亮点，邀请用户按具体时间戳（如“1:27 那边想换动作”）继续迭代打磨。
