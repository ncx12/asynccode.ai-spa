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
import ContactModal from './ContactModal';

export interface ContactModalContextValue {
  readonly openContact: (topic?: ContactTopic) => void;
}

const ContactModalContext = createContext<ContactModalContextValue>({
  openContact: () => {},
});

export interface ContactModalProviderProps {
  readonly children: ReactNode;
}

export function ContactModalProvider({ children }: ContactModalProviderProps) {
  const [topic, setTopic] = useState<ContactTopic | null>(null);
  const [openCount, setOpenCount] = useState(0);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  const openContact = useCallback((nextTopic: ContactTopic = 'general') => {
    setTopic((current) => {
      if (current === null && document.activeElement instanceof HTMLElement) {
        returnFocusRef.current = document.activeElement;
      }
      return nextTopic;
    });
    setOpenCount((count) => count + 1);
  }, []);

  const handleClose = useCallback(() => {
    setTopic(null);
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
        <ContactModal key={openCount} topic={topic} onClose={handleClose} />
      )}
    </ContactModalContext.Provider>
  );
}

export function useContactModal(): ContactModalContextValue {
  return useContext(ContactModalContext);
}
