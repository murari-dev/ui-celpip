'use client';

import { useState, useEffect, useRef } from 'react';

const HEALTH_URL = `${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8080/api'}/flashcards/stats`;

type Status = 'checking' | 'waking' | 'up';

async function ping(): Promise<boolean> {
  try {
    const res = await fetch(HEALTH_URL, {
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export default function BackendWakeup({ children }: { children: React.ReactNode }) {
  const [status, setStatus] = useState<Status>('checking');
  const [elapsed, setElapsed] = useState(0);
  const [progress, setProgress] = useState(0);
  const startRef = useRef(0);

  useEffect(() => {
    let cancelled = false;

    async function run() {
      const ok = await ping();
      if (cancelled) return;

      if (ok) {
        setStatus('up');
        return;
      }

      // Backend is cold-starting — show wakeup overlay and poll
      setStatus('waking');
      startRef.current = Date.now();

      const timer = setInterval(() => {
        if (cancelled) return;
        const secs = Math.floor((Date.now() - startRef.current) / 1000);
        setElapsed(secs);
        // Asymptotically approach 90% — snaps to 100% when server responds
        setProgress(p => p + (90 - p) * 0.04);
      }, 500);

      while (!cancelled) {
        await new Promise(r => setTimeout(r, 4000));
        if (cancelled) break;
        const up = await ping();
        if (up) {
          clearInterval(timer);
          setProgress(100);
          await new Promise(r => setTimeout(r, 500)); // brief "100%" moment
          if (!cancelled) setStatus('up');
          break;
        }
      }

      if (cancelled) clearInterval(timer);
    }

    run();
    return () => { cancelled = true; };
  }, []);

  // Backend confirmed up — render children normally
  if (status === 'up') return <>{children}</>;

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-100">
      <div className="w-full max-w-sm px-8 text-center">

        {/* Spinner */}
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
            <svg
              className="h-8 w-8 animate-spin text-blue-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
          </div>
        </div>

        {status === 'checking' ? (
          <>
            <h2 className="mb-2 text-xl font-semibold text-gray-800">Connecting...</h2>
            <p className="text-sm text-gray-500">Reaching the server</p>
          </>
        ) : (
          <>
            <h2 className="mb-2 text-xl font-semibold text-gray-800">Starting the server</h2>
            <p className="mb-6 text-sm text-gray-500">
              The server is waking up from sleep.
              <br />
              This usually takes 30–60 seconds.
            </p>

            {/* Progress bar */}
            <div className="mb-3 h-2 w-full overflow-hidden rounded-full bg-gray-200">
              <div
                className="h-full rounded-full bg-blue-500 transition-all duration-500 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>

            <p className="text-xs text-gray-400">{elapsed}s elapsed — please wait</p>
          </>
        )}
      </div>
    </div>
  );
}
