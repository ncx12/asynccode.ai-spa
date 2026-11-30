import type { ReactNode } from 'react';

export interface StrokeIconProps {
  readonly children: ReactNode;
  readonly size?: number;
}

export default function StrokeIcon({ children, size = 24 }: StrokeIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}
