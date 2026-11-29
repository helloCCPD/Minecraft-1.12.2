import { useCallback, useEffect, useRef, useState } from 'react';
import {
  EAGLER_SCRIPT_URL,
  LAUNCH_DURATION_MS,
  computeLaunchProgress,
  createEaglercraftOpts,
  shouldAutostart,
} from './eagler/config';

type ClientStatus = 'countdown' | 'loading' | 'running' | 'error';

export default function App() {
  const autostart = shouldAutostart(window.location.search);
  const [status, setStatus] = useState<ClientStatus>(autostart ? 'loading' : 'countdown');
  const [elapsedMs, setElapsedMs] = useState<number>(autostart ? LAUNCH_DURATION_MS : 0);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const launchedRef = useRef(false);

  const startClient = useCallback((showBootMenu = false) => {
    if (launchedRef.current) {
      return;
    }
    launchedRef.current = true;
    setStatus('loading');

    window.eaglercraftXOpts = createEaglercraftOpts(
      showBootMenu ? { showBootMenuOnLaunch: true } : undefined,
    );
    window.eaglercraftXClientScriptURL = EAGLER_SCRIPT_URL;

    const invokeMain = () => {
      if (typeof window.main !== 'function') {
        setStatus('error');
        setErrorMessage('Eaglercraft client entrypoint failed to initialize.');
        return;
      }
      setStatus('running');
      window.main();
    };

    const existing = document.getElementById('eagler-client-script') as HTMLScriptElement | null;
    if (existing && typeof window.main === 'function') {
      invokeMain();
      return;
    }

    const script = document.createElement('script');
    script.id = 'eagler-client-script';
    script.src = EAGLER_SCRIPT_URL;
    script.async = true;
    script.onload = () => {
      window.eaglercraftXClientScriptElement = script;
      invokeMain();
    };
    script.onerror = () => {
      launchedRef.current = false;
      setStatus('error');
      setErrorMessage('Failed to load Eaglercraft 1.12.2 engine (/eagler/classes.js).');
    };
    document.body.appendChild(script);
  }, []);

  useEffect(() => {
    if (autostart) {
      startClient(false);
      return;
    }

    const startTime = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startTime;
      setElapsedMs(elapsed);
      if (elapsed >= LAUNCH_DURATION_MS) {
        window.clearInterval(timer);
        startClient(false);
      }
    }, 50);

    return () => {
      window.clearInterval(timer);
    };
  }, [autostart, startClient]);

  const progress = computeLaunchProgress(elapsedMs, LAUNCH_DURATION_MS);

  return (
    <main className="relative w-full h-full bg-black select-none">
      {/* Eaglercraft mounts and mutates its WebGL canvas directly inside #game_frame. Keep it childless in React. */}
      <div
        id="game_frame"
        data-testid="game-frame"
        className="w-full h-full bg-black"
      />

      {status !== 'running' && (
        <section
          aria-label="Eaglercraft 1.12.2 Launcher"
          className="fixed inset-0 flex items-center justify-center bg-[#121212] text-white font-sans p-6"
        >
          <div className="w-full max-w-md text-center space-y-6">
            <div className="space-y-2">
              <h1 className="text-2xl font-bold tracking-tight">Eaglercraft 1.12.2</h1>
              {status === 'countdown' && (
                <p className="text-neutral-300 text-base">
                  Game will launch in {progress.remainingSeconds}...
                </p>
              )}
              {status === 'loading' && (
                <p className="text-neutral-300 text-base">
                  Loading Minecraft 1.12.2 engine and assets...
                </p>
              )}
              {status === 'error' && (
                <p role="alert" className="text-red-400 text-sm">
                  {errorMessage}
                </p>
              )}
            </div>

            {status !== 'error' && (
              <div
                role="progressbar"
                aria-valuenow={status === 'loading' ? 100 : progress.percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="w-full h-4 border-2 border-white p-0.5 bg-black"
              >
                <div
                  className="h-full bg-neutral-500 transition-all duration-75"
                  style={{ width: `${status === 'loading' ? 100 : progress.percent}%` }}
                />
              </div>
            )}

            <div className="flex items-center justify-center gap-3">
              {status === 'countdown' && (
                <>
                  <button
                    type="button"
                    autoFocus
                    onClick={() => startClient(false)}
                    className="px-5 py-2.5 text-sm font-medium bg-neutral-700 hover:bg-neutral-600 text-white rounded cursor-pointer transition-colors"
                  >
                    Launch Now
                  </button>
                  <button
                    type="button"
                    onClick={() => startClient(true)}
                    className="px-4 py-2.5 text-sm font-medium bg-neutral-800 hover:bg-neutral-700 text-neutral-200 rounded cursor-pointer transition-colors"
                  >
                    Boot Menu
                  </button>
                </>
              )}
              {status === 'error' && (
                <button
                  type="button"
                  onClick={() => startClient(false)}
                  className="px-5 py-2.5 text-sm font-medium bg-neutral-700 hover:bg-neutral-600 text-white rounded cursor-pointer transition-colors"
                >
                  Retry Launch
                </button>
              )}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
