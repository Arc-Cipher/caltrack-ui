import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { SERVER_WAKING_EVENT } from '../services/api';

export const ServerWakeBanner: React.FC = () => {
  const [isWaking, setIsWaking] = useState(false);

  useEffect(() => {
    const handler = (event: Event) => {
      const customEvent = event as CustomEvent<boolean>;
      setIsWaking(Boolean(customEvent.detail));
    };
    window.addEventListener(SERVER_WAKING_EVENT, handler);
    return () => window.removeEventListener(SERVER_WAKING_EVENT, handler);
  }, []);

  if (!isWaking) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md bg-slate-900 text-white px-4 py-3 rounded-lg border border-slate-700 flex items-center gap-3 text-sm font-medium"
    >
      <Loader2 className="w-4 h-4 animate-spin shrink-0 text-green-400" />
      <span>Waking up the server, this can take up to 30 seconds</span>
    </div>
  );
};
