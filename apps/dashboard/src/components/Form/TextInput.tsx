import type { InputHTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '@/utils/cn';

export type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: ReactNode;
  labelAside?: ReactNode;
  helperText?: ReactNode;
  error?: string;
  isLabelHidden?: boolean;
  wrapperClassName?: string;
  ref?: Ref<HTMLInputElement>;
};

export const TextInput = ({
  id,
  label,
  labelAside,
  helperText,
  error,
  isLabelHidden,
  className,
  wrapperClassName,
  'aria-describedby': describedBy,
  ...props
}: TextInputProps) => {
  const message = error ?? helperText;
  const messageId = `${id}-message`;
  const describedByIds = [message ? messageId : null, describedBy].filter(Boolean).join(' ');

  return (
    <div className={cn('flex flex-col', wrapperClassName)}>
      {isLabelHidden ? (
        <label htmlFor={id} className="sr-only">
          {label}
        </label>
      ) : (
        <div className="mb-1.5 flex items-baseline justify-between gap-2">
          <label htmlFor={id} className="text-[13px] font-medium">
            {label}
          </label>
          {labelAside && <span className="text-[13px]">{labelAside}</span>}
        </div>
      )}
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedByIds || undefined}
        className={cn(
          'h-9 w-full rounded-control border border-line-strong bg-surface px-[11px] text-fg transition-[border-color,box-shadow] duration-150 placeholder:text-fg-3 focus:border-accent focus:shadow-ring focus:outline-none aria-invalid:border-danger',
          className,
        )}
        {...props}
      />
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
