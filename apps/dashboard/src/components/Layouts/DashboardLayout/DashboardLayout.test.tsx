import { screen, within } from '@testing-library/react';
import { generatePath, Outlet } from 'react-router';
import { describe, expect, it, vi } from 'vitest';
import { Routes } from '@/config/routes';
import { CurrentWorkspaceProvider } from '@/providers/CurrentWorkspaceProvider';
import { buildWorkspace, renderRoutes } from '@/test/renderWithProviders';
import { DashboardLayout } from './DashboardLayout';
import { MobileNav } from './MobileNav';

const INDEXES = generatePath(Routes.workspace.indexes, { workspaceId: 'ws_1' });
const ACCOUNT = generatePath(Routes.workspace.account, { workspaceId: 'ws_1' });

const mutate = vi.fn();
vi.mock('@/modules/accounts/api/logOut', () => ({
  useLogOut: () => ({ mutate, isPending: false }),
}));

const layoutRoutes = [
  {
    element: (
      <CurrentWorkspaceProvider workspace={buildWorkspace()}>
        <DashboardLayout />
      </CurrentWorkspaceProvider>
    ),
    children: [
      { path: Routes.workspace.indexes, element: <p>Indexes page</p> },
      { path: Routes.workspace.account, element: <p>Account page</p> },
    ],
  },
];

const desktopSidebar = () => within(screen.getByRole('complementary'));

describe('DashboardLayout', () => {
  it('shows the workspace and marks the current page', () => {
    renderRoutes(layoutRoutes, { path: INDEXES });

    expect(desktopSidebar().getByText("Bob's Cars")).toBeTruthy();
    expect(
      desktopSidebar().getByRole('link', { name: 'Indexes' }).getAttribute('aria-current'),
    ).toBe('page');
    expect(screen.getByText('Indexes page')).toBeTruthy();
  });

  it('opens the Account page from the profile menu', async () => {
    const { user, router } = renderRoutes(layoutRoutes, { path: INDEXES });

    await user.click(desktopSidebar().getByRole('button', { name: /Bob Kessler/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Account' }));

    expect(router.state.location.pathname).toBe(ACCOUNT);
    expect(screen.getByText('Account page')).toBeTruthy();
  });

  it('signs out from the profile menu', async () => {
    const { user } = renderRoutes(layoutRoutes, { path: INDEXES });

    await user.click(desktopSidebar().getByRole('button', { name: /Bob Kessler/ }));
    await user.click(await screen.findByRole('menuitem', { name: 'Sign out' }));

    expect(mutate).toHaveBeenCalledOnce();
  });

  it('switches the theme from the profile menu', async () => {
    const { user } = renderRoutes(layoutRoutes, { path: INDEXES });

    await user.click(desktopSidebar().getByRole('button', { name: /Bob Kessler/ }));
    await user.click(await screen.findByRole('menuitemradio', { name: 'Dark' }));

    expect(document.documentElement.dataset.theme).toBe('dark');
  });
});

describe('MobileNav', () => {
  it('opens the menu as a drawer and closes it after navigating', async () => {
    const { user } = renderRoutes(
      [
        {
          element: (
            <CurrentWorkspaceProvider workspace={buildWorkspace()}>
              <MobileNav />
              <Outlet />
            </CurrentWorkspaceProvider>
          ),
          children: [{ path: Routes.workspace.indexes, element: <p>Indexes page</p> }],
        },
      ],
      { path: INDEXES },
    );

    await user.click(screen.getByRole('button', { name: 'Open menu' }));
    const drawer = await screen.findByRole('dialog');
    await user.click(within(drawer).getByRole('link', { name: 'Indexes' }));

    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
