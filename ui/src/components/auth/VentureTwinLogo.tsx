import React from 'react';

export interface VentureTwinLogoProps {
  size?: 'hero' | 'auth' | 'nav' | 'inline';
  showText?: boolean;
  showSubtitle?: boolean;
  glow?: boolean;
  pulsing?: boolean;
  interactive?: boolean;
  lightSweep?: boolean;
  className?: string;
  badgeText?: string;
}

export const VentureTwinLogo: React.FC<VentureTwinLogoProps> = ({
  size = 'auth',
  showText = true,
  showSubtitle = false,
  glow = true,
  pulsing = false,
  interactive = false,
  className = '',
  badgeText = 'SwarmFlow Engine'
}) => {
  const sizeConfig = {
    hero: {
      svgSize: 64,
      title: 'text-3xl font-bold tracking-tight',
      sub: 'text-sm text-[#5B4041] max-w-sm',
    },
    auth: {
      svgSize: 44,
      title: 'text-xl font-bold tracking-tight',
      sub: 'text-xs text-[#5B4041]',
    },
    nav: {
      svgSize: 28,
      title: 'text-lg font-semibold tracking-tight',
      sub: 'text-[10px] text-[#5B4041]',
    },
    inline: {
      svgSize: 22,
      title: 'text-xs font-semibold tracking-tight',
      sub: 'text-[9px] text-[#5B4041]',
    }
  }[size];

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <div className="relative flex items-center justify-center shrink-0">
        {glow && size === 'hero' && (
          <div
            className={`absolute -inset-3 rounded-2xl bg-[#95002A]/10 blur-xl pointer-events-none ${
              pulsing ? 'animate-pulse' : ''
            }`}
          />
        )}

        <svg
          width={sizeConfig.svgSize}
          height={sizeConfig.svgSize}
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className={`relative z-10 shadow-sm rounded-[6px] transition-transform duration-200 ${
            interactive ? 'hover:scale-105' : ''
          }`}
        >
          <rect x="2" y="2" width="24" height="24" rx="6" fill="#95002A" />
          <path
            d="M8 18L14 8L20 18"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10.5 19.5L14 13.5L17.5 19.5"
            stroke="#99EFE5"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-2">
            <span className={`${sizeConfig.title} text-[#1E1415] font-headline`}>
              Stratos
            </span>
            {badgeText && size !== 'inline' && (
              <span className="hidden xl:inline-flex text-[10px] px-2.5 py-0.5 rounded-full font-semibold uppercase bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF] font-mono">
                {badgeText}
              </span>
            )}
          </div>
          {showSubtitle && (
            <p className={`${sizeConfig.sub} leading-relaxed mt-0.5 font-body`}>
              AI Flight Simulator &amp; Operational Digital Twin for SaaS Founders
            </p>
          )}
        </div>
      )}
    </div>
  );
};
