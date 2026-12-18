# 贵阳实验二中 · 2001 年宅吉校区

**当前工作版 V40，基准标签为 `campus-v24`。** 打开[离线场景](dist/Campus2001.html)，起点在校门外，面向教学楼。按 W 直行进入前院，按 1 或点「校门」回到起点。

- V40 清理台阶、墙裙、隔墙和地面重叠，校正内院侧阶、看台落脚和斜墙、弧墙贴图。查看[移动闪烁对照](dist/V40/Compare.html#micro)与[验收记录](docs/ENGINEERING.md#v40-墙体台阶与贴图)。北排西端修正屋顶小间位置。额外楼梯尚待证实，详见[实景、卫星图与可切换的梯井假设](dist/V40/Evidence.html)。
- V39 改善远山和低空的衔接。[看台全景和两处放大对照](dist/V39/Compare.html)可切换到夕照、阴天。山形沿用 V38，校园模型保持不变。见[山脊与低空](docs/ENGINEERING.md#v39-山脊与低空)。
- V38 修正从看台望向北侧住宅和体育馆后的两段远山。[看台全景与两处放大对照](dist/V38/Compare.html)使用接近反馈截图的视角。校园模型沿用 V36。
- V37 只调整校外远山。选「操场 → 台上」朝体育馆看，或看 [V36 与 V37 同机位对照](dist/V37/Compare.html)。山形为视觉推定，校园模型和其余美术保留 V36。见[远山与模型的关系](docs/ENGINEERING.md#v37-校外远山)。
- V36 加入前院树影、微风和外廊接缝阴影。选「校门 → 树梢」看枝叶，选「校门 → 树影」看阳光落在台阶前。按 V 或点山景图标原地切换动画和原景。停步后风会渐歇，阴天收起碎光。见[V35 与 V36 八个机位对照](dist/V36/Compare.html)及[方法与测试](docs/ENGINEERING.md#v36-夏日树影)。
- 本地回看可打开 [V35 试样](dist/CourtyardStudy/Campus2001.html) 或 [V34 对照](dist/V34/Compare.html)。这些对照依赖本机 dist 存档，普通离线漫游只需要当前单页。
- 按 8 到西楼，选「台阶」查看[一楼入口](dist/V33/WestSteps.jpg)。按住 W 上七级石阶，穿过左门沿南窗上楼。右门通往教室。
- WASD 或方向键移动，按住 Shift 向前冲刺，空格跳跃，C 蹲下。锁定鼠标后也可用 Ctrl 蹲行。手机用左侧摇杆，向前推满冲刺。右上角「？」可设置稳定镜头。
- 按 G 或点「装备」在空场景使用 PAC-9。左键开火，右键瞄准，R 换弹，再按 G 收起。按 F 锁定鼠标，Esc 释放。鸟瞰在「？」里，也可按 7 进入。
- [V32 航拍比例对照](dist/V32/Proportions.html)可拖动或叠加，点「北排屋面」看檐线。见[测算及误差](docs/HEIGHTS.md)与[控制器接入](docs/ENGINEERING.md#v32-移动与装备)。人物身高 1.60 米，站立眼高 1.48 米。建筑和球场沿用 V31 尺寸。
- 选「教学楼 → 过道 → 北排」看从办公室过道转入北排外廊的路线。首层图蓝线标出通往东梯的方向。「二楼走廊 → 平面图」可切换二到六楼。
- 选「阶梯教室」从一楼北侧后排面向南侧黑板。「门口」和「北门」通同一间音乐教室。「会议室」在楼上，连接前院廊与北折廊。选「穿楼」可切换北排一楼推定出口的开闭。
- 选「篮球场 → 下阶」，按住 W 下台阶到楼前铺地，再上长阶。选「回看」从下面看球场。足球场与篮球场之间平走，西楼一端保留下行台阶。

复原依据见[建筑记录](docs/CAMPUS.md)与[实景索引](docs/SOURCES.md)。当前版本请用 `python3 tools/build.py --verify` 和 `node tools/check.cjs`，下文首次迁移流程仅适用于未修改的 V24 包。

**V24 初始迁移说明。** 先双击 [dist/Campus2001.html](dist/Campus2001.html) 看当前场景。页面内含 Three.js、贴图与光照，离线可打开。首次查看建议选择「逐层」，对照 [V24 前院通道定位图](references/plans/Campus2001-v24-Plan.png)。历史版本、原始照片和校友聊天截屏供本地参考。

## 在 Mac 上开始

在 Finder 里打开解压出的 Campus2001 文件夹。终端输入 `cd `，把该文件夹拖进终端，回车。随后执行以下命令。

```sh
codex
```

第一次可以直接发给 Codex 这段话。

> 请先读 AGENTS.md、README.md 和 docs 下的交接说明。执行 python3 tools/build.py --baseline 和 node tools/check.cjs，再用 open dist/Campus2001.html 打开预览。若本目录尚不属于任何 Git 仓库，初始化本地 Git，按 README 建立 V24 基准提交。保持 V24 场景原样，告诉我校验情况和待核实的空间关系，等我给出下一处修改。

## 自己运行

构建只需要 Python 3.9 或更高版本的标准库。回归测试需要 Node.js 18 或更高版本。无需 npm install，也不需要启动服务器。若想直接查看现有场景，可以跳过所有命令。

| 时机 | 在项目根目录执行 | 作用 |
|---|---|---|
| 首次接手，修改前 | `python3 tools/build.py --baseline` | 与 original 中的 V24 对照，允许压缩字节不同 |
| 每次改动后 | `python3 tools/build.py --verify` | 重建 dist 并将产物解码，与当前源码、素材逐项比对 |
| 构建完成后 | `node tools/check.cjs` | 运行 HTML 内置解包器，检查前院的局部通行规则与逐层视点 |
| 打开页面 | `open dist/Campus2001.html` | 使用 Mac 默认浏览器 |
| 频繁修改时 | `python3 tools/build.py --watch` | 保存后自动重建，浏览器按 ⌘R 刷新，终端按 Ctrl+C 结束 |
| 排查光照问题 | `python3 tools/build.py --neutral --verify` | 单独输出 dist/Campus2001-neutral.html，禁用旧间接光图采样 |

`--baseline` 专用于迁移验收。日常改动后的内容会与原件不同，改用 `--verify`。不在 src/index.html 预览，它是模板。单文件交付只需复制 dist/Campus2001.html。

## 可选的本地 Git 基准

在新目录且不属于其他仓库时执行。若已有仓库，先检查 git status 和现有提交。未配置 Git 作者信息时使用自己的姓名和邮箱。以下命令不设置远程地址。

```sh
git init
git add .gitattributes .gitignore README.md AGENTS.md docs src tools assets original references/plans archive/history.sha256
git status --short
git commit -m "保存实验二中 2001 年校园 V24 迁移基准"
git tag campus-v24
```

Git 默认排除了大体积的历史网页、私人照片、聊天截图、音频、图册和构建结果。请单独备份完整迁移包。平面图中也含实景影像，仓库按私人项目管理。

## 查找文件

- [建筑与考证](docs/CAMPUS.md) 记录校友回忆、当前推定和要继续查证的问题。
- [代码和验收](docs/ENGINEERING.md) 说明模型坐标、函数入口、光照和走查路线。
- [资料索引](docs/SOURCES.md) 区分实景、标注、旧版推想和 32 个历史页面。
- [V24 原件](original/Campus2001-v24-Lite.html) 保留迁移前的原始字节。回看它无需构建。
- [AGENTS.md](AGENTS.md) 为本地 Codex 提供项目上下文。无需依赖先前聊天记录。

迁移于 2026 年 12 月 17 日。原版场景使用 Three.js r160，原 MIT 许可保留在 vendor 文件与页面模板中。
