import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type FieldsProps = { children: ReactNode; className?: string };

export const Fields = ({ children, className }: FieldsProps) => (
  <div className={cn('grid gap-4', className)}>{children}</div>
);
