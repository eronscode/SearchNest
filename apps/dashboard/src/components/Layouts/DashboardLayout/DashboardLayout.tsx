import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { Spinner } from '@/components/Spinner';
import { MobileNav } from './MobileNav';
import { Sidebar } from './Sidebar';

export const DashboardLayout = () => (
  <div className="min-h-dvh bg-canvas lg:grid lg:grid-cols-[244px_minmax(0,1fr)]">
    <aside className="sticky top-0 hidden h-dvh border-r border-line bg-surface lg:flex">
      <Sidebar />
    </aside>
    <div className="min-w-0">
      <MobileNav />
      <main>
        <Suspense fallback={<Spinner className="py-16" />}>
          <Outlet />
        </Suspense>
      </main>
    </div>
  </div>
);
