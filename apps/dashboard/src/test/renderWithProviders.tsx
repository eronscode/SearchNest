import { ALL_PERMISSIONS } from '@searchnest/authorization';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { createMemoryRouter, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { AuthContext, type AuthState } from '@/context/auth.context';
import { i18n } from '@/lib/i18n';
import type { Member, Workspace } from '@/modules/accounts/types';
import { ThemeProvider } from '@/providers/ThemeProvider';

export const buildWorkspace = (overrides: Partial<Workspace> = {}): Workspace => ({
  id: 'ws_1',
  name: "Bob's Cars",
  joinedAt: '2026-11-28T09:00:00.000Z',
  role: 'owner',
  permissions: [...ALL_PERMISSIONS],
  ...overrides,
});

export const buildMember = (overrides: Partial<Member> = {}): Member => ({
  id: 'mem_1',
  email: 'bob@bobscars.com',
  firstName: 'Bob',
  lastName: 'Kessler',
  workspaces: [buildWorkspace()],
  ...overrides,
});

export const signedIn = (): AuthState => {
  const member = buildMember();
  return { status: 'signed-in', member, workspace: member.workspaces[0] ?? buildWorkspace() };
};

type RenderOptions = { auth?: AuthState; path?: string };

export const renderRoutes = (
  routes: RouteObject[],
  { auth = signedIn(), path = '/' }: RenderOptions = {},
) => {
  const router = createMemoryRouter(routes, { initialEntries: [path] });
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrap = (children: ReactNode) => (
    <ThemeProvider>
      <I18nextProvider i18n={i18n}>
        <QueryClientProvider client={queryClient}>
          <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
        </QueryClientProvider>
      </I18nextProvider>
    </ThemeProvider>
  );

  return { user: userEvent.setup(), router, ...render(wrap(<RouterProvider router={router} />)) };
};
