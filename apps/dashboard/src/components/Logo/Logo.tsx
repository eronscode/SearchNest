import { BRAND_NAME } from '@/config/constants';
import { cn } from '@/utils/cn';

const sizes = {
  sm: { text: 'text-[15px]', mark: 'size-6 text-[15px] rounded-[6px]' },
  md: { text: 'text-[18px]', mark: 'size-7 text-[17px] rounded-[7px]' },
  lg: { text: 'text-[26px]', mark: 'size-9 text-[22px] rounded-[9px]' },
} as const;

export type LogoProps = {
  variant?: 'wordmark' | 'mark';
  size?: keyof typeof sizes;
  className?: string;
};

export const Logo = ({ variant = 'wordmark', size = 'md', className }: LogoProps) => {
  if (variant === 'mark') {
    return (
      <span
        role="img"
        aria-label={BRAND_NAME}
        className={cn(
          'inline-grid place-items-center bg-accent pb-[0.08em] leading-none font-bold tracking-tight text-on-accent',
          sizes[size].mark,
          className,
        )}
      >
        <span aria-hidden>s</span>
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label={BRAND_NAME}
      className={cn(
        'inline-flex leading-none font-semibold tracking-[-0.04em]',
        sizes[size].text,
        className,
      )}
    >
      <span aria-hidden className="text-fg">
        search
      </span>
      <span aria-hidden className="text-accent-text">
        nest
      </span>
    </span>
  );
};
