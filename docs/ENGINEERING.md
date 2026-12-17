# 工程接手与验收

## 迁移内容

从 V24 单页反解出 1,006,177 字节 JavaScript，按函数边界拆成 32 个脚本片段，含 Three.js r160。36 个资源从原包逐项提取。模板、样式、加载器独立保存。构建脚本和测试为本次新写，原始开发目录、Git 历史、外部光照烘焙器没有找到。模型主要由程序化几何生成，无需寻找单独的校园 GLB。

构建按 src/order.txt 原序直接拼接字节，所有片段共享经典脚本作用域。新增文件可在文件尾保留换行并显式结束语句，加入顺序表。切勿直接按文件名排序，或对整套代码自动格式化后再做首次比对。资源按顺序放在脚本前，脚本用原始 DEFLATE 压缩，每 13 位用两字符编码。Python 和原版压缩器得到的 HTML 哈希可不同。基准检查对照解压后的脚本及每项资源，并对照去除压缩数据和长度差异的页面。

## 从问题定位代码

以下均相对于 src/。在编辑器里搜索函数名即可。

| 任务 | 几何和数据 | 联动检查 |
|---|---|---|
| 前院开口、双门教室、厕所 | buildings/teaching.js 的 teachingFloor、classDoor、washBay、smallOfficeDoor | 同文件 nearRooms，controls/routes.js 的 entryHeight、routeRoom，再看 controls/plan.js、views.js |
| 主体、外廊、门厅与斜窗 | buildings/school.js 的 school、wings、tower，foyer.js 的 buildFoyer、buildTowerStairs | office-and-windows.js、end-stairs.js、controls/routes.js 的 routes9 |
| 西楼、桥接楼、实验楼 | buildings/west.js、bridge.js、lab.js | westZone、westHeight、bridgeFree、labAccess 以及视点参数 |
| 音乐室与课桌 | buildings/music.js、joinery.js、classroom.js | musicCan、musicObstacle、linkFree。主楼二楼普通教室详模由 buildRoom 创建 |
| 操场、主席台、篮球场 | world/grounds.js、terrace.js、notice-and-rostrum.js | fieldY、fieldStop、rostrumFree、rostrumY |
| 校门、街道、树木、人物 | world/gate-and-land.js、neighborhood.js、trees.js、pupil.js、crowd.js | 建模顺序、随机种子、遮挡与行走边界 |
| 拍摄、漫游与 UI | controls/views.js、walk.js、input.js、plan.js，index.html、style.css | select、frontCheck、free、move、showWing、帮助文字，桌面与竖屏都检查 |
| 光照与材质 | engine/render.js、materials.js、lightmap.js、decode-light.js | renderModel、unwrapDaylight、surfaceFinish、readBounce |

### 当前坐标约定

单位为估计的米。x 沿前院教学楼横向，y 向上，z 正向指向前院。f 是从 0 开始的楼层编号。H 为标准层高 3.68。frontSurface(f) 返回走廊面高度，V25 起一楼前院外廊为 0.98，二至五楼为 3.68 × f + 0.15。逐层视点高度再加 1.68。西楼与操场侧外廊有局部坐标旋转，分别核对所在分区的坐标转换。

| 前院参数 | V24 数值 |
|---|---|
| 双门中心 x | −23.33、−13.31 |
| 首层通道所在开间 x | −12 到 −8，碰撞通行范围更窄 |
| 二至五楼办公室门中心 x | −10.97 |
| 前院卫生间中心 x、净模型宽度、门中心 x | −5.50、4.872、−6.34 |
| 卫生间前后 z | 1.163、−5.377 |

上表用于复现 V24。V26 调整了后门中心，当前数值见下文。小数位不代表实测精度。

### 光照与贴图

assets/00 为浮雕，01 为彩绘，02 至 04 为天空，05.bin 为 4096 × 4096 间接光数据，06 至 10 为道路、铺装和表面纹理，11 至 34 为四组环境反射贴图，35 为 WebGL 不可用时的预览。文件编号对应 window.campusMedia 下标。保留位次。

增加墙体或改变几何顺序可能改变全局图集布局，使未改的区域也出现旧阴影。修改后比较正常版和 `--neutral` 调试版。后者只将间接光采样替换成固定值，实时光影仍保留。若出现错位，先确认旧图集能否复用。源码保留 unwrapDaylight、sendBake 和 collectDaylight 的接口线索。重新计算与编码图集仍需单独开发。

## V27 的建模与校验

- `src/buildings/lecture.js` 与 `music.js` 共用三角形及半圆外轮廓。教学楼端取 `pitchParts[1]` 局部横坐标 8.35 米，暂留 2.70 米开间。由教学楼与阶梯教室两端墙面的法线求交确定折点。`northSide` 和 `northStrip` 共用折角斜接边，避免走到转角处被隐形墙挡住。
- `lectureHeight` 和 `northWalk` 对应廊面、侧梯与座席。暂定廊下地面 0.15 米，二楼 3.83 米，侧梯 22 级。二楼北门内再上六级到后排，座席向南下降共 0.90 米。前院连廊同层接到教室前部。以上均按模型院地估计。
- `setPassage` 同步切换独立合批的墙窗、阴影及通行状态。默认关闭，不写入本地存储。按「阶梯教室 → 穿楼」可在同一机位对比。二楼平面图标出两条连廊，切到三至五楼会隐藏。
- 删除旧连楼后，`engine/materials.js` 在受影响的院地局部淡化旧版间接光残影，保留实时日影。没有重新烘焙全场光照。比对时另运行 `python3 tools/build.py --neutral --verify`。
- `python3 tools/build.py --verify` 和 `node tools/check.cjs` 通过。新增检查覆盖操场外廊到北折廊再到前院廊、廊下经北门侧梯上楼的往返、踏步高度、座席阻挡、旧连楼移除和穿楼开关。浏览器离线加载进入 3D，已用键盘试走穿楼往返、封回阻挡及侧梯上楼，检查二楼平面图和 375 像素窄屏。未用真机验证触控。

