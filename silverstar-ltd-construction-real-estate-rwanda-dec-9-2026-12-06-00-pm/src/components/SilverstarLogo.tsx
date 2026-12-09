import React from 'react';

export const OFFICIAL_SILVERSTAR_LOGO_URL = '/assets/aistudio/logo_project-01__1__64354f87.png';

interface SilverstarLogoProps {
  logoUrl: string | null;
  companyName: string;
  variant?: 'dark-text' | 'light-text';
  size?: 'header' | 'footer' | 'sidebar' | 'admin';
  showText?: boolean;
}

/**
 * Renders the official Silverstar Ltd brand logo across the header, footer,
 * and admin portal, preserving uploaded custom CMS logos while defaulting to
 * the official Silverstar Ltd PNG emblem.
 */
export const SilverstarLogo: React.FC<SilverstarLogoProps> = ({
  logoUrl,
  companyName,
  variant = 'dark-text',
  size = 'header',
  showText = true,
}) => {
  const resolvedLogoUrl = logoUrl || OFFICIAL_SILVERSTAR_LOGO_URL;
  const isLightText = variant === 'light-text';
  const textColor = isLightText ? 'text-white' : 'text-[#13161C]';

  const imgSizeClasses =
    size === 'footer'
      ? 'h-24 sm:h-28 md:h-32 w-auto max-w-[220px]'
      : size === 'sidebar'
        ? 'h-20 w-auto max-w-[160px]'
        : size === 'admin'
          ? 'h-16 sm:h-20 w-auto max-w-[170px]'
          : 'h-14 sm:h-[68px] lg:h-[76px] w-auto max-w-[180px]';

  const titleSizeClasses =
    size === 'footer'
      ? 'text-xl sm:text-2xl'
      : size === 'sidebar'
        ? 'text-base'
        : size === 'admin'
          ? 'text-lg'
          : 'text-base sm:text-lg';

  const plateClasses = isLightText
    ? size === 'footer'
      ? 'inline-flex items-center justify-center rounded-xl bg-gradient-to-b from-white to-[#F2F4F8] px-5 py-3.5 border border-[#D7DCE4]/70 shadow-[0_10px_28px_rgba(0,0,0,0.3)] shrink-0'
      : 'inline-flex items-center justify-center rounded-lg bg-gradient-to-b from-white to-[#F2F4F8] px-4 py-2.5 border border-[#D7DCE4]/60 shadow-[0_8px_20px_rgba(0,0,0,0.25)] shrink-0'
    : size === 'admin'
      ? 'inline-flex items-center justify-center rounded-lg bg-[#FAFBFD] px-3.5 py-2 border border-[#DCE0E7] shadow-xs shrink-0'
      : 'inline-flex items-center justify-center py-1 shrink-0';

  const wrapperClasses =
    size === 'sidebar'
      ? 'inline-flex flex-col items-start gap-2.5 shrink-0'
      : size === 'footer'
        ? 'inline-flex flex-wrap items-center gap-4 shrink-0'
        : 'inline-flex items-center gap-3 whitespace-nowrap shrink-0';

  return (
    <span className={wrapperClasses}>
      <span className={plateClasses}>
        <img
          src={resolvedLogoUrl}
          alt={companyName}
          className={`${imgSizeClasses} object-contain shrink-0 select-none`}
          referrerPolicy="no-referrer"
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.src.endsWith(OFFICIAL_SILVERSTAR_LOGO_URL)) {
              target.src = OFFICIAL_SILVERSTAR_LOGO_URL;
            }
          }}
        />
      </span>
      {showText && (
        <span className={`font-display ${titleSizeClasses} font-semibold tracking-tight ${textColor}`}>
          {companyName}
        </span>
      )}
    </span>
  );
};
