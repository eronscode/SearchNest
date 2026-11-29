import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { I18nextProvider } from 'react-i18next';
import { Toaster } from '@/components/Toaster';
import { i18n } from '@/lib/i18n';
import { queryClient } from '@/lib/react-query';
import { AuthProvider } from './AuthProvider';
import { ThemeProvider } from './ThemeProvider';

export type AppProviderProps = { children: ReactNode };

export const AppProvider = ({ children }: AppProviderProps) => (
  <ThemeProvider>
    <I18nextProvider i18n={i18n}>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>{children}</AuthProvider>
        <Toaster />
      </QueryClientProvider>
    </I18nextProvider>
  </ThemeProvider>
);
