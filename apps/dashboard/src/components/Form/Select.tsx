import { CaretDownIcon } from '@phosphor-icons/react';
import type { ReactNode, Ref, SelectHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export type SelectOption = { value: string; label: string };

export type SelectProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> & {
  id: string;
  label: ReactNode;
  options: readonly SelectOption[];
  helperText?: ReactNode;
  error?: string;
  isLabelHidden?: boolean;
  size?: 'md' | 'sm';
  wrapperClassName?: string;
  ref?: Ref<HTMLSelectElement>;
};

export const Select = ({
  id,
  label,
  options,
  helperText,
  error,
  isLabelHidden,
  size = 'md',
  className,
  wrapperClassName,
  ...props
}: SelectProps) => {
  const message = error ?? helperText;
  const messageId = `${id}-message`;

  return (
    <div className={cn('flex flex-col', wrapperClassName)}>
      <label htmlFor={id} className={isLabelHidden ? 'sr-only' : 'mb-1.5 text-[13px] font-medium'}>
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'w-full appearance-none rounded-control border border-line-strong bg-surface pr-8 text-fg transition-[border-color,box-shadow] duration-150 focus:border-accent focus:shadow-ring focus:outline-none disabled:opacity-60 aria-invalid:border-danger',
            size === 'sm' ? 'h-8 pl-2.5 text-[13px]' : 'h-9 pl-[11px]',
            className,
          )}
          {...props}
        >
          {options.map(({ value, label: optionLabel }) => (
            <option key={value} value={value}>
              {optionLabel}
            </option>
          ))}
        </select>
        <CaretDownIcon
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-fg-3"
        />
      </div>
      {message && (
        <span
          id={messageId}
          className={cn('mt-1 text-xs leading-4', error ? 'text-danger' : 'text-fg-3')}
        >
          {message}
        </span>
      )}
    </div>
  );
};
