# r-native-m

React Native iOS WebView 壳，加载 slot-TV H5，用于与 `flutter-m` 对比 WebView 交互性能。

## Token 流程（对齐 tv-app + slot-TV）

1. 启动时 `GET /ping` 探活
2. AsyncStorage 有 token → `POST login/token`
3. 否则 → `POST login/anonymous`
4. WebView URL：`?_token=...&s=A100APPIOS`
5. `injectedJavaScriptBeforeContentLoaded` 写入 `localStorage.token`

## 环境

Debug API：`https://test.yogoshort.com/api/`  
Debug H5：`http://<Mac局域网IP>:5173/`

修改 `src/env_config.ts` 里的 `lanHost`。

## 运行

```bash
npm install
cd ios && LANG=en_US.UTF-8 pod install && cd ..
npm start
# 新终端
npx react-native run-ios --device "iPhone"
```
