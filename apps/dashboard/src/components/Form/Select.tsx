import { CaretDownIcon } from '@phosphor-icons/react';
import type { ReactNode, Ref, SelectHTMLAttributes } from 'react';
import { cn } from '@/utils/cn';

export type SelectOption = { value: string; label: string };

export type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  id: string;
  label: ReactNode;
  options: readonly SelectOption[];
  helperText?: ReactNode;
  error?: string;
  wrapperClassName?: string;
  ref?: Ref<HTMLSelectElement>;
};

export const Select = ({
  id,
  label,
  options,
  helperText,
  error,
  className,
  wrapperClassName,
  ...props
}: SelectProps) => {
  const message = error ?? helperText;
  const messageId = `${id}-message`;

  return (
    <div className={cn('flex flex-col', wrapperClassName)}>
      <label htmlFor={id} className="mb-1.5 text-[13px] font-medium">
        {label}
      </label>
      <div className="relative">
        <select
          id={id}
          aria-invalid={Boolean(error)}
          aria-describedby={message ? messageId : undefined}
          className={cn(
            'h-9 w-full appearance-none rounded-control border border-line-strong bg-surface pr-8 pl-[11px] text-fg transition-[border-color,box-shadow] duration-150 focus:border-accent focus:shadow-ring focus:outline-none aria-invalid:border-danger',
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
