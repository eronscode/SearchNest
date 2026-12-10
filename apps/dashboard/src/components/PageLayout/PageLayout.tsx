import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type PageLayoutProps = { children: ReactNode; className?: string };

const Root = ({ children, className }: PageLayoutProps) => (
  <div
    className={cn(
      'mx-auto grid w-full max-w-[1160px] grid-cols-[minmax(0,1fr)] gap-6 px-4 py-6 lg:px-8 lg:py-8',
      className,
    )}
  >
    {children}
  </div>
);

export type PageLayoutHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
};

const Header = ({ title, description, actions }: PageLayoutHeaderProps) => (
  <header className="flex flex-wrap items-start justify-between gap-4">
    <div className="grid gap-1">
      <h1>{title}</h1>
      {description && <p className="text-fg-2">{description}</p>}
    </div>
    {actions && <div className="flex items-center gap-2">{actions}</div>}
  </header>
);

const Body = ({ children, className }: PageLayoutProps) => (
  <div className={cn('grid grid-cols-[minmax(0,1fr)] gap-6', className)}>{children}</div>
);

export const PageLayout = Object.assign(Root, { Header, Body });
