import { InfoIcon } from '@phosphor-icons/react';
import { Popover } from 'radix-ui';
import type { ReactNode } from 'react';
import { cn } from '@/utils/cn';

export type InfoPopoverProps = { label: string; children: ReactNode; className?: string };

export const InfoPopover = ({ label, children, className }: InfoPopoverProps) => (
  <Popover.Root>
    <Popover.Trigger
      aria-label={label}
      className={cn(
        'inline-grid size-5 shrink-0 place-items-center rounded-full text-fg-3 transition-colors hover:text-fg focus-visible:shadow-ring focus-visible:outline-none',
        className,
      )}
    >
      <InfoIcon aria-hidden className="size-4" />
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Content
        side="top"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        className="z-[60] max-w-[min(320px,calc(100vw-24px))] animate-fade-in rounded-panel border border-line bg-surface p-3 text-[13px] leading-5 text-fg shadow-card outline-none"
      >
        {children}
        <Popover.Arrow className="fill-surface" />
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>
);
