import AsyncStorage from '@react-native-async-storage/async-storage';

import {loginAnonymous, loginToken, ping} from './api';

const TOKEN_KEY = 'token';

/** 对齐 slot-TV `App.tsx`：优先 login/token，失败则 login/anonymous */
export async function ensureToken(): Promise<string | null> {
  while (!(await ping())) {
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  const stored = await AsyncStorage.getItem(TOKEN_KEY);
  if (stored) {
    const refreshed = await loginToken(stored);
    if (refreshed.c === 0) {
      await AsyncStorage.setItem(TOKEN_KEY, stored);
      return stored;
    }
    await AsyncStorage.removeItem(TOKEN_KEY);
  }

  const anon = await loginAnonymous();
  if (anon.c !== 0) {
    return null;
  }

  const token = anon.d?.token;
  if (!token) {
    return null;
  }

  await AsyncStorage.setItem(TOKEN_KEY, token);
  return token;
}
