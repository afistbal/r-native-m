/** 对齐 tv-app env_config + slot-TV `.env.dev` */
export const EnvConfig = {
  testApiBase: 'https://test.yogoshort.com/api/',
  prodApiBase: 'https://app.yogotv.com/api/',
  prodWebBase: 'https://app.yogotv.com',

  /** slot-TV `npm run dev` 所在机器的局域网 IP，真机调试时改成你的 Mac IP */
  lanHost: '192.168.0.12',
  devWebPort: 5173,

  webPath: '/',
  source: 'A100APPIOS',
} as const;

const useDev = __DEV__;

export function getApiBase(): string {
  return useDev ? EnvConfig.testApiBase : EnvConfig.prodApiBase;
}

export function getWebBase(): string {
  return useDev
    ? `http://${EnvConfig.lanHost}:${EnvConfig.devWebPort}`
    : EnvConfig.prodWebBase;
}

export function buildWebUrl(token: string): string {
  const base = getWebBase().replace(/\/$/, '');
  const path = EnvConfig.webPath.startsWith('/')
    ? EnvConfig.webPath
    : `/${EnvConfig.webPath}`;
  const params = new URLSearchParams({
    s: EnvConfig.source,
    _token: token,
  });
  return `${base}${path}?${params.toString()}`;
}