## V26 的建模与校验

- 西梯与教室共享一条北立面。西端 x 从 −28 至 −12，`galleryStair` 所在梯间到 x = −21.6，z 从 −7.8 到 −4。教室占余下 9.6 米。前门仍在 x = −13.31，后门从 −23.33 调到 −20.55。两跑沿 x 轴，西平台接前院外廊和桥接楼。检查楼梯时要同时看 `end-stairs.js`、`westApproach`、`routes9` 和 `entryHeight`。
- `buildings/music.js` 的 `link2` 定义连廊中心线，转角为 (17.8, 3.56)、(17.8, 8.60)，二楼门在 (29.07, 8.60)。`linkSide` 生成两侧玻璃、柱和示意图边界，`linkFree` 限制二层步行。廊面与主楼二层同高。楼下避让 `linkPosts` 中的实际柱位。
- `musicFootprint` 同时生成楼板、屋顶和平面图。三角形底宽暂取 18.6 米、进深 11.6 米，向南凸出的半圆半径约 6.12 米，圆心 (35.31, 5.90)。邻接低楼在 `school.js` 沿斜墙收口。首层室内仍用 `musicCoord` 对应的局部坐标。`musicCan` 限制三角部分穿墙。
- `walk-test.js` 中旧的双门间距大于 8 米和连廊直行假设与影像约束冲突。现在核对 7.24 米门距、旧凸楼区域上方净空、各层西梯双向通行、连廊两次转向与旧直行路径封闭、三角和弧形屋面、楼下音乐教室往返。改动区域沿用 V24 索引，新面使用中性间接光，关闭受旧柱影影响的铺地采样。未重新烘焙。
- 浏览器离线载入成品并确认 `data-ready="3d"`，用键盘从主楼二楼通过两处折角到音乐楼门前再返回，走过西梯首段及折返段，并从前院走进一楼音乐教室。对照过正常版与中性光版鸟瞰，另核对 375 × 812 竖屏的鸟瞰和平面图。窄屏检查没有覆盖真机触控。

## V25 的建模与校验

- 教室四界、桌列、东西门、西梯和玻璃廊分别由 `classroom`、`galleryStair`、`link2` 等参数控制。北窗统一在 z = −7.617。二楼详模 `buildRoom` 旋转半圈，朝东布置。前门 x = −13.31，后门 x = −23.33。逐层相机在一楼的眼高为 2.66 米。
- `forecourt` 和 `portal` 分别控制前院长阶与门厅短阶。踏面高程和 `entryHeight` 共用级数、步深与标高。两处平台、室内办公室过道与内院地坪分别计算。玻璃廊使用二楼公共走道标高 3.83 米，限二楼通行。
- V24 光照图按全场表面重新排序会整体错位。新增 `assets/36.bin` 保存 V24 原 60,842 个表面的几何标识和图块尺寸。运行时按四角和法线检索原图块，未匹配的面使用中性间接光。几何未动但遮挡改变的面仍可能有残影，可按需标记 `userData.noBounce`，本次已处理教室东墙。实时阴影仍启用。未重烘焙。用 `node tools/index-light.cjs` 从只读原件复算并校验索引，文件缺失时才创建。
- 页面内置解包器将 Huffman 预读与实际位移分开，避免在本机 Node 25.5.0 默认优化下发生错误回退。用 `node tools/check.cjs` 可直接验证。该命令还用 `tools/geometry.cjs` 和 `tools/walk-test.js` 构建 Three.js 建筑网格，检查射线、实际移动、各层往返、两处台阶和光照坐标。模拟画布仅用于生成几何，不能代替真实浏览器验图。

## 验收路线

1. 打开 dist 中的单页。能转动、移动并出现二级按钮才说明进入 3D。仅出现静态预览时检查浏览器 WebGL 支持。按住鼠标左键拖动或按 F 锁定，WASD 移动，Shift 加速，空格跳跃。
2. 初始前院视角点「逐层」，依次点 1 至 5 楼。相同横向位置下，一楼见通道，上四层见办公室，卫生间门位对齐。回到一楼走完台阶和通道，走进教室前门从后门出来。检查无空墙、穿墙或突然跌落。检查「教室 → 北窗」能否看到操场。在「二楼走廊 → 玻璃廊」向东，右转向前院、再左转到音乐楼二层门前，沿原路返回，并在平面图中核对仅二楼显示玻璃廊。
3. 选「二楼走廊」进入「平面图」，切换楼层，核对中廊办公室、操场侧教室和东端楼梯。测试主梯、桥接楼和南窗内梯的上下折返。
4. 切换天气、人物、鸟瞰和音乐室。「鸟瞰 → 主楼俯视」看北侧屋顶线，「鸟瞰 → 连廊与音乐楼」看两个转角与圆弧。用相同机位和天气与 original 对比。H 隐藏界面，P 切换人物。检查窄屏下的触摸方向与按钮可达性。

V24 迁移时完成源码基准比对、打包往返、Node 解包和局部通行逻辑测试。check.cjs 在本地执行工程脚本的指定片段，检查若干采样点，不包含真实 GPU 绘制或完整行走路径。V24 迁移时云端浏览器未能连接临时服务器。V26 的本地浏览器实测范围见上文。
