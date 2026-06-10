import React, {useCallback, useEffect, useMemo, useState} from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {WebView} from 'react-native-webview';

import {buildWebUrl, EnvConfig} from './src/env_config';
import {ensureToken} from './src/session';

function escapeJsString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

function buildInjectScript(token: string): string {
  const safeToken = escapeJsString(token);
  return `
(function() {
  try {
    localStorage.setItem('token', '${safeToken}');
    localStorage.setItem('locale', 'en');
  } catch (e) {}
})();
true;
`;
}

function App(): React.JSX.Element {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    setError(null);
    const nextToken = await ensureToken();
    setToken(nextToken);
    setError(nextToken ? null : '登录失败，请检查网络与 API');
    setLoading(false);
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const webUrl = useMemo(
    () => (token ? buildWebUrl(token) : null),
    [token],
  );

  const injectedScript = useMemo(
    () => (token ? buildInjectScript(token) : ''),
    [token],
  );

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.center}>
          <ActivityIndicator color="#ef4444" />
        </View>
      </SafeAreaView>
    );
  }

  if (error || !token || !webUrl) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <View style={styles.center}>
          <Text style={styles.errorText}>{error ?? '未知错误'}</Text>
          <Pressable style={styles.retryButton} onPress={bootstrap}>
            <Text style={styles.retryText}>重试</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <WebView
        source={{uri: webUrl}}
        style={styles.webview}
        javaScriptEnabled
        domStorageEnabled
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction={false}
        injectedJavaScriptBeforeContentLoaded={injectedScript}
        injectedJavaScript={injectedScript}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#151515',
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  webview: {
    flex: 1,
    backgroundColor: '#151515',
  },
  errorText: {
    color: '#ffffff',
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: '#ef4444',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  retryText: {
    color: '#ffffff',
    fontWeight: '600',
  },
});

export default App;
