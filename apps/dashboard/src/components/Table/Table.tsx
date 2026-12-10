import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { Skeleton } from '@/components/Skeleton';
import { cn } from '@/utils/cn';

type Align = 'start' | 'end';

const alignClass = (align: Align = 'start') => (align === 'end' ? 'text-right' : 'text-left');

export type TableProps = HTMLAttributes<HTMLTableElement> & { wrapperClassName?: string };

const Root = ({ className, wrapperClassName, ...props }: TableProps) => (
  <div className={cn('overflow-x-auto', wrapperClassName)}>
    <table className={cn('w-full text-left text-[13px]', className)} {...props} />
  </div>
);

const Head = ({ className, ...props }: HTMLAttributes<HTMLTableSectionElement>) => (
  <thead className={cn('bg-surface-2 text-xs text-fg-3', className)} {...props} />
);

const Body = (props: HTMLAttributes<HTMLTableSectionElement>) => <tbody {...props} />;

export type TableRowProps = HTMLAttributes<HTMLTableRowElement> & { isInteractive?: boolean };

const Row = ({ className, isInteractive, ...props }: TableRowProps) => (
  <tr
    className={cn(
      'border-t border-line first:border-t-0 [thead_&]:border-t-0',
      isInteractive && 'relative transition-colors hover:bg-surface-2/60',
      className,
    )}
    {...props}
  />
);

export type TableHeaderCellProps = Omit<ThHTMLAttributes<HTMLTableCellElement>, 'align'> & {
  align?: Align;
  isHidden?: boolean;
};

const HeaderCell = ({ className, align, isHidden, children, ...props }: TableHeaderCellProps) => (
  <th
    scope="col"
    className={cn(
      'px-3 py-2 font-medium first:pl-[18px] last:pr-[18px]',
      alignClass(align),
      className,
    )}
    {...props}
  >
    {isHidden ? <span className="sr-only">{children}</span> : children}
  </th>
);

export type TableCellProps = Omit<TdHTMLAttributes<HTMLTableCellElement>, 'align'> & {
  align?: Align;
};

const Cell = ({ className, align, ...props }: TableCellProps) => (
  <td
    className={cn('px-3 py-2.5 first:pl-[18px] last:pr-[18px]', alignClass(align), className)}
    {...props}
  />
);

export type TableSkeletonProps = { rows?: number; columns: number; label: string };

const TableSkeleton = ({ rows = 3, columns, label }: TableSkeletonProps) => (
  <tbody aria-busy aria-label={label}>
    {Array.from({ length: rows }, (_, row) => (
      <Row key={row}>
        {Array.from({ length: columns }, (_, column) => (
          <Cell key={column}>
            <Skeleton className={cn('h-3.5 rounded-full', column === 0 ? 'w-40' : 'w-16')} />
          </Cell>
        ))}
      </Row>
    ))}
  </tbody>
);

export type TableEmptyProps = { columns: number; children: ReactNode };

const Empty = ({ columns, children }: TableEmptyProps) => (
  <tbody>
    <tr>
      <td colSpan={columns} className="px-[18px] py-8 text-center text-fg-3">
        {children}
      </td>
    </tr>
  </tbody>
);

export const Table = Object.assign(Root, {
  Head,
  Body,
  Row,
  HeaderCell,
  Cell,
  Skeleton: TableSkeleton,
  Empty,
});
