import { PLATFORM_NAME } from '../lib/constants';

type LogoSurface = 'light' | 'dark';

interface BrandLogoProps {
  surface?: LogoSurface;
  size?: 'md' | 'lg';
}

function BookMark({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinejoin="round"
        d="M12 5.5C10.2 4 7.8 3.5 5 3.5c-.8 0-1.5.7-1.5 1.5v12c0 .8.7 1.5 1.5 1.5 2.8 0 5.2.5 7 2 1.8-1.5 4.2-2 7-2 .8 0 1.5-.7 1.5-1.5V5c0-.8-.7-1.5-1.5-1.5-2.8 0-5.2.5-7 2z"
      />
      <path
        fill="none"
        stroke="#ffffff"
        strokeWidth={1.4}
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 5.5v15"
      />
      <path
        fill="none"
        stroke="#ffffff"
        strokeWidth={1.4}
        strokeLinecap="round"
        d="M5.5 7.5c1.8 0 3.6.3 5 1.2M5.5 11c1.8 0 3.6.3 5 1.2M5.5 14.5c1.8 0 3.6.3 5 1.2M18.5 7.5c-1.8 0-3.6.3-5 1.2M18.5 11c-1.8 0-3.6.3-5 1.2M18.5 14.5c-1.8 0-3.6.3-5 1.2"
      />
    </svg>
  );
}

export function BrandLogo({ surface = 'light', size = 'md' }: BrandLogoProps) {
  const iconSize = size === 'lg' ? 'w-7 h-7 sm:w-8 sm:h-8' : 'w-6 h-6';
  const textSize = size === 'lg' ? 'text-xl sm:text-2xl' : 'text-lg sm:text-xl';
  const tone = surface === 'dark' ? 'text-orange-400' : 'text-orange-600';

  return (
    <span className="inline-flex items-center gap-2 bg-transparent">
      <BookMark className={iconSize} />
      <span className={`${textSize} font-bold ${tone}`}>{PLATFORM_NAME}</span>
    </span>
  );
}
