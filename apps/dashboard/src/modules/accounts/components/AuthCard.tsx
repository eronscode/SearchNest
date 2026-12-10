import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Logo } from '@/components/Logo';
import { Routes } from '@/config/routes';
import { cn } from '@/utils/cn';

type ChildrenProps = { children: ReactNode };

const AuthCardRoot = ({ children }: ChildrenProps) => (
  <div className="w-full max-w-[400px]">
    <Link to={Routes.home} className="mx-auto mb-[22px] flex w-fit hover:no-underline">
      <Logo size="lg" />
    </Link>
    <div className="rounded-card border border-line bg-surface p-7 shadow-card">{children}</div>
  </div>
);

type AuthCardIconProps = ChildrenProps & { variant?: 'accent' | 'warn' };

const AuthCardIcon = ({ children, variant = 'accent' }: AuthCardIconProps) => (
  <span
    aria-hidden
    className={cn(
      'mb-4 grid size-10 place-items-center rounded-panel text-[22px]',
      variant === 'accent' ? 'bg-accent-soft text-accent-text' : 'bg-warn-soft text-warn',
    )}
  >
    {children}
  </span>
);

const AuthCardTitle = ({ children }: ChildrenProps) => <h1>{children}</h1>;

const AuthCardDescription = ({ children }: ChildrenProps) => (
  <p className="mt-1 mb-[22px] text-fg-2">{children}</p>
);

const AuthCardActions = ({ children }: ChildrenProps) => (
  <div className="mt-[22px] grid gap-3">{children}</div>
);

const AuthCardFooter = ({ children }: ChildrenProps) => (
  <p className="mt-4 text-center text-[13px] text-fg-2">{children}</p>
);

export const AuthCard = Object.assign(AuthCardRoot, {
  Icon: AuthCardIcon,
  Title: AuthCardTitle,
  Description: AuthCardDescription,
  Actions: AuthCardActions,
  Footer: AuthCardFooter,
});
