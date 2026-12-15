---
name: personal-story-pixel-mv
description: >-
  Director-grade v4.0 workflow and modular 480x270->1080p pixel-art cinema
  engine for crafting code-driven Music Videos (MV) synced to real audio and
  lyrics. Routes cleanly across Personal Story, Epic/Ensemble Tribute, and
  Diorama Visual Poem genres; unifies PixelCore 6-plane depth, palette snapping,
  rainy-night planar puddle reflections, Niwa 2.5D floating isometric dioramas,
  dynamic camera & IMAX climax reveals, 100% contact-sheet visual QC, and
  zero-setup offline preview packaging. Triggers on: 做像素MV, 像素风MV,
  音乐MV, 给闺蜜/朋友/对象做MV, 定制MV, 用这首歌做个MV, personal story mv,
  pixel art music video, 歌词生成MV.
---

# Personal Story Pixel MV Studio (v4.0)

把一首歌和一段真实故事、群像致敬或视觉诗，用**统一模块化 1080p 纯代码像素电影引擎**拍成首版即接近终版的独立像素动画 MV。

---

## 一、开局先选创作模式（Genre Routing）

拿到需求后先判定模式，避免把“情侣访谈”套错到“公益群像”或“概念短片”：

| 模式 | 典型需求 | 镜头密度与视觉重点 |
| --- | --- | --- |
| **Mode A · 私人定制长片** | 闺蜜、情侣、亲友纪念、生日/求婚 | 15–45 镜；强主角定妆门禁、实景地标调研、克制手账气泡、按故事定制电影结局（严禁套用千篇一律拍立得） |
| **Mode B · 史诗 / 群像燃向短片** | 公益致敬、社会事件、大合唱、励志 | 35–48 镜超密踩点；情绪加速快剪、零气泡、多元肤色群像、2.35:1→16:9 IMAX 高潮开画 |
| **Mode C · 箱庭 / 概念视觉诗** | 纯歌曲意境、校园/故乡地图、城市漫游 | 12–25 镜；PixelCore 6 层纵深 + 雨夜物理水洼倒影 + Niwa 2.5D 悬浮轴测箱庭岛 + 极简地标微胶囊 |

> 开工前按阶段按需读取 `references/`，不一次性硬背全部细则。

---

## 二、7 阶段质量门禁（严格顺序推进）

```text
Phase 1 需求路由 & 前期定界  ──▶  读 references/01-director-modes.md
   ↓
Phase 2 音频提取 & 0.1s 实听校准（绝不盲猜时间轴！）
   ↓
Phase 3 歌词意象 × 画面双层分镜表 + 真实地标 search_web 调研（用户确认）
        ──▶  读 references/03-cinematography-editing.md
   ↓
Phase 4 拷贝 templates/ 统一引擎 + 主角定妆样图确认（Mode A 必过门禁！）
   ↓
Phase 5 编写全片场景与运镜（多幕拆分 scenes_act*.js）
        ──▶  读 references/02-visual-bible.md
   ↓
Phase 6 100% 全场景逐帧自查排雷（先跑 --contact-sheet / --stills-only 肉眼审完改到 9.5+/10！）
        ──▶  读 references/04-qc-and-bugbook.md
   ↓
Phase 7 离线 1080p 30fps MP4 导出 + ffprobe 实片复核 + 可选离线双击预览包交付
```

---

## 三、核心实操命令与架构约定

1. **统一模块引擎（`templates/core/`，彻底告别旧版双引擎分裂）**：
   - 拷贝 `templates/` 到新项目目录。默认 **`480×270`（4× 整数无损放大至 1080p）**；如需复古粗颗粒，仅修改 `core/engine.js` 第一行 `RESOLUTION_MODE = 'retro'`（`320×180` 6×），全套 API 100% 通用。
   - 模块分工：`core/engine.js`（帧缓冲/多边形/Bayer）· `core/atmosphere.js`（叠加光晕/真水洼镜像/斜雨/硬阶光束/色板锁定/网点雾/焰烟）· `core/world.js`（色板/6 层雪山/S 溪流/4 阶雕塑树/树框/Niwa 轴测浮岛与斜瓦屋）· `core/characters.js`（通用角色与整数放大特写）· `core/cinema.js`（`composeCameraFX` 运镜/IMAX 黑边/气泡/微胶囊/单行字幕）。
