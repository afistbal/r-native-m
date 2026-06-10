import {Platform} from 'react-native';

import {EnvConfig, getApiBase} from './env_config';

type ApiResult<T> = {
  c: number;
  m: string;
  d?: T;
};

function buildHeaders(token?: string): Record<string, string> {
  const headers: Record<string, string> = {
    'Accept-Language': 'en',
    Accept: 'application/json',
    'X-Platform': 'app',
    'X-OS': Platform.OS,
    'X-Source': EnvConfig.source,
    'X-Test': '',
    'Content-Type': 'application/json',
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function post<T>(
  path: string,
  data: Record<string, unknown>,
  token?: string,
): Promise<ApiResult<T>> {
  try {
    const response = await fetch(`${getApiBase()}${path.replace(/^\//, '')}`, {
      method: 'POST',
      headers: buildHeaders(token),
      body: JSON.stringify(data),
    });
    const body = (await response.json()) as ApiResult<T>;
    return body;
  } catch {
    return {c: 1, m: 'network error'};
  }
}

export async function ping(): Promise<boolean> {
  try {
    const response = await fetch(`${getApiBase()}ping`);
    return (await response.text()) === 'ok';
  } catch {
    return false;
  }
}

export async function loginToken(
  token: string,
): Promise<ApiResult<{token?: string; info?: Record<string, unknown>}>> {
  return post('login/token', {token}, token);
}

export async function loginAnonymous(): Promise<
  ApiResult<{token?: string; info?: Record<string, unknown>}>
> {
  return post('login/anonymous', {});
}
