# 贵阳实验二中 · 2001 年宅吉校区

以校友记忆、实景和航拍资料复原约 2001 年的校园。用浏览器从校门口步行进入前院，穿过教学楼、外廊和操场。场景、材质和光照打包为一个离线 HTML 文件。

**本地场景 V49**　[建筑变化](docs/CAMPUS.md) · [工程验收](docs/ENGINEERING.md#v49-弧窗与篮球场南侧台阶) · [本机对照索引](docs/PREVIEWS.md)

**Nostovia 在线测试版 V44**　[打开校园](https://nostovia-d1gyd3gtq905d8f0a-1564403819.tcloudbaseapp.com/) · [构建与发布](DEPLOYMENT.md) · [运维](OPERATIONS.md) · [实测](PERFORMANCE.md) · [技术路线](PROJECT_VISION.md)

在线版仅供小范围测试，从校门开始漫步。下文命令针对完整离线开发版。两种构建分开，推送 Git 不触发网站更新。

## 开始漫游

GitHub 仓库包含 `src/` 场景源码、`assets/` 所需素材和 `tools/` 构建与测试脚本。[忽略规则](.gitignore)排除了本地构建目录 `dist/` 和发布目录 `release/`。首次克隆或下载源码时没有这两个目录。下方的构建命令会自动创建 `dist/`，生成该提交对应的离线网页。在线版的三个文件另在 `release/dist/` 生成，见[部署说明](DEPLOYMENT.md)。

已有本地预览时，双击 `dist/Campus2001.html`。先看版本说明，点「操作说明」查看键鼠与触控用法。点「开始漫游」后加载校园，默认从校门出发。从 GitHub 首次获取时，需要 Git、Python 3.9 以上和 Node.js 18 以上。构建使用 Python 标准库，无需 npm 安装或本地服务器。

```sh
git clone https://github.com/stvtan/Campus2001.git
cd Campus2001
python3 tools/build.py --verify
node tools/check.cjs
open dist/Campus2001.html
```

最后一行适用于 macOS，其他平台可用浏览器打开同一文件。按 W 直行，按 1 或点「校门」返回起点。

## 操作与路线

- 选「操场 → 内院台阶」从圆弧窗旁向西上操场，选「南弯道」反向下阶。也可在下平台绕过楼角，沿挡墙下方的路走到篮球场南侧。地址末尾加 `#yardsteps` 或 `#southbend` 可从两端出发。[入口位置和楼前间距](docs/SOURCES.md#v49-弧窗与篮球场南侧台阶)仍待核实。

- 选「校门 → 音像店」到对街的光碟和磁带柜前，或选「教学楼 → 乒乓台」看操场南侧内院的四张球台。地址末尾加 `#records` 或 `#pingpong` 可直达。[铺位](docs/SOURCES.md#v42-金仓路街铺和内院球台)和[球台位置](docs/SOURCES.md#v43-球台与航拍)按回忆推定。
- 选「操场 → 国旗」，点右上角天气图标切换晴日、夕照、阴天，观察旗面随阵风展开和垂落。风力在本地模拟。直接打开页面仍从校门出发，地址末尾加 `#flag` 可从旗杆前开始。
- 按 8 到西楼，选「台阶」查看一楼入口。按住 W 上七级石阶，穿过左门沿南窗上楼。右门通往教室。
- WASD 或方向键移动，按住 Shift 向前冲刺，空格跳跃，C 蹲下。锁定鼠标后也可用 Ctrl 蹲行。手机用左侧摇杆，向前推满冲刺。右上角「？」可设置稳定镜头。
- 按 V 或点山景图标切换动画和原景。选「校门 → 树影」看前院台阶，选「操场 → 台上」看远山。
- 按 G 或点「装备」在空场景使用 PAC-9。左键开火，右键瞄准，R 换弹，再按 G 收起。按 F 锁定鼠标，Esc 释放。鸟瞰在「？」里，也可按 7 进入。
- 见[测算及误差](docs/HEIGHTS.md)与[控制器接入](docs/ENGINEERING.md#v32-移动与装备)。人物身高 1.60 米，站立眼高 1.48 米。建筑和球场沿用 V31 尺寸。
- 选「教学楼 → 过道 → 北排」看从办公室过道转入北排外廊的路线。首层图蓝线标出通往东梯的方向。「二楼走廊 → 平面图」可切换二到六楼。
- 选「阶梯教室」从一楼北侧后排面向南侧黑板。「门口」和「北门」通同一间音乐教室。「会议室」在楼上，连接前院廊与北折廊。选「穿楼」可切换北排一楼推定出口的开闭。
- 选「篮球场 → 后门」看传达室。选「南口」或「北口」向东走可到篮球场。点「路线图」可在球场与教学楼两幅图间切换。离线网页地址末尾加 `#backgate`，点击开始后直接看后门。普通入口仍在校门。
- 选「篮球场 → 下阶」，按住 W 向东下到楼前，右前方是教学楼长阶。选「回看」向西上高台，右转往篮球场和后门。离线地址末尾加 `#courtsteps` 可从高处下阶，加 `#courtup` 可从低处上阶。

## 版本管理

日常在 `main` 工作，`origin` 指向 [stvtan/Campus2001](https://github.com/stvtan/Campus2001)。场景以提交和[标签](https://github.com/stvtan/Campus2001/tags)保存，日常构建只更新 `dist/Campus2001.html`。每次提交前用 `git status` 和 `git diff --cached` 核对上传范围。新场景验收后，为对应提交创建新的 `campus-v数字` 标签并和主线一起推送，保留旧标签的原始指向。

| 回看内容 | 标识 |
|---|---|
| 初始基准 | `campus-v24`，原始页面也保存在 [original](original/Campus2001-v24-Lite.html) |
| V25 至 V34、V36 至 V49 | `campus-v45` 至 `campus-v49` 目前只在本机。V32 对应校门起点版，调整前的提交为 `e264f0e` |
| V35 试样 | `study-v35`，从留存的 Lab 源码恢复，以 V34 为父提交，独立于主线 |

回看 V39 时在当前仓库执行以下命令。只需把 39 换成目标版本号即可查看其他版本，包括 35。已取得标签后可离线使用。

```sh
git fetch origin --tags
python3 tools/preview.py 39
open dist/History.html
```

脚本在临时目录使用相应标签的打包脚本并做往返校验，只更新同一个 `dist/History.html`，保留当前分支、未提交改动和日常预览。仅在复测旧工具时使用 `--legacy`，例如 `python3 tools/preview.py 32 --legacy` 会重建 `dist/V32/Campus2001.html`。

## 开发和资料边界

- 每次修改后运行 `python3 tools/build.py --verify` 及 `node tools/check.cjs`。连续修改可用 `python3 tools/build.py --watch`。原始迁移校验 `--baseline` 只适用于 V24。
- 排查光照时，`python3 tools/build.py --neutral --verify` 会生成 `dist/Campus2001-neutral.html`。普通漫游仅需要 `dist/Campus2001.html`。
- 仓库保持私有，历史提交含手绘及带实景的平面图。源码、必要素材、构建和测试工具、说明文档保存在 Git。构建结果、`reviews/`、原始照片、校友聊天、音频、图册、`private/` 和早期历史网页留在本机，另行备份。完整迁移包与项目外的资料不随 Git 同步。

## 查找文件

- [建筑与考证](docs/CAMPUS.md) 记录校友回忆、当前推定和要继续查证的问题。
- [代码和验收](docs/ENGINEERING.md) 说明模型坐标、函数入口、光照和走查路线。
- [资料索引](docs/SOURCES.md) 区分实景、标注、旧版推想和 32 个历史页面。
- [V24 原件](original/Campus2001-v24-Lite.html) 保留迁移前的原始字节。回看它无需构建。
- [AGENTS.md](AGENTS.md) 为本地 Codex 提供项目上下文。无需依赖先前聊天记录。

迁移于 2026 年 12 月 17 日。原版场景使用 Three.js r160，原 MIT 许可保留在 vendor 文件与页面模板中。
