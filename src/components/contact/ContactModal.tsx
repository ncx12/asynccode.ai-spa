import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type MouseEvent,
} from 'react';
import { createPortal } from 'react-dom';
import { CONTACT_EMAIL } from '../../constants/navigation';
import {
  CONTACT_MESSAGE_MAX_LENGTH,
  CONTACT_TOPICS,
  submitContactRequest,
  validateContactForm,
  type ContactFormValidationResult,
  type ContactTopic,
} from '../../lib/contactForm';
import StrokeIcon from '../icons/StrokeIcon';
import '../../styles/contact-modal.css';

export type ContactModalStatus = 'idle' | 'submitting' | 'success' | 'error';

export interface ContactModalPreset {
  readonly eyebrow?: string;
  readonly title?: string;
  readonly description?: string;
  readonly placeholder?: string;
  readonly submitLabel?: string;
  readonly pageContext?: string;
  readonly messagePrefix?: string;
}

export interface ContactModalProps {
  readonly topic: ContactTopic;
  readonly preset?: ContactModalPreset;
  readonly onClose: () => void;
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'textarea:not([disabled])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

const COUNTER_WARN_THRESHOLD = 4500;

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => !el.hasAttribute('disabled') && el.getAttribute('aria-hidden') !== 'true',
  );
}

