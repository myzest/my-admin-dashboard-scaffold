import { useEffect, useState } from 'react';

const SESSION_CHANGE_KEY = 'starter_session_changed_at';
let fallbackChannel;

export function notifySessionChange() {
  // A timestamp lets a late-loading tab detect a missed event without sharing any account data.
  try {
    localStorage.setItem(SESSION_CHANGE_KEY, String(Date.now()));
  } catch {
    // Storage may be disabled or full. A successful sign-in must still complete.
    fallbackChannel?.postMessage('changed');
  }
}

export default function useSessionSync() {
  const [isStale, setIsStale] = useState(false);

  useEffect(() => {
    function reloadSession() {
      // Unmount the old SWR cache and any pending forms while SSR rechecks this URL.
      setIsStale(true);
      window.location.reload();
    }

    function onStorage(event) {
      if (event.key === SESSION_CHANGE_KEY) reloadSession();
    }

    function onPageShow(event) {
      if (event.persisted) reloadSession();
    }

    if (window.BroadcastChannel) {
      fallbackChannel = new BroadcastChannel(SESSION_CHANGE_KEY);
      fallbackChannel.onmessage = reloadSession;
    }
    window.addEventListener('storage', onStorage);
    window.addEventListener('pageshow', onPageShow);

    // A slow SSR response can arrive after the other tab has already signed in.
    let changedAt;
    try {
      changedAt = Number(localStorage.getItem(SESSION_CHANGE_KEY));
    } catch {
      // Live changes are still delivered by BroadcastChannel.
    }
    if (changedAt > performance.timeOrigin && changedAt <= Date.now()) reloadSession();

    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('pageshow', onPageShow);
      fallbackChannel?.close();
      fallbackChannel = undefined;
    };
  }, []);

  return isStale;
}
