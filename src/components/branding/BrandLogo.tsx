import { useState } from 'react';
import { BRAND } from '@/config/brand';
import { cn } from '@/utils/cn';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  darkText?: boolean;
}

export function BrandLogo({ className, size = 'md', showText = false, darkText = false }: BrandLogoProps) {
  const [src, setSrc] = useState<string>(BRAND.logoLocal);

  const imgClass =
    size === 'sm' ? 'h-7 w-auto' : size === 'lg' ? 'h-12 w-auto' : 'h-9 w-auto';

  return (
    <div className={cn('flex items-center gap-2.5 shrink-0', className)}>
      <img
        src={src}
        alt={BRAND.shortName}
        className={cn(imgClass, 'object-contain select-none')}
        onError={() => {
          if (src !== BRAND.logoRemote) setSrc(BRAND.logoRemote);
        }}
      />
      {showText && (
        <div className="leading-tight min-w-0">
          <div
            className={cn(
              'font-heading font-bold tracking-tight truncate',
              size === 'sm' ? 'text-sm' : 'text-[15px]',
              darkText ? 'text-[#262D28] dark:text-[#EDF1EA]' : 'text-[#F3F6F1]'
            )}
          >
            {BRAND.shortName}
          </div>
          <div
            className={cn(
              'text-[10px] tracking-wide truncate',
              darkText ? 'text-[#606A61] dark:text-[#B2BDB1]' : 'text-[#D6DFD6]/75'
            )}
          >
            Operations Suite
          </div>
        </div>
      )}
    </div>
  );
}
