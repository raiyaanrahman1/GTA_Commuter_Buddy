import { IconMapPin } from '@tabler/icons-react';

interface BrandLogoProps {
  size?: 'sm' | 'md';
}

export function BrandLogo({ size = 'md' }: BrandLogoProps) {
  const isSmall = size === 'sm';

  return (
    <span className={`inline-flex items-center font-semibold tracking-tight ${isSmall ? 'gap-2' : 'gap-2.5'}`}>
      <span
        className={`inline-flex items-center justify-center bg-brand text-white ${
          isSmall ? 'h-7 w-7 rounded-md' : 'h-8 w-8 rounded-lg shadow-sm'
        }`}
      >
        <IconMapPin size={isSmall ? 16 : 18} stroke={2} aria-hidden="true" />
      </span>
      <span className={`whitespace-nowrap ${isSmall ? '' : 'text-base sm:text-lg'}`}>
        <span className="text-brand-text">GTA Commuter</span>
        <span className="text-accent-text">Buddy</span>
      </span>
    </span>
  );
}
