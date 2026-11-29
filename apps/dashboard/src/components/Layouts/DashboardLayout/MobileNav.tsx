import { ListIcon } from '@phosphor-icons/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { Dialog } from '@/components/Dialog';
import { Logo } from '@/components/Logo';
import { Routes } from '@/config/routes';
import { useCurrentWorkspace } from '@/hooks/useCurrentWorkspace';
import { Sidebar } from './Sidebar';

export const MobileNav = () => {
  const { t: tc } = useTranslation('common');
  const workspace = useCurrentWorkspace();
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  return (
    <div className="sticky top-0 z-40 flex h-14 items-center gap-3 border-b border-line bg-surface px-4 lg:hidden">
      <Dialog.Root open={isOpen} onOpenChange={setIsOpen}>
        <Dialog.Trigger
          aria-label={tc('nav.open')}
          className="grid size-8 place-items-center rounded-control text-fg-2 hover:bg-surface-2"
        >
          <ListIcon aria-hidden className="size-5" />
        </Dialog.Trigger>
        <Dialog.Content variant="drawer" aria-describedby={undefined}>
          <Dialog.Title className="sr-only">{tc('nav.main')}</Dialog.Title>
          <Sidebar onNavigate={close} />
        </Dialog.Content>
      </Dialog.Root>
      <Link to={Routes.home} className="hover:no-underline">
        <Logo size="sm" />
      </Link>
      <span className="ml-auto truncate text-fg-3">{workspace.name}</span>
    </div>
  );
};
