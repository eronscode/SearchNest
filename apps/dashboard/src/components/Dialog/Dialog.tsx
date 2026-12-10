import { cva, type VariantProps } from 'class-variance-authority';
import { Dialog as Primitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';

const contentVariants = cva('fixed z-50 bg-surface shadow-card outline-none', {
  variants: {
    variant: {
      modal:
        'inset-x-0 bottom-0 flex max-h-[90dvh] flex-col overflow-y-auto rounded-t-card border-t border-line p-5 pb-[max(20px,env(safe-area-inset-bottom))] animate-sheet-in sm:inset-x-auto sm:top-1/2 sm:bottom-auto sm:left-1/2 sm:w-[calc(100%-32px)] sm:max-w-md sm:-translate-x-1/2 sm:max-h-[min(720px,calc(100dvh-48px))] sm:-translate-y-1/2 sm:rounded-card sm:border sm:p-6 sm:animate-modal-in',
      drawer: 'inset-y-0 left-0 w-[min(280px,85vw)] border-r border-line',
    },
  },
  defaultVariants: { variant: 'modal' },
});

export type DialogContentProps = ComponentProps<typeof Primitive.Content> &
  VariantProps<typeof contentVariants>;

const Content = ({ className, variant, children, ...props }: DialogContentProps) => (
  <Primitive.Portal>
    <Primitive.Overlay className="fixed inset-0 z-50 animate-fade-in bg-black/40" />
    <Primitive.Content className={cn(contentVariants({ variant }), className)} {...props}>
      {variant !== 'drawer' && (
        <span
          aria-hidden
          className="mx-auto mb-4 block h-1 w-10 shrink-0 rounded-full bg-line-strong sm:hidden"
        />
      )}
      {children}
    </Primitive.Content>
  </Primitive.Portal>
);

const Title = ({ className, ...props }: ComponentProps<typeof Primitive.Title>) => (
  <Primitive.Title className={cn('shrink-0 text-base font-semibold', className)} {...props} />
);

const Description = ({ className, ...props }: ComponentProps<typeof Primitive.Description>) => (
  <Primitive.Description className={cn('shrink-0 text-fg-2', className)} {...props} />
);

const Body = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    data-dialog-body
    className={cn(
      '-mx-5 mt-5 min-h-0 flex-1 overflow-y-auto border-y border-line px-5 py-4 sm:-mx-6 sm:px-6',
      className,
    )}
    {...props}
  />
);

const Footer = ({ className, ...props }: ComponentProps<'div'>) => (
  <div
    className={cn(
      'mt-6 flex shrink-0 flex-col-reverse gap-2 sm:flex-row sm:justify-end [[data-dialog-body]+&]:mt-4',
      className,
    )}
    {...props}
  />
);

export const Dialog = {
  Root: Primitive.Root,
  Trigger: Primitive.Trigger,
  Close: Primitive.Close,
  Content,
  Title,
  Description,
  Body,
  Footer,
};
