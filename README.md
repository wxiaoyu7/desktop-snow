# ❄︎ SnowTale Desktop

跨平台桌面飘雪与圣诞桌面宠物，**Windows + macOS** 双端可用。基于 Electron + Canvas 重写，玩法与手感参考开源项目 [zeyu-snowtale/SnowTale](https://github.com/zeyu-snowtale/SnowTale)（原项目为 macOS 专属 Swift/SpriteKit 实现）。

> 本项目为原 MIT 项目的跨平台衍生重写版，原作者版权声明与 MIT 许可已在 [LICENSE](LICENSE) 中保留。

## ✨ 功能

- **三层景深飘雪**：柔光圆雪粒与六角冰晶混飞，雪势（40–950）、雪花大小、风向、积雪厚度实时可调。
- **积雪高度图**：屏幕底部自动堆雪；Windows 上读取原生任务栏的位置与高度，积雪只贴在任务栏上沿、不覆盖任务栏内部；macOS 上对应程序坞区域，雪堆自然坍塌松弛，顶部带暖金描边。
- **雪球 / 雪人交互**：空白处按下生成雪球，拖拽抛起；三颗雪球叠放自动合成戴胡萝卜鼻与红围巾的雪人；高速坠落碎裂成散雪。
- **6 位圣诞桌面伙伴**：小狗、企鹅、麋鹿、姜饼人、北极熊、小精灵，左右巡逻 + Q 弹果冻拖拽。
- **节日元素**：顶部彩灯串（4 套配色）、圣诞树、4 款涂装铲雪车自动清雪、圣诞老人驯鹿雪橇定时飞过抛撒礼物。
- **圣诞八音盒**：内置 5 首 CC BY 4.0 圣诞曲目（Kevin MacLeod / incompetech.com），可在面板切换。
- **透明置顶窗口**：飘雪覆盖在普通窗口上方，不抢焦点；托盘图标呼出控制面板。

## 🖥️ 环境要求

- **Windows**：Windows 10 / 11（x64 / arm64）
- **macOS**：macOS 13.0+（Apple Silicon / Intel 通用）
- 开发环境：Node.js ≥ 18、npm

## 🚀 从源码运行

```bash
# 安装依赖
npm install

# 国内网络若 Electron 二进制下载失败，可先指定镜像再安装：
# ELECTRON_MIRROR=https://npmmirror.com/mirrors/electron/ npm install

# 开发模式启动
npm start
```

## 📦 打包发布

```bash
# 打包 Windows 安装包（NSIS）
npm run build:win

# 打包 macOS DMG（需在 macOS 上执行才能产出原生 .dmg）
npm run build:mac

# 双端同时打包
npm run build:all
```

构建产物输出到 `dist/` 目录。

> 说明：Electron 跨平台打包通常需要在对应操作系统上构建原生安装包；Windows 安装包在 Windows 上产出，macOS DMG 需在 macOS 上产出。

## 📁 目录结构

```text
.
├── src/
│   ├── main.js            # Electron 主进程：透明置顶窗口、托盘、单实例锁
│   ├── preload.js         # 安全桥接（contextBridge）
│   └── renderer/
│       ├── index.html      # 面板与画布入口
│       ├── style.css       # 控制面板样式
│       ├── config.js       # 全局可调参数（对齐原项目 Cfg）
│       ├── physics.js      # 雪花 / 积雪高度图 / 雪球雪人物理
│       ├── buddies.js      # 六位圣诞伙伴
│       ├── festive.js      # 彩灯 / 圣诞树 / 铲雪车 / 雪橇 / 礼物粒子
│       ├── audio.js         # 八音盒播放器
│       └── renderer.js      # 主循环、鼠标交互、面板绑定
├── assets/
│   ├── music/             # 5 首 CC BY 4.0 圣诞曲目
│   └── images/            # 屏保背景等图片资源
├── package.json
├── LICENSE
└── README.md
```

## 🕹️ 使用说明

- 点击右上角 **❄︎** 图标（或托盘菜单）打开控制面板。
- 在桌面空白处按住拖动即可生成并抛甩雪球；三颗叠放合成雪人。
- 拖动桌面伙伴可将其挪到任意位置。
- 面板中可开关雪球、伙伴、铲雪车、彩灯与音乐，调节天气参数。

## 📜 开源协议与鸣谢

- 本项目基于 **MIT License** 开源，沿用并保留原项目 [zeyu-snowtale/SnowTale](https://github.com/zeyu-snowtale/SnowTale) 的版权声明（详见 [LICENSE](LICENSE)）。
- 桌面飘雪创意与物理参数灵感源自原 SnowTale 及 [yike-shi/WINTER_IS_COMING](https://github.com/yike-shi/WINTER_IS_COMING)。
- 内置 5 首圣诞曲目由 **Kevin MacLeod** ([incompetech.com](https://incompetech.com/)) 创作，基于 **Creative Commons: By Attribution 4.0 (CC BY 4.0)** 许可。
