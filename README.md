# My Academic Page · 温景淇的学术主页

**[访问主页][home]**　[代表项目][projects]　[荣誉与专利][honors]　[证书与获奖原表][certs]　[实验笔记][notes]　[联系我][contact]

[![温景淇的学术主页，十颗大小各异的彩色行星围绕“小温系”中心转动](assets/homepage-preview.webp)][home]

我是温景淇，太原工业学院电子工程系电子信息工程专业本科生。我喜欢把电路、机械结构和嵌入式程序放在一起做实验，也喜欢摄影与编导。这个网站记录了我从第一次协助学长编写赛车技术报告，到负责“乒乓大师”电控开发的经历。

## 从三个项目看我的工作

### Pingpong Master 乒乓球智能训练系统

我们把移动发球、自主捡球和凹陷检测分拣集成在一套系统中。作为团队核心成员，我负责传感器、线路和控制器的布局与集成，基于 STM32 HAL 库编写嵌入式控制程序。团队使用 OpenMV 和 Jetson 处理视觉任务，用 SolidWorks 设计机械结构，再通过 3D 打印验证。

| 想看什么 | 资料入口 |
| --- | --- |
| 从捡球到分拣的整套流程 | [项目完整演示][pong-video] · [系统与模块说明][pong-guide] |
| 分拣机构怎样送球，视觉端怎样检测凹陷 | [直接打开第 9 页][slide9]，左侧是分拣机构，右下角是 OpenMV 检测画面。点击任一视频即可放大。 |
| 项目答辩和原始演示文件 | [19 页在线 PPT][slides] 的第 8、9、10、12 页共有 5 段视频。预览页也提供原版 PPTX 下载，约 169 MB。 |
| 控制板正反面和接口布局 | [旋转查看 PCB][pcb] · [正面图][front] · [背面图][back]。三维视图依据嘉立创 EDA 工程重建，部分元件采用简化模型。 |
| 视觉检测与分拣程序 | [OpenMV 检测示例](assets/projects/robotics/pingpong-detection.py) · [球体分拣示例](assets/projects/robotics/pingpong-sorting.py) |

### 土壤墒情检测智能车

我担任自动化土壤墒情检测智能车项目负责人。SQ-GX001 采用履带底盘和双探针机构。先导探针预打孔并检测阻力，检测探针随后下探取样。STM32 汇总土壤温湿度、pH、电导率等读数，再通过 ESP8266 上传到 OneNet。

[查看测量流程][soil] · [观看户外测试][soil-video] · [阅读《从双探针采样到远程读数》][notes]

### 室外智能驾驶赛车的文档编写

大一上学期，我通过实验室考核后第一次参加学科竞赛。我协助学长整合材料，共同编写第十九届全国大学生智能汽车竞赛室外智能驾驶挑战赛的技术报告和说明文档。报告从人工驾驶建图写起，依次介绍锥桶识别、赛道中心线生成、轨迹跟踪和整车调试。

[在线阅读 51 页技术报告][car] · [下载 Word 文档][word] · [观看室外演示][car-video]

## 其他项目和作品

| 项目 | 内容 | 资料 |
| --- | --- | --- |
| 藤壶清理机器人 | 面向船体水下附着物清理的概念设计，展示推进、吸附和清洁机构怎样配合。 | [结构与流程][hull] · [演示视频][hull-video] |
| 观赏鱼智能生态鱼缸 | CH32V307 采集水位、温度和光照，控制水泵与喂食舵机，并支持语音交互。 | [系统说明][fish] · [样机演示][fish-video] |
| 小温工具箱 | 用 Kotlin 和 Jetpack Compose 开发的 Android 应用。v0.14.0 收录 98 个工具，支持科学计算、函数绘图和单位换算。 | [功能与架构][tools] · [源码][tool-repo] · [安装包与更新说明][tool-release] |
| 曼波机器狗 | STM32F10x 控制舵机，支持蓝牙与语音指令。项目资料中还提供 PCB、Gerber、STL 和安卓控制端工程。 | [系统与物料][mambo] · [固件和 Keil 工程][firmware] |
| 林妄者 | 用 Python 和 Pygame 实现八方向动画、分块地图渲染和障碍寻路。地图编辑器可以修改通行区域。 | [开发说明][game] · [地图编辑器截图][editor] |
| 碳化硅外延层厚度的确定 | 2025 年全国大学生数学建模竞赛 B 题。利用红外反射干涉谱估算厚度，并比较双光束与多光束仿真结果。 | [建模说明][model] · [MATLAB 脚本](assets/projects/other/modeling-simulation.m) |
| 《什么是人工智能？》 | 用实验室四足机器狗演示语音交互，讲解人工智能的发展与应用。作品获校科普短视频大赛一等奖。 | [参赛正片][film] · [制作过程][film-guide] · [26 页答辩 PPTX][film-slides] |