export default function ContactModal({ topic, preset, onClose }: ContactModalProps) {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactFormValidationResult>({});
  const [status, setStatus] = useState<ContactModalStatus>('idle');
  const [submittedEmail, setSubmittedEmail] = useState('');

  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const messageRef = useRef<HTMLTextAreaElement>(null);
  const submitBtnRef = useRef<HTMLButtonElement>(null);
  const successCloseRef = useRef<HTMLButtonElement>(null);
  const backdropMouseDownRef = useRef(false);
  const mountedRef = useRef(true);

  const isSubmitting = status === 'submitting';
  const baseTopicMeta = CONTACT_TOPICS[topic];
  const topicMeta = {
    eyebrow: preset?.eyebrow ?? 'Contact',
    title: preset?.title ?? baseTopicMeta.title,
    description: preset?.description ?? baseTopicMeta.description,
    placeholder: preset?.placeholder ?? baseTopicMeta.placeholder,
    submitLabel: preset?.submitLabel ?? 'Send message',
  };

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Initial focus on email input when modal mounts
  useEffect(() => {
    emailRef.current?.focus();
  }, []);

  // Focus transitions for success / error / submitting states
  useEffect(() => {
    if (status === 'success') {
      successCloseRef.current?.focus();
    } else if (status === 'error') {
      submitBtnRef.current?.focus();
    } else if (status === 'submitting') {
      const panel = panelRef.current;
      if (panel && (!document.activeElement || !panel.contains(document.activeElement))) {
        titleRef.current?.focus();
      }
    }
  }, [status]);

  // Lock body scroll while modal is open and restore previous styles on unmount
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, []);

  const handleRequestClose = useCallback(() => {
    if (status === 'submitting') return;
    onClose();
  }, [status, onClose]);

  // Escape key & focus trap (Tab / Shift+Tab)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (status === 'submitting') return;
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab') return;
      const panel = panelRef.current;
      if (!panel) return;

      const focusables = getFocusableElements(panel);
      if (focusables.length === 0) {
        event.preventDefault();
        titleRef.current?.focus();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (event.shiftKey) {
        if (!active || active === first || !panel.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (!active || active === last || !panel.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [status, onClose]);

  const handleBackdropMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    backdropMouseDownRef.current = event.target === event.currentTarget;
  };

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    const startedOnBackdrop = backdropMouseDownRef.current;
    backdropMouseDownRef.current = false;
    if (status === 'submitting') return;
    if (startedOnBackdrop && event.target === event.currentTarget) {
      onClose();
    }
  };

  const handleEmailChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextEmail = event.target.value;
    setEmail(nextEmail);
    if (errors.email) {
      const nextErrors = validateContactForm({ email: nextEmail, message, topic });
      setErrors((prev) => ({ ...prev, email: nextErrors.email }));
    }
  };

  const handleMessageChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextMessage = event.target.value;
    setMessage(nextMessage);
    if (errors.message) {
      const nextErrors = validateContactForm({ email, message: nextMessage, topic });
      setErrors((prev) => ({ ...prev, message: nextErrors.message }));
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (status === 'submitting') return;

    const validation = validateContactForm({ email, message, topic });
    if (validation.email || validation.message) {
      setErrors(validation);
      if (validation.email) {
        emailRef.current?.focus();
      } else if (validation.message) {
        messageRef.current?.focus();
      }
      return;
    }

    setErrors({});
    setStatus('submitting');

    const trimmedEmail = email.trim();
    const trimmedMessage = message.trim();
    const prefixedMessage = preset?.messagePrefix
      ? `${preset.messagePrefix}\n\n${trimmedMessage}`.slice(0, CONTACT_MESSAGE_MAX_LENGTH)
      : trimmedMessage;
    const result = await submitContactRequest({
      email: trimmedEmail,
      message: prefixedMessage,
      topic,
      page: preset?.pageContext ?? window.location.pathname,
    });

    if (!mountedRef.current) return;

    if (result.ok) {
      setSubmittedEmail(trimmedEmail);
      setStatus('success');
    } else {
      setStatus('error');
    }
  };

  return createPortal(
    <div
      className="contact-modal"
      data-state={status}
      onMouseDown={handleBackdropMouseDown}
      onClick={handleBackdropClick}
    >
      <div
        ref={panelRef}
        className="contact-modal__panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        aria-describedby="contact-modal-desc"
      >
        <header className="contact-modal__header">
          <span className="section-eyebrow contact-modal__eyebrow">{topicMeta.eyebrow}</span>
          <h2 id="contact-modal-title" ref={titleRef} tabIndex={-1} className="contact-modal__title">
            {topicMeta.title}
          </h2>
          <p id="contact-modal-desc" className="contact-modal__desc">
            {topicMeta.description}
          </p>
          <button
            type="button"
            className="contact-modal__close"
            aria-label="Close"
            disabled={isSubmitting}
            onClick={handleRequestClose}
          >
            <StrokeIcon size={20}>
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </StrokeIcon>
          </button>
        </header>

        {status === 'success' ? (
          <div className="contact-modal__success" role="status">
            <span className="contact-modal__success-icon" aria-hidden="true">
              <StrokeIcon size={24}>
                <path d="M20 6 9 17l-5-5" />
              </StrokeIcon>
            </span>
            <h3 className="contact-modal__success-title" tabIndex={-1}>
              Message sent
            </h3>
            <p className="contact-modal__success-text">
              Thanks - we&apos;ll get back to you at <strong>{submittedEmail}</strong> within one
              business day.
            </p>
            <button
              ref={successCloseRef}
              type="button"
              className="cta-btn contact-modal__btn"
              onClick={handleRequestClose}
            >
              Close
            </button>
          </div>
        ) : (
          <form
            className="contact-modal__form"
            noValidate
            aria-busy={isSubmitting}
            onSubmit={handleSubmit}
          >
            {status === 'error' && (
              <p className="contact-modal__alert" role="alert">
                <StrokeIcon size={18}>
                  <circle cx="12" cy="12" r="10" />
                  <path d="M12 8v4" />
                  <path d="M12 16h.01" />
                </StrokeIcon>
                <span>
                  We couldn&apos;t send your message right now. Please try again, or email us
                  directly at <strong>{CONTACT_EMAIL}</strong>.
                </span>
              </p>
            )}

            <div className="contact-modal__field">
              <label htmlFor="contact-email" className="contact-modal__label">
                Email
              </label>
              <input
                ref={emailRef}
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                aria-required="true"
                aria-invalid={errors.email ? 'true' : undefined}
                aria-describedby={errors.email ? 'contact-email-error' : undefined}
                className="contact-modal__input"
                placeholder="you@company.com"
                value={email}
                disabled={isSubmitting}
                onChange={handleEmailChange}
              />
              {errors.email && (
                <p id="contact-email-error" className="contact-modal__error">
                  <StrokeIcon size={16}>
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </StrokeIcon>
                  <span>{errors.email}</span>
                </p>
              )}
            </div>

            <div className="contact-modal__field">
              <div className="contact-modal__label-row">
                <label htmlFor="contact-message" className="contact-modal__label">
                  Message
                </label>
                <span
                  id="contact-message-count"
                  className={
                    message.length >= COUNTER_WARN_THRESHOLD
                      ? 'contact-modal__counter contact-modal__counter--warn'
                      : 'contact-modal__counter'
                  }
                >
                  {message.length} / {CONTACT_MESSAGE_MAX_LENGTH}
                </span>
              </div>
              <textarea
                ref={messageRef}
                id="contact-message"
                name="message"
                rows={5}
                maxLength={CONTACT_MESSAGE_MAX_LENGTH}
                required
                aria-required="true"
                aria-invalid={errors.message ? 'true' : undefined}
                aria-describedby={
                  errors.message
                    ? 'contact-message-count contact-message-error'
                    : 'contact-message-count'
                }
                className="contact-modal__input contact-modal__textarea"
                placeholder={topicMeta.placeholder}
                value={message}
                disabled={isSubmitting}
                onChange={handleMessageChange}
              />
              {errors.message && (
                <p id="contact-message-error" className="contact-modal__error">
                  <StrokeIcon size={16}>
                    <circle cx="12" cy="12" r="10" />
                    <path d="M12 16v-4" />
                    <path d="M12 8h.01" />
                  </StrokeIcon>
                  <span>{errors.message}</span>
                </p>
              )}
            </div>

            <footer className="contact-modal__footer">
              <p className="contact-modal__privacy">
                We only use your email to reply. <a href="/privacy">Privacy Policy</a>
              </p>
              <div className="contact-modal__actions">
                <button
                  type="button"
                  className="cta-btn-secondary contact-modal__btn"
                  disabled={isSubmitting}
                  onClick={handleRequestClose}
                >
                  Cancel
                </button>
                <button
                  ref={submitBtnRef}
                  type="submit"
                  className="cta-btn contact-modal__btn"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <span className="contact-modal__spinner" aria-hidden="true" />
                      Sending…
                    </>
                  ) : (
                    topicMeta.submitLabel
                  )}
                </button>
              </div>
            </footer>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
