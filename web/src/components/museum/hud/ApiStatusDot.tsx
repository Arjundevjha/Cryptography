'use client';

import { useState, useEffect } from 'react';

export function ApiStatusDot() {
  const [online, setOnline] = useState<boolean | null>(null);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await fetch('/api/health');
        if (res.ok) {
          setOnline(true);
        } else {
          setOnline(false);
        }
      } catch {
        setOnline(false);
      }
    };

    checkHealth();
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const statusText =
    online === true
      ? 'Cipher Service · Online'
      : online === false
      ? 'Cipher Service · Offline'
      : 'Cipher Service · Connecting…';

  return (
    <div
      role="status"
      aria-label={statusText}
      className="select-none inline-flex items-center gap-2 px-2.5 py-1 border border-archive-rule bg-archive-raised text-xs font-sans text-archive-secondary transition-colors"
    >
      <span
        data-testid="api-status-dot"
        className={`w-2 h-2 rounded-full shrink-0 transition-colors ${
          online === true
            ? 'bg-archive-verdigris'
            : online === false
            ? 'bg-archive-vermilion'
            : 'bg-archive-muted'
        }`}
      />
      <span className="sr-only sm:not-sr-only text-[11px] text-archive-secondary font-medium tabular-nums">
        {statusText}
      </span>
    </div>
  );
}
