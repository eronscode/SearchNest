import { DesktopIcon, MoonIcon, SunIcon } from '@phosphor-icons/react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/utils/cn';
import type { ThemePreference } from '@/utils/theme';

const OPTIONS = [
  { value: 'light', Icon: SunIcon },
  { value: 'dark', Icon: MoonIcon },
  { value: 'system', Icon: DesktopIcon },
] as const satisfies readonly { value: ThemePreference; Icon: typeof SunIcon }[];

export type ThemeToggleProps = { className?: string };

export const ThemeToggle = ({ className }: ThemeToggleProps) => {
  const { t: tc } = useTranslation('common');
  const { preference, setPreference } = useTheme();

  return (
    <div
      role="group"
      aria-label={tc('theme.label')}
      className={cn(
        'inline-flex gap-0.5 rounded-control border border-line bg-surface p-0.5 shadow-card',
        className,
      )}
    >
      {OPTIONS.map(({ value, Icon }) => {
        const isActive = preference === value;
        return (
          <button
            key={value}
            type="button"
            aria-pressed={isActive}
            aria-label={tc(`theme.${value}`)}
            title={tc(`theme.${value}`)}
            onClick={() => setPreference(value)}
            className={cn(
              'grid size-7 place-items-center rounded-[4px] text-fg-3 transition-colors duration-150 hover:text-fg',
              isActive && 'bg-surface-2 text-fg',
            )}
          >
            <Icon aria-hidden className="size-4" weight={isActive ? 'fill' : 'regular'} />
          </button>
        );
      })}
    </div>
  );
};
