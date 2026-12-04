import { forwardRef } from 'react';
import StrokeIcon from './icons/StrokeIcon';
import { HOW_ROLES } from '../constants/howItWorks';

export const HERO_PRODUCT_INTAKE =
  'Add coupon codes to checkout with server-side validation and a success toast.';
export const HERO_PRODUCT_PREVIEW_URL = 'https://app--feat.asyncode.dev';
export const HERO_PRODUCT_COST = '$3.85 · 86% KV-Cache';

function CheckIcon({ size }: { readonly size: number }) {
  return (
    <StrokeIcon size={size}>
      <path d="M20 6 9 17l-5-5" />
    </StrokeIcon>
  );
}

const HeroProductWindow = forwardRef<HTMLDivElement>(function HeroProductWindow(_props, ref) {
  return (
    <div ref={ref} className="hero-product-window">
      <div className="hero-product-chrome">
        <span className="hero-product-dots" aria-hidden="true">
          <span className="hero-product-dot" />
          <span className="hero-product-dot" />
          <span className="hero-product-dot" />
        </span>
        <span className="hero-product-title">asyncode.ai — feat/checkout-coupons</span>
        <span className="hero-product-live">
          <span className="hero-product-live-dot" aria-hidden="true" />
          Live
        </span>
      </div>

      <div className="hero-product-body">
        <div className="hero-product-section">
          <p className="hero-product-label">AI Intake</p>
          <blockquote className="hero-product-intake">
            <p>“{HERO_PRODUCT_INTAKE}”</p>
          </blockquote>
        </div>

        <div className="hero-product-section">
          <p className="hero-product-label">Pipeline</p>
          <ol className="hero-product-pipeline" aria-label="Agent pipeline">
            {HOW_ROLES.map((role, index) => (
              <li key={role} className="hero-product-role" data-state="done">
                <span className="hero-product-role-chip">
                  <span className="hero-product-role-icon">
                    <CheckIcon size={14} />
                  </span>
                  {role}
                </span>
                {index < HOW_ROLES.length - 1 ? (
                  <span className="hero-product-arrow" aria-hidden="true">
                    →
                  </span>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      </div>

      <div className="hero-product-result">
        <p className="hero-product-status">
          <CheckIcon size={14} />
          APPROVED
        </p>
        <dl className="hero-product-meta">
          <dt>Preview</dt>
          <dd>
            <code className="hero-product-url">{HERO_PRODUCT_PREVIEW_URL}</code>
          </dd>
          <dt>Cost</dt>
          <dd>
            <span className="hero-product-cost">{HERO_PRODUCT_COST}</span>
          </dd>
        </dl>
      </div>
    </div>
  );
});

export default HeroProductWindow;
