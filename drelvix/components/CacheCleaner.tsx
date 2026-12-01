'use client';

import { useEffect } from 'react';

export function CacheCleaner() {
  useEffect(() => {
    let needsReload = false;
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((regs) => {
        if (regs.length > 0) {
          needsReload = true;
          Promise.all(regs.map((r) => r.unregister())).then(() => {
            if (needsReload) window.location.reload();
          });
        }
      });
    }
    if ('caches' in window) {
      caches.keys().then((keys) => {
        keys.forEach((k) => caches.delete(k));
      });
    }
  }, []);

  return null;
}
