<div align="center">

# 🎬 Personal Story Pixel MV Studio

**把一首歌和一段真实的人生回忆，用纯代码拍成一部 1080p 手绘级像素叙事音乐 MV**

[![Version](https://img.shields.io/badge/Version-v3.1.0-ff9f43?style=for-the-badge)](./CHANGELOG.md)
[![Agent Skill](https://img.shields.io/badge/Agent_Skill-Antigravity_%7C_Claude_Code_%7C_Codex-7c5cff?style=for-the-badge)](./SKILL.md)
[![Output](https://img.shields.io/badge/Output-1920x1080_30fps_MP4-ff7aa8?style=for-the-badge)](#真实成片展示带我走闺蜜专属定制-mv)
[![Pure Code](https://img.shields.io/badge/Pure_Code-Zero_AI_Video_API-58c4dd?style=for-the-badge)](#手绘级像素美学引擎)
[![License: MIT](https://img.shields.io/badge/License-MIT-ffd24c?style=for-the-badge)](./LICENSE)

<br />

<img src="./assets/demo_preview.gif" alt="Personal Story Pixel MV Highlight Reel" width="840" />

<br />

**▶️ [点击查看 / 下载完整 104 秒 1080p 带原声成片 Demo (`demo_take_me_away_mv.mp4`, 24 MB)](./assets/demo_take_me_away_mv.mp4)**

<sub>✨ 全片由本 Skill 纯代码生成（<code>320×180</code> 原生像素帧缓冲精确整数 <code>6×</code> 放大至 <code>1920×1080</code>），零 AI 视频抽卡、角色 100% 稳定一致、帧帧可按具体时间戳精准精修。</sub>

</div>

---

## ✨ 这是什么？

**`personal-story-pixel-mv`** 是一个面向 AI Coding Agent（Antigravity / Claude Code / Codex 等）的**导演级像素 MV 制作 Skill**。

只需要把你喜欢的**一首歌（及歌词/原声）**和**属于你（或你们）的真实故事**告诉 Agent，它就会像真正的 MV 导演一样：
1. **先做导演前期访谈**：问清楚有几位主人公（1 人独角戏 / 2 人闺蜜或恋人 / 多人群像）、外貌穿搭特征、情绪弧线、专属私人彩蛋（一起看过的电影/综艺、常去的店、唱过的歌、想致敬的电影名场面）；
2. **实听原声校准 0.1 秒卡点**：自动把音频切片试听，校准每一句**单句一行**高清字幕的精准入点/出点，绝不盲猜对不上嘴型；
3. **拆解歌词 & 输出分镜对轨表**：先给你确认分镜脚本和色系规划（Color Script），再写代码；
4. **手绘插画级像素渲染引擎**：内置 12 级 4×4 Ordered Bayer 丝绒渐变天空、色相偏移描边、径向抖动明月、斜向银河星云、三层景深构图、8 套精选暮紫/马卡龙色板与电影级暗角；
5. **强制关键帧视觉自检 → 离线渲染 1080p MP4**：先导出关键帧 PNG 逐张肉眼验货、零穿帮后，再通过 Headless Chrome + FFmpeg 离线合成带原声与末尾 3 秒自然淡出的高清 MP4。

---

## 🚀 v3.1 商业长片实战 × 物理大气后处理升级（从第一稿起即达电影画质！）

历经 42 场景、3 分 46 秒真实商业定制 MV 全流程实战打磨，并深度吸收顶尖像素动画「`Dry Base` → 物理大气后处理」两遍渲染心法，**v3.1** 将所有核心工艺升级为默认内置能力（详见 [`CHANGELOG.md`](./CHANGELOG.md)）：
- **物理大气后处理着色器（v3.1 新增！）**：直接在 `templates/engine.js` 与 `templates/engine_hd.js` 原生内置 **真·像素缓冲区镜像水洼倒影（`applyPuddleReflection`：自动 1:1 镜像上方灯笼/建筑/暖帘 + 水平波纹 + 雨滴扩散涟漪）**、**叠加态暖光溢散（`applyAdditiveBloom`：烘暖木墙砖纹不发灰）** 与 **多层景深物理斜雨（`drawCinematicRain`：头亮尾淡雨丝 + 屋檐/地面溅花 + 暖灯区染金）**；
- **默认全片启用「丰满手绘光影引擎」**：不再当后期可选项！无论选用 `480×270`（`templates/engine_hd.js`）还是 `320×180`（`templates/engine.js` + `templates/painterly_kit.js`），从第一稿起所有户外/街景/旅途/地标即内置 **2.5D 斜向透视、FBM 有机地形、暖亮×冷暗大片光影带、统一方向长投影、4 阶雕塑树冠、纯水平水波倒影与前景暗剪影框景**；
- **歌词意象 × 个人故事双层强对轨**：分镜表强制新增「歌词意象视觉锚点」列，让每一秒回忆都与当下唱到的意象（晨光、梧桐叶、落雨、夕阳白鸽、漂泊等）自然共振；
- **实景先查后画 & 零模板偷懒复用**：真实大学校门、城市街道、App 界面、特色店铺与萌宠先联网调研再落笔，绝不套壳复用同一套室内/舞台布局；
- **主角定妆前置门禁 & 自然演技**：铺场景前先出主角定妆样图确认；严禁闲杂路人抢戏、严禁角色机械原地上下弹跳或左右横滑；特写一律原版整数倍缩放保持 100% 脸部一致；
- **100% 全场景无死角自我挑刺门禁**：Phase 6 从抽查升级为覆盖全片每一场景的逐帧自检，在交付前自动消灭 `shadePoly` 投影打结、斜坡黑缝、双峰接缝、物理常识与气泡指错人等一切瑕疵；
- **零门槛客户交付包**：`render_mv.py --build-preview` 1 秒生成无需服务器的双击离线播放器，配合 `AGENTS.md` 即可打包发给不懂代码的客户直接预览或交给她的 AI 自由微调；
- **离线渲染 6× 提速**：`display.toDataURL("image/png")` 直出管线（`45–53 fps`，3 分 46 秒全片 1080p 仅需 ~2 分半钟，零截图超时）。

<p align="center">
  <img src="./assets/compare_rainy_night_v31.png" alt="v3.1 Dry Base vs Rainy Night 物理大气后处理实机效果对比" width="880" />
  <br />
  <sub>▲ <b>v3.1 原生像素着色器实机直出</b>：左为 <code>Dry Base</code> 干地底图，右为叠加 <code>applyAdditiveBloom</code> + <code>applyPuddleReflection</code> + <code>drawCinematicRain</code> 后的雨夜大气成片</sub>
  <br /><br />
  <img src="./assets/compare_chengde.png" alt="承德草原 320x180 vs 480x270 丰满画质升级对比" width="880" />
  <br /><br />
  <img src="./assets/compare_island.png" alt="海岛滩涂 320x180 vs 480x270 丰满画质升级对比" width="880" />
  <br /><br />
  <img src="./assets/compare_stockholm.png" alt="斯德哥尔摩夕阳 320x180 vs 480x270 丰满画质升级对比" width="880" />
</p>

---

## 🖼️ 真实成片展示：《带我走》闺蜜专属定制 MV

以下 8 张截图均直接截取自本 Skill 创作并渲染的 1080p 成品 [`assets/demo_take_me_away_mv.mp4`](./assets/demo_take_me_away_mv.mp4)（歌曲：杨丞琳《带我走》，送给闺蜜的 104 秒定制故事）：

<table>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/01_cosmic_intro.png" alt="浩瀚银河星穹孤点开场" />
      <br />
      <b>00:03 · 诗意抽象开场：银河星穹里的孤单光点</b>
      <br />
      <sub>避免与后续街景撞景，用斜向星云、土星、流星与寂静轨道上的孤点奠定诗意基调</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/02_nature_hike.png" alt="情绪破冰：阳光雪山松林徒步" />
      <br />
      <b>00:33 · 情绪破冰：从雨夜被窝直切阳光山林徒步</b>
      <br />
      <sub>「这次你却说带我走」— 闺蜜把哭泣的我拉出被窝，瞬间切入高饱和马卡龙晴空雪山</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/03_fire_to_rose.png" alt="土壤开花与火变玫瑰私人彩蛋" />
      <br />
      <b>00:49 · 专属彩蛋：土壤开花 × 闺蜜「火变玫瑰」魔术</b>
      <br />
      <sub>精准呼应「像土壤抓紧花的迷惑」，花海盛放后复现真实回忆里的火焰→星环闪光→红玫瑰魔术</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/04_shopping_street.png" alt="薰衣草樱花粉晴空商业街逛街" />
      <br />
      <b>00:57 · 治愈日常：樱花粉晴空下拎满购物袋并肩逛街</b>
      <br />
      <sub>12 级 4×4 Bayer 薰衣草樱花粉渐变天 + 三层无黑边柔彩云 + 单线彩旗发光灯串 + Bayer 石板路</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/05_jeju_cycling.png" alt="济州岛环岛双人骑行" />
      <br />
      <b>01:13 · 副歌绽放：济州岛风车、火山石墙与橘子树骑行</b>
      <br />
      <sub>「带我走 到遥远的以后」— 城山日出峰、旋转海风大风车、粉蓝复古自行车并肩迎风大笑</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/06_lalaland_seaside.png" alt="海边黄昏跳 La La Land 名场面致敬" />
      <br />
      <b>01:24 · 电影名场面致敬：暮紫海边跳《La La Land》</b>
      <br />
      <sub>明黄连衣裙 × 白衬衫红领带，在海滨复古路灯与长椅前完成「踢腿 → 旋转交换 → 经典海报拱桥定格」三段舞</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="./assets/07_sunset_run.png" alt="夕阳大海背影牵手奔跑与彩虹泡泡烟花" />
      <br />
      <b>01:32 · 自由高潮：背影牵手奔向落日大海 + 彩虹泡泡烟花</b>
      <br />
      <sub>「都将成为泡沫 我不怕」— 沙滩留下双排脚印，逆光牵手高举手臂，满屏泡泡与烟花绽放</sub>
    </td>
    <td width="50%" align="center">
      <img src="./assets/08_polaroid_finale.png" alt="复古拍立得相机缓缓吐纸显影大结局" />
      <br />
      <b>01:40 · 仪式感大结局：夕阳推镜头 → 复古拍立得吐纸显影</b>
      <br />
      <sub>看夕阳推镜头比耶 → 快门白闪 → 利用 <code>buf32.slice</code> 无损裁剪缓缓吐出并显影出双人夕阳合影</sub>
    </td>
  </tr>
</table>

---

## 🎨 手绘级像素美学引擎

为了让代码渲染的像素画拥有独立手绘像素动画（如「真致忧」《Time Machine》）的细腻质感、彻底告别廉价塑料色块，本 Skill 在 [`templates/engine.js`](./templates/engine.js)、[`templates/scene_kit.js`](./templates/scene_kit.js) 与 [`references/pixel-art-aesthetics-guide.md`](./references/pixel-art-aesthetics-guide.md) 中内置了 **7 大美学工艺**：

| 视觉维度 | 传统代码像素画常见痛点 | 本 Skill 内置解决方案 |
| --- | --- | --- |
| **天空与水面** | 生硬平直的横向色带条纹 | `pb.ditherSky(..., 12)` 12 级相邻色阶 **4×4 Ordered Bayer 丝绒编织渐变** |
| **圆形器物与星云** | 扁平纯色圆、生硬线条 | `pb.ditherCircle` 瓷釉径向抖动明月/表盘 + `pb.ditherDiagonalBand(..., maxY)` 斜向淡出星云带 |
| **光晕与光锥** | 高对比 Bayer 黄色麻点 | 严格区分：光效一律使用平滑半透明 `pb.softGlow` / `pb.softCone` / `pb.softBeam` |
| **物体描边** | 万物死黑 `#000000` 显僵硬 | **色相偏移描边**：夜空人物用深暮紫 `#241838`，暖木用深褐 `#5c3c1e`，云朵无黑边只加天空色底影 |
| **景深构图** | 人物呆板站平地、缺层次 | **三层纵深 + 前景锚点**：45–60% 呼吸感天空 + 1px 月光屋顶沿天际线 + 砖墙/灯串前景锚定 |
| **色彩统一** | 孤独片段乱加发灰滤镜显脏 | 内置 **8 套大师级色板 `PALETTES`**（莫兰迪暮紫 × 马卡龙柔彩）+ 帧尾 `pb.applyFilmVignette(0.18)` |
| **人物与动作** | 火柴人、5 秒一动不动很无聊 | 5 种通用发型（长发/短发/男生/高马尾/丸子头）+ 正/背影/双人舞模板 + **单镜头 3 段递进微编舞** |

---

## 🧭 7 阶段导演级制作流程

```text
Phase 1  导演前期访谈 ──▶ 确认主人公数量与关系、外貌穿搭、故事弧线、私人彩蛋、电影致敬与色系
   │
Phase 2  音频听轨校准 ──▶ 提取原声并按 25–30s 切片实听，校准 0.1s 精准单行歌词时间轴 (lrc.js)
   │
Phase 3  分镜脚本确认 ──▶ 拆解歌词字面 × 隐喻，输出「时间轴 ↔ 歌词 ↔ 三段演技 ↔ 色系」对轨表
   │
Phase 4  拷贝黄金模板 ──▶ 初始化引擎、色板组件库、通用 Q 版人物与黄金 3 幕起手骨架
   │
Phase 5  编写专属场景 ──▶ 遵循美学圣经与避坑清单，逐场绘制专属回忆与电影名场面
   │
Phase 6  强制视觉验货 ──▶ 执行 --stills-only 导出关键帧 PNG，逐张肉眼检查零穿帮、零遮挡
   │
Phase 7  1080p 离线渲染 ──▶ Headless Chrome + FFmpeg 合成带原声最终版 MP4，支持按时间戳精修迭代
```

---

## 🚀 快速安装与使用

### 1. 环境依赖（只需准备一次）
- **Python 3.9+** 与 **Playwright**：
  ```bash
  pip install playwright
  ```
- **Google Chrome**（macOS 默认自动识别 `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome`，无需额外下载 Playwright 浏览器）
- **FFmpeg**（用于音视频合成与音频切片）：
  ```bash
  brew install ffmpeg
  ```

### 2. 安装为全局 Agent Skill
将本仓库克隆到你的 Agent Skills 目录（Antigravity / Claude Code / Codex 通用路径）：

```bash
git clone https://github.com/hututu-ai/personal-story-pixel-mv.git ~/.agents/skills/personal-story-pixel-mv
```

### 3. 直接这样对 AI 说就能开拍 🎬
安装完成后，在任意空文件夹打开你的 AI 助手，直接触发：

- **闺蜜 / 死党纪念版**：
  > 「帮我用这首《带我走》给闺蜜做一个定制像素 MV！这是本地音频 `/path/to/song.m4a`，先按导演访谈问我故事和彩蛋吧。」
- **恋人周年 / 表白版**：
  > 「我想用周杰伦的《晴天》做一个送给男朋友的像素风 MV，里面想还原我们第一次看海、一起吃火锅，还有海边跳 La La Land 的画面！」
- **个人成长独角戏版**：
  > 「帮我做一个 1 个主人公的 personal story pixel MV，讲我从一个人熬夜加班到辞职去旅行找回自由的故事。」

### 4. 交付后像在剪辑室一样“按时间戳点菜精修”
首版渲染完成后，你可以随时按具体时间点提修改意见，例如：
- *「0:48 花开出来之后，帮我加一段闺蜜表演火变玫瑰魔术的彩蛋」*
- *「1:19 副歌那边，想加一段我们在海边黄昏跳 La La Land 的画面」*
- *「结尾改成两人先看夕阳，镜头拉近比耶拍照，然后复古拍立得相机缓缓吐出照片」*

---

## 📂 仓库目录结构

```text
personal-story-pixel-mv/
├── SKILL.md                                # Skill 主入口与 7 阶段完整导演工作流（v3.1）
├── README.md                               # 项目说明、成片画廊与安装使用指南
├── CHANGELOG.md                            # 版本演进记录（v1.0 → v3.1）
├── LICENSE                                 # MIT 开源协议
├── .github/ISSUE_TEMPLATE/                 # Bug 反馈 / 功能建议 / 作品投稿模板
├── references/                             # 导演与像素美术核心参考文档
│   ├── director-interview-guide.md         # 导演前期访谈指南（1/2/多人故事与彩蛋挖掘）
│   ├── pixel-art-aesthetics-guide.md       # 独立手绘级像素 MV 美学圣经（v3.1 13 大法则）
│   ├── scene-recipes.md                    # 8 套高分分镜配方、歌词隐喻表与电影致敬编舞
│   └── visual-craft-checklist.md           # 视觉工艺与 100% 全场景防穿帮工程自检清单
├── templates/                              # 经过冷启动实测的 1080p 黄金工程模板
│   ├── engine_hd.js                        # v3.1 480×270 丰满光影 + 物理大气着色器引擎
│   ├── engine.js                           # v3.1 320×180 像素帧缓冲 + FBM/投影/水洼倒影/雨丝引擎
│   ├── painterly_kit.js                    # v3.0 320×180 原生丰满光影组件库（柔云/雕塑树冠/草浪/花草）
│   ├── scene_kit.js                        # 8 套大师色板 + 砖墙/天际线/月亮/彩云/灯串/时钟组件
│   ├── sprites.js                          # 5 种发型通用 Q 版人物 + 背影奔跑 + 双人舞 + 拍立得道具
│   ├── lrc.js                              # 单句一行歌词时间轴 + 统一 drawOverlay 单一真相源
│   ├── scenes.js                           # 黄金 3 幕可运行起手骨架（宇宙孤点/海边舞/拍立得结局）
│   ├── index.html                          # 浏览器实时 1080p 交互预览器
│   └── render_mv.py                        # v3.0 6× 提速离线 1080p MP4 渲染器 + --build-preview 离线播放器
└── assets/                                 # 真实作品展示素材
    ├── compare_rainy_night_v31.png         # v3.1 Dry Base vs Rainy Night 物理大气后处理对比图
    ├── compare_*.png                       # 3 张丰满画质引擎 Before/After 1080p 同框对比图
    ├── demo_preview.gif                    # 精华高光动图预览（955 KB）
    ├── demo_take_me_away_mv.mp4            # 完整 104 秒 1080p 带原声成片 Demo
    └── 01_*.png ~ 08_*.png                 # 8 张 1080p 关键场景高清截图
```

---

## 🛠️ 模板零配置自测（验证你的本地渲染环境）

如果你想先直接测试模板能不能在自己电脑上跑出 1080p 像素样图：

```bash
cd templates
# 1) 3 秒渲染 3 张 1080p 样图验证渲染环境
python3 render_mv.py --stills-only --stills "3.5,18.0,26.5"

# 2) 1 秒生成无需本地服务器的离线双击预览播放器
python3 render_mv.py --build-preview
```

3 秒内就会在 `templates/preview_frames/` 下生成 3 张 `1920×1080` 样图（银河星穹开场、暮紫海边舞、夕阳拍立得吐纸结局），说明你的渲染管线已 100% 就绪！

---

## 📝 致谢与声明

- 像素色彩与编织抖动质感深度致敬独立像素动画创作者（如「真致忧」《Time Machine》等优秀像素 MV 作品）。
- `assets/demo_take_me_away_mv.mp4` 仅作为本开源工具的能力演示样例，歌曲《带我走》音频版权归原版权方所有。

如果这个 Skill 帮你做出了让朋友、恋人或自己感动落泪的专属 MV，欢迎点个 ⭐ Star 支持！
