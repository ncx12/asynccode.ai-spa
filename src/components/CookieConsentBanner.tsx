import { useLayoutEffect, useRef, useState } from 'react';
import type { CookieConsent } from '../hooks/useCookieConsent';
import '../styles/cookie-consent.css';

interface CookieConsentBannerProps {
  consent: CookieConsent;
  onChoose: (choice: Exclude<CookieConsent, 'unset'>) => void;
}

export default function CookieConsentBanner({ consent, onChoose }: CookieConsentBannerProps) {
  const [editing, setEditing] = useState(false);
  const focusWithin = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const settings = useRef<HTMLButtonElement>(null);
  const open = consent === 'unset' || editing;

  useLayoutEffect(() => {
    if (focusWithin.current) (open ? heading : settings).current?.focus({ preventScroll: true });
  }, [open]);

  return (
    <div
      className="cookie-consent"
      onFocusCapture={() => { focusWithin.current = true; }}
      onBlurCapture={(event) => {
        focusWithin.current = event.currentTarget.contains(event.relatedTarget);
      }}
    >
      {open ? (
        <section className="cookie-consent__banner" aria-labelledby="cookie-consent-heading">
          <h2 id="cookie-consent-heading" ref={heading} tabIndex={-1}>Chat cookies</h2>
          <p>Allow cookies to use the optional support chat. <a href="/privacy">Privacy Policy</a></p>
          <div className="cookie-consent__actions">
            <button type="button" onClick={() => { onChoose('accepted'); setEditing(false); }}>
              Accept chat cookies
            </button>
            <button type="button" onClick={() => { onChoose('rejected'); setEditing(false); }}>
              Reject chat cookies
            </button>
          </div>
        </section>
      ) : (
        <button type="button" ref={settings} onClick={() => setEditing(true)}>Cookie settings</button>
      )}
    </div>
  );
}