## 竞赛、立项与专利

[荣誉年表][honors]收录 2024 至 2026 年的记录。下方列出部分成果，完整名单和证明材料可在[证书区][certs]按类别查看。

| 年份 | 赛事或事项 | 结果 |
| --- | --- | --- |
| 2025–2026 | 全国三维数字化创新设计大赛 18 周年精英联赛 | 乒乓球收发分拣系统获[全国二等奖](assets/honors/3d-national-second.webp)，藤壶清理机器人获[全国三等奖](assets/honors/3d-national-third.webp) |
| 2026 | 第九届中国高校智能机器人创意大赛 | [全国三等奖](assets/honors/robot-national.webp)、[山西赛区特等奖](assets/honors/robot-shanxi.webp) |
| 2026 | 第十五届“挑战杯”山西省大学生创业计划竞赛 | Pingpong Master 获[山西省三等奖](assets/honors/challenge-cup.webp) |
| 2026 | 大学生创新创业训练计划 | 自动化土壤墒情检测智能车，学校拟推荐省级 |
| 2026 | 一种带车载探针机构的土壤检测车 | 专利申请已受理 |

第十五届和第十六届节能减排社会实践与科技竞赛的获奖记录以原表截图展示，可分别查看[第十五届名单](assets/honors/energy-15.png)和[第十六届名单](assets/honors/energy-16.png)。

## 浏览和联系

