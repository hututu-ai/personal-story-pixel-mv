# 02 · 像素电影视觉圣经（6 大正交画质支柱 · v4.0）

编写 `scenes.js` 与 `scenes_act*.js` 前必读。所有原则已经去重统一、零前后矛盾，全部对应 `templates/core/` 的原生函数。

---

## 支柱 1：6 层纵深空间（告别“贴纸背景前站桩”）

户外与大场景严禁退化成“一块蓝天 + 一块平绿草地”，按纵深从远到近叠满 6 层：
1. **Plane 0 · 丝绒天空与平底柔彩云**：`pb.ditherSky(0, horizonY, stops, 14)` + `drawPainterlyCloud`（无死黑描边、无竖直切线）+ 偶发 `drawStarfield` / `drawCraterMoon` / `drawSkyWisps`。
2. **Plane 1 · 多面法线远山与水平山岚**：`drawFacetedMountainRange` 遵循“形状 × 法线朝向 × 材质”思维，左受暖阳奶油面 × 右入冷蓝阴影面，山腰切一条水平乳白雾带。
3. **Plane 2 · 空气透视远林 / 城市剪影 / 静湖**：低饱和冷青灰山林或 `drawSkylineSilhouette`（带 1px 天光顶沿与零星暖窗）。
4. **Plane 3 · 中景视觉锚点地标**：斜向延伸的建筑/栈道/桥梁/古亭/城市纵深小巷——**优先 2.5D 斜向透视或留出向深处收窄的侧巷，拒绝整屏死板平面立面**。
5. **Plane 4 · 零空白质感地表与引导线**：
   - 草地必做 **暖金阳斑 × 冷蓝树荫** 斜切光影带，配 `drawWindingStream`（近大远小 S 形溪流）或 `drawCobblePath`（透视鹅卵石路）+ `drawGrassTuft` / `drawWildflower`；
   - 室内严禁“空墙 + 大床/大方桌”毛坯房：必配墙面肌理/挂画/窗外景深（窗内天空一律用 **`pb.ditherRect`**！）/合理比例家具/暖光锥。
6. **Plane 6 · 超近景暗色框景（Vignette Framing）**：用 `drawOverhangingTreeFrame`（角落树干 + 垂坠摆动藤蔓 + 暖灯串）或 `drawForegroundGrass`（底端风动暗草浪）立刻拉出电影纵深！

---

## 支柱 2：色相偏移色板 × 光影锐度统一规范

解决“到底什么时候用 `softGlow`、什么时候用 `applyAdditiveBloom`、什么时候用 `drawPixelGodRays` / `snapToPalette`”的唯一标准口径：

- **色相偏移描边（绝不用死黑 `#000000`）**：夜空/人物外轮廓用 `#23192e` / `#1a1433`，原木/金属用 `#5c3c1e`，云朵与花瓣**不加黑边**。
- **统一色板（`PALETTES`）**：全片保持高级克制的冷暖对比，避免荧光纯色；尾声统一轻压 `pb.applyFilmVignette(0.16)`。
- **光影工具精准分工（不混用、不发灰）**：
  1. **晴日/室内斜射阳光束** → 用 `drawPixelGodRays(pb, ..., quantSteps=3)`，保持 2–4 阶硬朗像素光阶，拒绝灰蒙蒙平滑渐变；
  2. **夜景灯笼 / 暖窗 / 招牌 / 孔明灯 / 火焰烘暖周围墙体** → 用 `applyAdditiveBloom`，叠加提亮且保留木纹砖纹清晰度；
  3. **薄雾 / 花粉 / 炊烟 / 谷底云岚** → 用 `drawStippledMistField`（4×4 Bayer 稀疏网点），绝不糊成毛玻璃；
  4. **低对比大面积天空与墙面过渡** → 用 `pb.ditherSky`（仅全宽天空）或 `pb.ditherRect`（局部矩形）；
  5. **需要极致独立游戏硬像素锐度（如 *Celeste / Eastward* 风格）** → 场景绘完后对局部或全屏调用 `snapToPalette(pb, paletteHexArr, { dither: 10 })`。

---

## 支柱 3：4 阶雕塑感自然与统一方向长阴影

