import type { ReactNode } from 'react';

export type EmptyStateProps = {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
};

export const EmptyState = ({ icon, title, description, action }: EmptyStateProps) => (
  <div className="grid justify-items-center gap-2 rounded-panel border border-line bg-surface px-5 py-10 text-center text-fg-2">
    <span aria-hidden className="text-[28px] text-fg-3">
      {icon}
    </span>
    <p className="text-[15px] font-semibold text-fg">{title}</p>
    {description && <p className="max-w-[42ch] text-[13px]">{description}</p>}
    {action}
  </div>
);