- **[小温系](https://jingqiwen.github.io/my-academic-page/#particle-galaxy)**　十颗大小各异的行星分布在三条旋臂上，和周围的星尘同步转动。星球的名字来自我使用的编程语言、硬件平台和软件工具。每颗星球下方都有小字标注，旋转时文字跟随星球移动，始终保持水平。系统开启“减少动态效果”时，自动旋转和粒子飞溅会暂停。
- **星球名称**　C语言/C++星球、STM32星球、嘉立创EDA星球、Android studio星球、Python星球、51单片机星球、Matlab星球、SolidWorks星球、Adobe Illustrator星球和WPS星球。其中，带金色星环的淡紫色行星是 C语言/C++星球。
- **手机操作**　星云在联系方式和黄色的“查看我的大学经历”按钮之间。轻点一颗星球可短暂放大显示它的名字。双指在星云上张开或捏合，可在 65% 至 250% 之间缩放。右下角显示当前比例，点“复位”恢复原始大小。单指横向拖动可旋转视角，上下滑动可滚动页面。
- **电脑操作**　星云位于个人介绍右侧。鼠标停在星球上时，下方会显示放大的名字。星球表面和星环的粒子随鼠标靠近而散开，移开后重新聚拢。拖动鼠标可旋转视角，点击可触发粒子飞溅。键盘聚焦星云后，可用方向键旋转视角，按 Home 复位。
- **查看项目**　在电脑上悬停预览，点击项目图片或标题打开详情。在手机上，点右侧箭头可先展开简介。播放器支持高清与流畅版切换，具体选项取决于浏览器支持的格式。
- **查阅笔记**　在[实验笔记][notes]中搜索“洛朗级数”或“OneNet”，可定位到对应条目。搜索会匹配标题、摘要、分类和正文。
- **切换语言**　点击导航栏的 EN 或中文切换界面，浏览器会记住选择。原始报告、证书和视频保留原语言。
- **联系我**　邮箱 `2175414607@qq.com` · [GitHub](https://github.com/jingqiwen) · QQ 2175414607。主页[联系区][contact]的邮箱和 QQ 可点击复制。

## 本地预览与维护

网站使用 HTML、CSS 和原生 JavaScript，无需安装前端依赖。仓库包含高清媒体文件，首次克隆需要下载这些资料。

```bash
git clone --depth 1 https://github.com/jingqiwen/my-academic-page.git
cd my-academic-page
python -m http.server 8000 --bind 127.0.0.1
```

在浏览器打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/)。通过本地 HTTP 服务可以测试演示文稿分片下载、交互式预览和链接跳转。

| 要更新的内容 | 对应文件和数据 |
| --- | --- |
| 欢迎语、个人介绍、联系方式 | [index.html](index.html) 中的中文正文与 `data-en` 英文文本。[site.js](site.js) 处理语言切换、时钟、复制和导航。 |
| 页面布局与交互背景 | [site.css](site.css) 管理电脑和手机布局，[star-field.js](star-field.js) 绘制星空，[particles.js](particles.js) 处理粒子星云。 |
| 项目列表、详情与视频 | 在 [projects.js](projects.js) 中维护标题、简介和 `clips`，用同一项目键在 [project-robotics.js](project-robotics.js) 或 [project-other.js](project-other.js) 中配置封面、技术说明和资料链接。 |
| 视频和文档 | [assets/full/](assets/full/) 存放同名 MP4 和 WebM。项目文档与在线查看器分布在 [robotics/](assets/projects/robotics/) 和 [other/](assets/projects/other/)。原版乒乓大师 PPTX 由预览页按需合并四个文件分片。 |
| 荣誉和证书 | [honors.js](honors.js) 的 `honors` 数组同时生成时间线和证书区。[assets/honors/](assets/honors/) 保存原图、缩略图和获奖原表。 |
| 实验笔记 | 在 [notes.js](notes.js) 的 `noteEntries` 中补充中英文标题、摘要和正文。新分类在 `noteCategories` 中登记，筛选列表会自动更新。 |

每次修改后同步更新受影响的说明和链接，提交并推送到 GitHub 的 `main` 分支。GitHub Pages 从仓库根目录发布，`.nojekyll` 保留静态文件。可在[提交记录](https://github.com/jingqiwen/my-academic-page/commits/main/)查看具体变动，在[部署记录](https://github.com/jingqiwen/my-academic-page/actions)查看发布进度。发布后在电脑和手机布局下复查变更。

[home]: https://jingqiwen.github.io/my-academic-page/
[projects]: https://jingqiwen.github.io/my-academic-page/#projects
[honors]: https://jingqiwen.github.io/my-academic-page/#awards
[certs]: https://jingqiwen.github.io/my-academic-page/#certificates
[notes]: https://jingqiwen.github.io/my-academic-page/#notes
[contact]: https://jingqiwen.github.io/my-academic-page/#contact
[pong-video]: https://jingqiwen.github.io/my-academic-page/assets/full/pong-full.mp4
[pong-guide]: https://jingqiwen.github.io/my-academic-page/assets/projects/robotics/pingpong-guide.html
[slide9]: https://jingqiwen.github.io/my-academic-page/assets/projects/robotics/pingpong-slides.html?v=video#9
[slides]: https://jingqiwen.github.io/my-academic-page/assets/projects/robotics/pingpong-slides.html?v=video
[pcb]: https://jingqiwen.github.io/my-academic-page/assets/projects/robotics/pingpong-board.html
[front]: https://jingqiwen.github.io/my-academic-page/assets/projects/robotics/pcb-front.png
[back]: https://jingqiwen.github.io/my-academic-page/assets/projects/robotics/pcb-back.png
[soil]: https://jingqiwen.github.io/my-academic-page/assets/projects/robotics/soil-guide.html
[soil-video]: https://jingqiwen.github.io/my-academic-page/assets/full/soil-field.mp4
[car]: https://jingqiwen.github.io/my-academic-page/assets/projects/robotics/smartcar-report.html
[word]: https://jingqiwen.github.io/my-academic-page/assets/projects/robotics/smartcar-report.docx
[car-video]: https://jingqiwen.github.io/my-academic-page/assets/full/smartcar-01.mp4
[hull]: https://jingqiwen.github.io/my-academic-page/assets/projects/robotics/underwater-guide.html
[hull-video]: https://jingqiwen.github.io/my-academic-page/assets/full/underwater-02.mp4
[fish]: https://jingqiwen.github.io/my-academic-page/assets/projects/robotics/aquarium-guide.html
[fish-video]: https://jingqiwen.github.io/my-academic-page/assets/full/aquarium.mp4
[tools]: https://jingqiwen.github.io/my-academic-page/assets/projects/other/toolbox-guide.html
[tool-repo]: https://github.com/jingqiwen/xiaowen-toolbox
[tool-release]: https://github.com/jingqiwen/xiaowen-toolbox/releases/tag/v0.14.0
[mambo]: https://jingqiwen.github.io/my-academic-page/assets/projects/other/mambo-guide.html
[firmware]: https://jingqiwen.github.io/my-academic-page/assets/projects/other/mambo-firmware.zip
[game]: https://jingqiwen.github.io/my-academic-page/assets/projects/other/game-guide.html
[editor]: https://jingqiwen.github.io/my-academic-page/assets/projects/other/game-editor.webp
[model]: https://jingqiwen.github.io/my-academic-page/assets/projects/other/modeling-guide.html
[film]: https://jingqiwen.github.io/my-academic-page/assets/full/science-ai.mp4
[film-guide]: https://jingqiwen.github.io/my-academic-page/assets/projects/other/science-guide.html
[film-slides]: https://jingqiwen.github.io/my-academic-page/assets/projects/other/science-presentation.pptx
