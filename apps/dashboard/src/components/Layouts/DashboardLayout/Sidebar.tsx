import { Link } from 'react-router';
import { Logo } from '@/components/Logo';
import { Routes } from '@/config/routes';
import { ProfileMenu } from './ProfileMenu';
import { SidebarNav } from './SidebarNav';
import { WorkspaceCard } from './WorkspaceCard';

export type SidebarProps = { onNavigate?: () => void };

export const Sidebar = ({ onNavigate }: SidebarProps) => (
  <div className="flex h-full w-full flex-col gap-4 p-3">
    <Link to={Routes.home} onClick={onNavigate} className="px-2 pt-1 hover:no-underline">
      <Logo size="sm" />
    </Link>
    <WorkspaceCard />
    <SidebarNav onNavigate={onNavigate} />
    <div className="mt-auto border-t border-line pt-3">
      <ProfileMenu onNavigate={onNavigate} />
    </div>
  </div>
);