- **彻底封杀廉价圆球树**：所有乔木、松树、樱花树均使用 `drawSculptedFoliage` / `drawCoastalPine` / `drawIsoSakuraTree`（5 级色相偏移叶簇 + 龟裂树干 + 根部草簇），礁石用 `drawSculptedRock`。
- **全局锁定单一光源方向**：树、建筑、栏杆、宠物与人物统一向同侧投射带冷青/暮紫偏移的正片叠底阴影（`pb.castEllipseShadow` / `pb.shadePoly`），人物瞬间脚踏实地。
- **水面波光严格纯水平**：湖海倒影与高光用 x 低频 × y 高频水平波纹，**严禁 `sin(x + y)` 产生理发店斜纹**。

---

## 支柱 4：夜景与雨夜 `Dry Base × Atmospheric Post-Pass`

画城市夜景/雨夜/水岸时，严格按两层管线执行：
1. **80/20 冷暖干燥基底（Dry Base）**：80% 深靛蓝与暗褐木质/石砖，20% 炽热暖窗/红灯笼/霓虹招牌；主体建筑旁留出**向深处收窄的纵深小巷**；瓦檐与路缘加 1px 冷蓝白天光高光（Wet Specular Rim）。
2. **真像素物理后处理（Post-Pass）**：
   - 先用 `applyAdditiveBloom` 烘暖门窗灯笼周边；
   - 再在湿石板水洼区调用 `applyPuddleReflection(pb, cx, cy, rx, ry, reflectAxisY, t)`——直接从帧缓冲垂直镜像 + 水平正弦水波 + FBM 湿边 + 雨滴涟漪，**彻底淘汰手画假黄块倒影**；
   - 最后叠加 `drawCinematicRain(pb, t, { warmZones })`，让雨丝经过暖灯区自动染金并在屋檐/地面弹起 V 形微水花。

---

## 支柱 5：Niwa 2.5D 轴测悬浮箱庭 × 像素焰烟（满画幅丰满构图，严禁孤岛漂空蓝屏！）

不要整支 MV 从头到尾都是平视横版！在展现“整片校园、老家院落、同居街区、回忆地图”时，穿插 1–2 镜 **2.5D 轴测俯视箱庭**，并严格遵守 **反空旷箱庭铁律**：
- **禁止“一小块绿色菱形孤零零漂在 65% 空蓝背景里”的偷懒构图！**
  - **背景必须有丰富纵深世界**：地平线叠加远山云海（`drawFacetedMountainRange`）、左右点缀带小树与细瀑的**远景伴生浮岛**、底层铺开多层云海（`drawPainterlyCloud`）与飞鸟，让画面 100% 有故事世界观；
  - **主岛占比拉满（画面宽度 ≥ 70–85%）且生态高密**：用 `drawIsoDioramaIsland(..., { waterfall: true })` 画出有机锯齿断崖、悬崖瀑布、斜向日照/冷阴影草坡与千点野花；岛上必配**多栋错落建筑群**（`drawIsoTiledHouse` 含深木护墙板与亮银屋脊 + `drawIsoGate` 院门牌坊）、**参天巨型主树与树荫池**（`drawIsoSakuraTree` `scale ≥ 1.4`）、**菜畦花圃（`drawIsoGardenPlot`）**、**翡翠微水塘（`drawIsoPond`）**与小径，杜绝只放 1 间光秃小屋的空荡感！
- 危机/篝火/救援场面叠加 `drawPixelFireAndSmoke`（白金→琥珀→猩红三阶跳动火舌 + 火星 + Bayer 网点飘烟）；
- 悬崖底部与受光角落叠 `drawStippledMistField` 点阵云雾与斜射花粉光网，地标文字只用 `drawDioramaPin` 极简圆角微胶囊（`10–11px` + 状态圆点），绝不遮挡建筑。

---

## 支柱 6：自然演技、特写一致与克制文字

- **禁止机械上下弹跳与鬼畜横滑**：`drawCharacter` 默认双脚稳踩地面，仅保留温和呼吸、走步、挥手、比耶、牵手、坐姿（`pose: 'sit'`）等自然表演；外部牵手连臂时传 `pose: 'none'` 防止四只手重叠。
- **特写 100% 同一人**：镜面、回眸、表情特写一律用 `drawCharacterZoom(pb, cx, footY, role, opts, 2|3)` 对原角色做整数倍无损放大，严禁另画一套大头方块脸。
- **远距离互动优先双室分屏**：异地通话优先画电影级双室分屏（共享窗外月色/夕阳/白鸽），避免冷冰冰黑框手机盒子。
- **克制留白**：默认不加右上角章节水印；画面已看懂则不加多余气泡；加 `drawPixelBubble` 时必须核对 **说话人左右位置 + `tailDir` 指向一致**。