2. **音频提取与听轨校准（Phase 2）**：
   ```bash
   ffmpeg -y -i "<source_video>" -vn -c:a aac -b:a 192k "<workspace>/song_audio.m4a"
   ```
   按 25–30s 切 16kHz 单声道 MP3 放入 `scratch/`，用 `read_file` 实听把 `lrc.js` 每条**单句一行**歌词校准至 `0.1s`。
3. **100% 视觉质检（Phase 6）**：
   ```bash
   rm -rf preview_frames && python3 render_mv.py --stills-only --contact-sheet
   ```
   长片按幕生成多张 Contact Sheet 或导出全部静帧，用 `read_file` **一张不落地检查**并修完穿帮后再导 MP4。
4. **原生 1080p 渲染 & 离线双击预览（Phase 7）**：
   ```bash
   python3 render_mv.py --fps 30 --duration <总时长> --audio "<workspace>/song_audio.m4a" --out "<workspace>/<歌名>_专属像素MV.mp4"
   python3 render_mv.py --build-preview   # 1 秒生成零服务器双击预览包（可选给客户自看/AI 微调）
   ```
   渲染耗时任务使用后台模式 + `NotificationTimeoutSeconds: 600`（不轮询），导出后用 `ffprobe` + 实片抽 2 帧复核。

---

## 四、不可违背的 8 条红线

1. **先查后画、零模板复用（含结局去套路化）**：真实校门、街道、App、店铺、歌手、宠物品种写代码前必用 `search_web` 调研；绝不让不同房间/舞台长得一模一样，禁止滥用对称神庙空柱子；**每支 MV 的大结局也必须结合歌曲与故事量身定制（见 `03-cinematography-editing.md` 6 大电影结局原型），严禁每次都偷懒套“拍立得吐照片”！**
2. **歌词 × 画面双层绑定**：每一镜无论讲什么个人回忆，都要在光影/道具/动态粒子中呼应此刻歌词意象；单句一行字幕，绝不并列两句。
3. **真实因果与隐私边界**：开拍前必核对关键事件先后顺序、谁说了哪句台词，以及结尾是否为纯纪念/求婚（绝不擅自强加用户未要求的“求婚”字样）。
4. **自然演技，封杀机械弹跳**：待机/聊天严禁 `Math.sin(t * 8)` 上下跳动或左右鬼畜滑行；特写/镜面一律走 `drawCharacterZoom` 整数倍放大确保 100% 同一人。
5. **硬朗像素质感，拒绝毛坯与灰雾**：户外必配 6 层纵深/光影带/雕塑树/零空白地面/前景暗框；夜景必走 `Dry Base + applyAdditiveBloom + applyPuddleReflection`；窗口内渐变一律用 `ditherRect`（严禁 `ditherSky` 横扫抹白墙面）。
6. **每镜 ≥ 4 组微动态 + 动态运镜**：用 `SCENE_SHOTS` + `composeCameraFX` 赋予每镜呼吸与推拉摇移，告别静态幻灯片。
7. **单作用域零重名**：`render_mv.py` 会剥离 `import/export` 拼入同一 `<script>`，跨文件严禁重复声明同名顶层标识符。
8. **100% 自检再交付**：禁止只抽 3 张就宣称完成，必须自己先按 `references/04-qc-and-bugbook.md` 排完所有雷。

---

## 五、按需参考手册索引

- [references/01-director-modes.md](./references/01-director-modes.md) — 三大创作模式前期访谈、时间线核对、实景调研与主角定妆门禁（Phase 1 & 4 必读）
- [references/02-visual-bible.md](./references/02-visual-bible.md) — 6 大正交像素视觉支柱（空间景深 / 光影色板 / 地表生态 / 物理大气 / 轴测箱庭 / 人物演技）（Phase 5 必读）
- [references/03-cinematography-editing.md](./references/03-cinematography-editing.md) — 歌词双层对轨、加速剪辑曲线、运镜与 IMAX 高潮编排、8 大高分分镜配方（Phase 3 & 5 必读）
- [references/04-qc-and-bugbook.md](./references/04-qc-and-bugbook.md) — Phase 6 逐帧自检门禁 + 12 大高频渲染穿帮 Bug 防御手册（Phase 6 必读）
