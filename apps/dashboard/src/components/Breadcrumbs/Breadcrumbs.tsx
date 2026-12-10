import { CaretRightIcon } from '@phosphor-icons/react';
import { Fragment, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';

export type Crumb = { label: ReactNode; to?: string };

export type BreadcrumbsProps = { crumbs: readonly Crumb[] };

export const Breadcrumbs = ({ crumbs }: BreadcrumbsProps) => {
  const { t: tc } = useTranslation('common');
  return (
    <nav
      aria-label={tc('nav.breadcrumb')}
      className="flex flex-wrap items-center gap-1.5 text-[13px] text-fg-3"
    >
      {crumbs.map((crumb, position) => (
        <Fragment key={position}>
          {position > 0 && <CaretRightIcon aria-hidden className="size-3" />}
          {crumb.to ? (
            <Link to={crumb.to} className="text-fg-2">
              {crumb.label}
            </Link>
          ) : (
            <span aria-current="page" className="truncate text-fg">
              {crumb.label}
            </span>
          )}
        </Fragment>
      ))}
    </nav>
  );
};
