import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { ContactTopic } from '../../lib/contactForm';
import ContactModal, { type ContactModalPreset } from './ContactModal';

export interface ContactModalContextValue {
  readonly openContact: (topic?: ContactTopic, preset?: ContactModalPreset) => void;
}

const ContactModalContext = createContext<ContactModalContextValue>({
  openContact: () => {},
});

export interface ContactModalProviderProps {
  readonly children: ReactNode;
}

export function ContactModalProvider({ children }: ContactModalProviderProps) {
  const [topic, setTopic] = useState<ContactTopic | null>(null);
  const [preset, setPreset] = useState<ContactModalPreset | undefined>(undefined);
  const [openCount, setOpenCount] = useState(0);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const openContact = useCallback((nextTopic: ContactTopic = 'general', nextPreset?: ContactModalPreset) => {
    setTopic((current) => {
      if (current === null && document.activeElement instanceof HTMLElement) {
        returnFocusRef.current = document.activeElement;
      }
      return nextTopic;
    });
    setPreset(nextPreset);
    setOpenCount((count) => count + 1);
  }, []);

  const handleClose = useCallback(() => {
    setTopic(null);
    setPreset(undefined);
  }, []);

  useEffect(() => {
    if (topic !== null) return;
    const trigger = returnFocusRef.current;
    if (!trigger) return;
    returnFocusRef.current = null;
    if (trigger.isConnected) {
      trigger.focus({ preventScroll: true });
    }
  }, [topic]);

  const contextValue = useMemo<ContactModalContextValue>(
    () => ({ openContact }),
    [openContact],
  );

  return (
    <ContactModalContext.Provider value={contextValue}>
      {children}
      {topic !== null && (
        <ContactModal key={openCount} topic={topic} preset={preset} onClose={handleClose} />
      )}
    </ContactModalContext.Provider>
  );
}

export function useContactModal(): ContactModalContextValue {
  return useContext(ContactModalContext);
}
