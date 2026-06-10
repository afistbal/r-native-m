# Agent 交接：r-native-m（React Native iOS 性能对标）

> 本文档供新 Agent 直接执行。本仓库与 `flutter-m` **完全隔离**，各自独立 Git，禁止 monorepo / 子模块 / 跨目录引用。

---

## 1. 背景

| 项目 | 路径 | 技术栈 | 用途 |
|------|------|--------|------|
| **r-native-m** | `/Users/home/Documents/projects/r-native-m` | React Native | iOS 性能对标（本仓库） |
| **flutter-m** | `/Users/home/Documents/projects/flutter-m` | Flutter | iOS 性能对标（另一个仓库） |
| tv-app | `/Users/home/Documents/projects/tv-app` | Flutter 壳 | **只读参考** |
| slot-TV | `/Users/home/Documents/projects/slot-TV` | React H5 | **只读参考**，API 环境参照 |

**目标**：与 flutter-m 实现**相同规范 v1**，在 iPhone 真机上对比性能。

**当前状态**：本目录仅有空 Git 仓库，**尚无代码**，需从零初始化。

---

## 2. 本地环境（已验证）

| 项 | 值 |
|----|-----|
| 机器 | Intel Mac，macOS 15.6 |
| Node | 已安装（用 `node -v` 确认，需 >= 18） |
| Xcode | 16.3 |
| CocoaPods | 需 `LANG=en_US.UTF-8 pod install` |
| iPhone | iPhone 14，数据线调试 |
| 测试 API | `https://test.yogoshort.com/api/` |
| API 探活 | `curl https://test.yogoshort.com/api/ping` → `ok` |

---

## 3. 第一步：初始化 + 安装依赖

```bash
cd /Users/home/Documents/projects/r-native-m

# RN 项目名不能含连字符，用 RNativeM，输出到当前目录
# 目录已有 .git，加 --skip-install 后手动 npm install
npx @react-native-community/cli@latest init RNativeM \
  --directory . \
  --version 0.79.2 \
  --pm npm

npm install

cd ios
LANG=en_US.UTF-8 pod install
cd ..

# 验证
npx react-native doctor
```

**若 init 报目录非空**：当前只有 `.git`，可先 `mv .git /tmp/r-native-m-git-backup` 再 init，完成后移回；或 init 到临时目录再移动文件（保留 .git）。

**依赖建议**（尽量保持精简，优先用内置 `fetch` + `FlatList` + `Image`）：
- 可选 `@react-navigation/bottom-tabs` + `react-native-screens` + `react-native-safe-area-context`（Tab 导航）
- 不强制引第三方图片库，用 RN 内置 `Image` 即可

---

## 4. 对标规范 v1（必须与 flutter-m 一致）

> 规范文本在两个仓库各放一份 `BENCHMARK_SPEC.md`，**复制相同内容**，不要共享代码。

### 4.1 常量

| 键 | 值 |
|----|-----|
| apiBase | `https://test.yogoshort.com/api/` |
| itemCount | 100 |
| gridColumns | 2 |
| posterAspectRatio | 3:4 |
| sequentialPingCount | 10 |
| 图片 URL | `https://picsum.photos/seed/yogotv{id}/400/533` |

### 4.2 四个 Tab 页面

| Tab | 名称 | 行为 |
|-----|------|------|
| 1 | Feed | 启动时 `GET ping` + `GET config`，100 条双列网格 + 网络图 |
| 2 | Scroll | 同数据纯滚动 |
| 3 | Network | 连续 10 次 `GET ping`，显示总 ms |
| 4 | Metrics | 展示指标 |

### 4.3 需记录的指标

- `startupMs`
- `pingMs` / `configMs` / `pingOk` / `configOk`
- `sequentialApiMs`
- `jsonParseMs`
- `tabSwitchMs`

### 4.4 本地数据

`src/assets/benchmark_items.json` 或 `assets/benchmark_items.json`（与 flutter-m 内容相同）：

```json
{
  "apiBase": "https://test.yogoshort.com/api",
  "itemCount": 100,
  "items": [
    {"id": 1, "title": "Midnight Secrets", "image": "/bench/posters/001.jpg"},
    {"id": 2, "title": "City of Dreams", "image": "/bench/posters/002.jpg"},
    {"id": 3, "title": "Love in Tokyo", "image": "/bench/posters/003.jpg"},
    {"id": 4, "title": "Hidden Truth", "image": "/bench/posters/004.jpg"},
    {"id": 5, "title": "Royal Revenge", "image": "/bench/posters/005.jpg"}
  ]
}
```

### 4.5 UI 风格

- 背景 `#151515`，Header `#111111`，主色 `#ef4444`
- `FlatList` `numColumns={2}` 双列布局

---

## 5. 建议目录结构

```
src/
  benchmark/
    config.ts
    data.ts
    api.ts
    metrics.ts
  screens/
    FeedScreen.tsx
    ScrollScreen.tsx
    NetworkScreen.tsx
    MetricsScreen.tsx
  components/
    PosterGrid.tsx
assets/
  benchmark_items.json
App.tsx
BENCHMARK_SPEC.md
README.md
```

---

## 6. iOS 运行与打包

```bash
# Metro
npm start

# 真机
npx react-native run-ios --device "iPhone"

# 或 Xcode
open ios/RNativeM.xcworkspace
```

Release：Xcode → Product → Archive

---

## 7. 交付清单

- [ ] RN 工程可跑到 iPhone 真机
- [ ] 4 Tab + 规范 v1 全部场景
- [ ] Metrics 页可读出指标
- [ ] `README.md` + `BENCHMARK_SPEC.md`
- [ ] **不引用** `flutter-m` 目录
- [ ] 未要求前 **不要 git commit**

---

## 8. 给 Agent 的开场话术（复制即用）

```
请阅读 /Users/home/Documents/projects/r-native-m/AGENT_HANDOFF.md，
在 r-native-m 空仓库中：
1. react-native init 初始化工程，npm install + pod install
2. 按 BENCHMARK_SPEC v1 实现 4 Tab 对标 App（与 flutter-m 同规范，但代码完全独立）
3. API 用 test.yogoshort.com，UI 深色风格对齐 tv-app
4. 完成后 run-ios 到 iPhone 真机验证
5. 不要改 flutter-m，不要 commit 除非我要求
```
