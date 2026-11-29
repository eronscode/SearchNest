import { Toaster as SonnerToaster } from 'sonner';
import { useTheme } from '@/hooks/useTheme';

export const Toaster = () => {
  const { theme } = useTheme();
  return <SonnerToaster position="top-center" theme={theme} richColors />;
};
