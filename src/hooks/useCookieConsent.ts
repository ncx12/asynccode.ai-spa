import { useEffect, useState } from 'react';

const storageKey = 'asyncode.chatwoot-consent.v1';

export type CookieConsent = 'unset' | 'accepted' | 'rejected';

function parseConsent(value: string | null): CookieConsent {
  return value === 'accepted' || value === 'rejected' ? value : 'unset';
}

function readConsent(): CookieConsent {
  try {
    return parseConsent(window.localStorage.getItem(storageKey));
  } catch {
    return 'unset';
  }
}

export function useCookieConsent() {
  const [consent, setConsent] = useState(readConsent);

  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (event.key !== null && event.key !== storageKey) return;

      try {
        if (event.storageArea === window.localStorage) setConsent(readConsent());
      } catch {
        // The current tab retains its decision when storage is unavailable.
      }
    };

    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  function chooseConsent(choice: Exclude<CookieConsent, 'unset'>) {
    setConsent(choice);
    try {
      window.localStorage.setItem(storageKey, choice);
    } catch {
      // The state still applies until this tab reloads.
    }
  }

  return { consent, chooseConsent };
}
