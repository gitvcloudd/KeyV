import React from 'react';

/**
 * WaterBezelDialog — Symmetrical Full-Viewport-Safe Dual-Shell Modal (`v6.0`):
 * - Flex-centered backdrop guarantees zero horizontal grid-auto overflow on 320px–640px phones!
 */
export const WaterBezelDialog: React.FC<{
  width?: number;
  topAligned?: boolean;
  noPadding?: boolean;
  ariaLabel: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({
  width = 540,
  topAligned = false,
  noPadding = false,
  ariaLabel,
  onClose,
  children
}) => (
  <div
    className={`overlay-backdrop ${topAligned ? 'top-aligned' : ''}`}
    onPointerDown={(e) => {
      if (e.target === e.currentTarget) onClose();
    }}
  >
    <div
      className="water-bezel-shell"
      style={{ '--modal-max-w': `${width}px` } as React.CSSProperties}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <div className={`water-bezel-core ${noPadding ? 'no-pad' : ''}`}>
        {children}
      </div>
    </div>
  </div>
);
