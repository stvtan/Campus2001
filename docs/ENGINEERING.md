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
| 音乐室与课桌 | buildings/music.js、joinery.js、classroom.js | musicCan、musicObstacle。二楼室内陈设还由 buildRoom 创建 |
| 操场、主席台、篮球场 | world/grounds.js、terrace.js、notice-and-rostrum.js | fieldY、fieldStop、rostrumFree、rostrumY |
| 校门、街道、树木、人物 | world/gate-and-land.js、neighborhood.js、trees.js、pupil.js、crowd.js | 建模顺序、随机种子、遮挡与行走边界 |
| 拍摄、漫游与 UI | controls/views.js、walk.js、input.js、plan.js，index.html、style.css | select、frontCheck、free、move、showWing、帮助文字，桌面与竖屏都检查 |
| 光照与材质 | engine/render.js、materials.js、lightmap.js、decode-light.js | renderModel、unwrapDaylight、surfaceFinish、readBounce |

### 当前坐标约定

单位为估计的米。x 沿前院教学楼横向，y 向上，z 正向指向前院。f 是从 0 开始的楼层编号。H 为标准层高 3.68。frontSurface(f) 返回走廊面高度，一楼为 0.60，二至五楼为 3.68 × f + 0.15。逐层视点高度再加 1.68。西楼与操场侧外廊有局部坐标旋转，分别核对所在分区的坐标转换。

| 前院参数 | V24 数值 |
|---|---|
| 双门中心 x | −23.33、−13.31 |
| 首层通道所在开间 x | −12 到 −8，碰撞通行范围更窄 |
| 二至五楼办公室门中心 x | −10.97 |
| 前院卫生间中心 x、净模型宽度、门中心 x | −5.50、4.872、−6.34 |
| 卫生间前后 z | 1.163、−5.377 |

这些参数用于复现当前模型，精度不代表实测精度。

### 光照与贴图

assets/00 为浮雕，01 为彩绘，02 至 04 为天空，05.bin 为 4096 × 4096 间接光数据，06 至 10 为道路、铺装和表面纹理，11 至 34 为四组环境反射贴图，35 为 WebGL 不可用时的预览。文件编号对应 window.campusMedia 下标。保留位次。

增加墙体或改变几何顺序可能改变全局图集布局，使未改的区域也出现旧阴影。修改后比较正常版和 `--neutral` 调试版。后者只将间接光采样替换成固定值，实时光影仍保留。若出现错位，先确认旧图集能否复用。源码保留 unwrapDaylight、sendBake 和 collectDaylight 的接口线索。重新计算与编码图集仍需单独开发。

## 验收路线

1. 打开 dist 中的单页。能转动、移动并出现二级按钮才说明进入 3D。仅出现静态预览时检查浏览器 WebGL 支持。按住鼠标左键拖动或按 F 锁定，WASD 移动，Shift 加速，空格跳跃。
2. 初始前院视角点「逐层」，依次点 1 至 5 楼。相同横向位置下，一楼见通道，上四层见办公室，卫生间门位对齐。回到一楼走完台阶和通道，走进教室前门从后门出来。检查无空墙、穿墙或突然跌落。
3. 选「二楼走廊」进入「平面图」，切换楼层，核对中廊办公室、操场侧教室和东端楼梯。测试主梯、桥接楼和南窗内梯的上下折返。
4. 切换天气、人物、鸟瞰和音乐室。用相同机位和天气与 original 对比。H 隐藏界面，P 切换人物。检查窄屏下的触摸方向与按钮可达性。

迁移时完成源码基准比对、打包往返、Node 解包和局部通行逻辑测试。check.cjs 在本地执行工程脚本的指定片段，检查若干采样点，不包含真实 GPU 绘制或完整行走路径。云端浏览器未能连接临时服务器，最终画面及操作仍须在 Mac 上检查。
