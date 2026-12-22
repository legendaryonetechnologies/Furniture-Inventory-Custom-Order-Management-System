import { BRAND } from '@/config/brand';
import { cn } from '@/utils/cn';

interface DeveloperCreditProps {
  className?: string;
  compact?: boolean;
  inverse?: boolean;
}

export function DeveloperCredit({ className, compact = false, inverse = false }: DeveloperCreditProps) {
  return (
    <p
      className={cn(
        'text-[11px] leading-snug',
        inverse ? 'text-[#D6DFD6]/75' : 'text-[var(--text-muted)]',
        compact ? 'text-center' : '',
        className
      )}
    >
      Powered by{' '}
      <a
        href={BRAND.websiteUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          'font-medium underline-offset-2 hover:underline transition-colors',
          inverse ? 'text-[#DCCAB3] hover:text-white' : 'text-[#465642] dark:text-[#A7BE96]'
        )}
      >
        {BRAND.developer}
      </a>
    </p>
  );
}
