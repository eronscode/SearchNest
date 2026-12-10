import { CheckIcon } from '@phosphor-icons/react';
import { DropdownMenu as Primitive } from 'radix-ui';
import type { ComponentProps } from 'react';
import { cn } from '@/utils/cn';

const itemClass =
  'flex h-8 cursor-default items-center gap-2 rounded-[4px] px-2 text-fg outline-none select-none data-[disabled]:opacity-50 data-[highlighted]:bg-surface-2 [&>svg]:size-4 [&>svg]:text-fg-3';

const Content = ({
  className,
  sideOffset = 6,
  ...props
}: ComponentProps<typeof Primitive.Content>) => (
  <Primitive.Portal>
    <Primitive.Content
      sideOffset={sideOffset}
      className={cn(
        'z-50 min-w-56 rounded-panel border border-line bg-surface p-1 shadow-card',
        className,
      )}
      {...props}
    />
  </Primitive.Portal>
);

const Item = ({ className, ...props }: ComponentProps<typeof Primitive.Item>) => (
  <Primitive.Item className={cn(itemClass, className)} {...props} />
);

const RadioItem = ({
  className,
  children,
  ...props
}: ComponentProps<typeof Primitive.RadioItem>) => (
  <Primitive.RadioItem className={cn(itemClass, 'pr-8', className)} {...props}>
    {children}
    <Primitive.ItemIndicator className="ml-auto">
      <CheckIcon aria-hidden className="size-4 text-accent-text" />
    </Primitive.ItemIndicator>
  </Primitive.RadioItem>
);

const SegmentItem = ({ className, ...props }: ComponentProps<typeof Primitive.RadioItem>) => (
  <Primitive.RadioItem
    className={cn(
      'grid h-7 flex-1 cursor-default place-items-center rounded-[4px] px-2 text-[13px] font-medium text-fg-2 outline-none select-none data-[highlighted]:text-fg data-[state=checked]:bg-surface data-[state=checked]:text-fg data-[state=checked]:shadow-card',
      className,
    )}
    {...props}
  />
);

const Label = ({ className, ...props }: ComponentProps<typeof Primitive.Label>) => (
  <Primitive.Label className={cn('px-2 py-1.5 text-xs text-fg-3', className)} {...props} />
);

const Separator = ({ className, ...props }: ComponentProps<typeof Primitive.Separator>) => (
  <Primitive.Separator className={cn('-mx-1 my-1 h-px bg-line', className)} {...props} />
);

export const DropdownMenu = {
  Root: Primitive.Root,
  Trigger: Primitive.Trigger,
  Group: Primitive.Group,
  RadioGroup: Primitive.RadioGroup,
  Content,
  Item,
  RadioItem,
  SegmentItem,
  Label,
  Separator,
};
