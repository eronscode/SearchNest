import { Suspense } from 'react';
import { Outlet } from 'react-router';
import { Spinner } from '@/components/Spinner';
import { ThemeToggle } from '@/components/ThemeToggle';

export const AuthLayout = () => (
  <main className="relative grid min-h-dvh place-items-center bg-canvas bg-dots px-4 py-12">
    <ThemeToggle className="absolute top-4 right-4" />
    <Suspense fallback={<Spinner />}>
      <Outlet />
    </Suspense>
  </main>
);
