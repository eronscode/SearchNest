import { BRAND_NAME } from '@/config/constants';
import { cn } from '@/utils/cn';
import { LogoMark } from './LogoMark';

const sizes = {
  sm: { mark: 'size-6', text: 'text-[16px]', gap: 'gap-1.5' },
  md: { mark: 'size-7', text: 'text-[19px]', gap: 'gap-2' },
  lg: { mark: 'size-10', text: 'text-[28px]', gap: 'gap-2.5' },
} as const;

export type LogoProps = {
  variant?: 'full' | 'mark';
  size?: keyof typeof sizes;
  className?: string;
};

export const Logo = ({ variant = 'full', size = 'md', className }: LogoProps) => {
  const { mark, text, gap } = sizes[size];

  return (
    <span
      role="img"
      aria-label={BRAND_NAME}
      className={cn('inline-flex items-center', gap, className)}
    >
      <LogoMark className={cn('shrink-0', mark)} />
      {variant === 'full' && (
        <span aria-hidden className={cn('leading-none font-bold tracking-[-0.03em]', text)}>
          <span className="text-fg">Search</span>
          <span className="text-accent-text">Nest</span>
        </span>
      )}
    </span>
  );
};
