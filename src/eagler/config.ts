export interface EaglercraftXOpts {
  container: string;
  worldsDB: string;
  assetsURI: string;
  showBootMenuOnLaunch?: boolean;
}

declare global {
  interface Window {
    eaglercraftXOpts?: EaglercraftXOpts;
    eaglercraftXClientScriptElement?: HTMLScriptElement | null;
    eaglercraftXClientScriptURL?: string;
    main?: () => void;
  }
}

export const EAGLER_SCRIPT_URL = '/eagler/classes.js';
export const EAGLER_ASSETS_URL = '/eagler/assets.epk';
export const LAUNCH_DURATION_MS = 3000;

export function createEaglercraftOpts(overrides?: Partial<EaglercraftXOpts>): EaglercraftXOpts {
  return {
    container: 'game_frame',
    worldsDB: 'worlds',
    assetsURI: EAGLER_ASSETS_URL,
    ...overrides,
  };
}

export function shouldAutostart(search: string): boolean {
  if (!search) {
    return false;
  }
  const normalized = search.startsWith('?') ? search.slice(1) : search;
  const params = new URLSearchParams(normalized);
  return params.get('autostart') === '1';
}

export function computeLaunchProgress(elapsedMs: number, totalMs: number = LAUNCH_DURATION_MS): {
  percent: number;
  remainingSeconds: number;
  ready: boolean;
} {
  const clamped = Math.max(0, Math.min(elapsedMs, totalMs));
  const percent = totalMs > 0 ? Math.round((clamped / totalMs) * 100) : 100;
  const remainingMs = Math.max(0, totalMs - clamped);
  const remainingSeconds = Math.ceil(remainingMs / 1000);
  return {
    percent,
    remainingSeconds,
    ready: clamped >= totalMs,
  };
}
