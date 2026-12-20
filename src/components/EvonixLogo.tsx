import React from 'react';
import { useTheme } from '../context/ThemeContext';

export const OFFICIAL_LOGO_SRC = '/assets/aistudio/final_logo-01-01_8adf8484.png';

export interface EvonixLogoProps {
  /**
   * 'full': Official horizontal brand logo (emblem + evonix technologies wordmark)
   * 'mark': Square emblem mark cropped from the official logo
   */
  variant?: 'full' | 'mark';
  /**
   * Visual size preset
   */
  size?: 'sm' | 'md' | 'lg' | 'xl';
  /**
   * Force theme mode or allow auto detection
   */
  forceTheme?: 'dark' | 'light';
  /**
   * Retained for backward API compatibility with callers
   */
  showTechnologies?: boolean;
  /**
   * Additional classes for wrapper
   */
  className?: string;
}

/**
 * Official EVONIX Emblem Mark
 * Renders the red ET monogram extracted from the official logo.
 */
export const EvonixMark: React.FC<{
  className?: string;
  size?: number | string;
  title?: string;
}> = ({ className = 'w-9 h-9', size, title = 'Evonix Technologies emblem' }) => {
  return (
    <img
      src="/logo.png"
      alt={title}
      className={`object-contain inline-block flex-shrink-0 ${className}`}
      style={size ? { width: size, height: size } : undefined}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
    />
  );
};

/**
 * Official EVONIX TECHNOLOGIES Brand Logo
 * Uses the user-uploaded official transparent logo image directly,
 * wrapping with a crisp white plate on dark backgrounds so black typography remains legible.
 */
export const EvonixLogo: React.FC<EvonixLogoProps> = ({
  variant = 'full',
  size = 'md',
  forceTheme,
  className = '',
}) => {
  const { theme } = useTheme();
  const currentTheme = forceTheme || theme;
  const isLight = currentTheme === 'light';

  if (variant === 'mark') {
    const markSizes = {
      sm: 'w-7 h-7',
      md: 'w-9 h-9',
      lg: 'w-12 h-12',
      xl: 'w-16 h-16',
    };
    return <EvonixMark className={`${markSizes[size]} ${className}`} />;
  }

  const heightClasses = {
    sm: 'h-8 sm:h-9',
    md: 'h-9 sm:h-11',
    lg: 'h-12 sm:h-14',
    xl: 'h-14 sm:h-18',
  };

  const imageEl = (
    <img
      src={OFFICIAL_LOGO_SRC}
      alt="Evonix Technologies logo"
      width={1140}
      height={343}
      className={`${heightClasses[size]} w-auto object-contain select-none flex-shrink-0 transition-transform duration-200 group-hover:scale-[1.02]`}
      loading="eager"
      decoding="async"
      referrerPolicy="no-referrer"
    />
  );

  if (!isLight) {
    return (
      <div
        className={`inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-sm border border-white/10 select-none ${className}`}
      >
        {imageEl}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center select-none ${className}`}>
      {imageEl}
    </div>
  );
};

export default EvonixLogo;
