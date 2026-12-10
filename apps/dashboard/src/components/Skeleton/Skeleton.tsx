import { cn } from '@/utils/cn';

export type SkeletonProps = { className?: string; isText?: boolean };

export const Skeleton = ({ className, isText }: SkeletonProps) => {
  if (isText) {
    return (
      <span aria-hidden className="flex h-[1lh] items-center">
        <span
          className={cn('block h-[0.75em] animate-pulse rounded-full bg-surface-2', className)}
        />
      </span>
    );
  }
  return <span aria-hidden className={cn('block animate-pulse bg-surface-2', className)} />;
};
