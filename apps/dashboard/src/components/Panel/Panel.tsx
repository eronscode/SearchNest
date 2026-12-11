import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

type PanelProps = { children: ReactNode; className?: string };

const Root = ({ children, className }: PanelProps) => (
  <section className={cn('rounded-panel border border-line bg-surface shadow-card', className)}>
    {children}
  </section>
);

export type PanelHeaderProps = {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
};

const Header = ({ title, description, actions, className }: PanelHeaderProps) => (
  <div
    className={cn(
      'flex flex-wrap items-center justify-between gap-3 px-[18px] pt-4 pb-3',
      className,
    )}
  >
    <div>
      <h2 className="text-base font-semibold">{title}</h2>
      {description && <p className="mt-0.5 text-[13px] text-fg-2">{description}</p>}
    </div>
    {actions}
  </div>
);

const Body = ({ children, className }: PanelProps) => (
  <div className={cn('px-[18px] pb-[18px]', className)}>{children}</div>
);

export const Panel = Object.assign(Root, { Header, Body });
