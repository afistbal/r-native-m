# 对标规范 v1

Flutter / React Native **各自仓库内各放一份**，内容保持一致，**禁止跨仓库共享代码**。

## 场景

1. **冷启动**：进程启动 → 首屏可交互，记录 `startupMs`
2. **Feed**：`GET /ping` + `GET /config`，渲染 100 项双列海报网格（网络图）
3. **Scroll**：相同 100 项，长列表滚动 FPS 压测
4. **Network**：连续 10 次 `GET /ping`，记录总耗时 `sequentialApiMs`
5. **Tab 切换**：4 Tab，记录最后一次 `tabSwitchMs`

## 常量

| 键 | 值 |
|----|-----|
| apiBase | `https://test.yogoshort.com/api/` |
| itemCount | 100 |
| gridColumns | 2 |
| posterAspectRatio | 3:4 |
| sequentialPingCount | 10 |
| imageUrl | `https://picsum.photos/seed/yogotv{id}/400/533` |

## 指标字段

| 字段 | 说明 |
|------|------|
| startupMs | main/入口 → 首帧 |
| pingMs | 单次 ping |
| configMs | 单次 config |
| pingOk / configOk | 是否成功 |
| sequentialApiMs | 10 次 ping 总耗时 |
| jsonParseMs | 解析 benchmark_items.json |
| tabSwitchMs | Tab 切换耗时 |

## 数据文件

`benchmark_items.json` — 5 条 seed，循环生成 100 条，详见各仓库 `AGENT_HANDOFF.md`。
