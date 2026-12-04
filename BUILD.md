# 跨平台构建说明（Windows / macOS）

## 前置依赖
- Node.js ≥ 18（自带 npm）
- 本项目使用 Electron + electron-builder

## 开发运行
```bash
npm install
npm start
```

## 打包

### Windows（在 Windows 上执行，产出 NSIS 安装包）
```bash
npm run build:win
# 产物：dist/SnowTale Desktop Setup x.x.x.exe
```

### macOS（需在 macOS 上执行，产出 dmg 通用包）
```bash
npm run build:mac
# 产物：dist/SnowTale Desktop-x.x.x.dmg
```

### 同时配置双端目标
```bash
npm run build:all
```

> 注意：electron-builder 不能在 Windows 上交叉打包出可运行的 macOS .dmg（原生二进制需在对应系统编译），反之亦然。Windows 安装包请在 Windows 构建，macOS DMG 请在 macOS 构建。

## 目录产物
- `dist/`：安装包与可执行文件输出目录（已在 .gitignore 中排除）
