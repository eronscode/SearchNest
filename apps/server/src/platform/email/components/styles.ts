import type { CSSProperties } from 'react';

export type ButtonVariant = 'primary' | 'secondary';
export type ButtonSize = 'base' | 'sm';

export const colors = {
  text: '#1f1f1f',
  muted: '#6b6b6b',
  border: '#e6e6e3',
  background: '#f6f6f4',
  surface: '#ffffff',
  brand: '#1f1f1f',
};

export const fontSizes = {
  xs: '12px',
  sm: '14px',
  base: '16px',
  lg: '20px',
  xl: '24px',
};

const buttonVariants: Record<ButtonVariant, CSSProperties> = {
  primary: { color: colors.surface, backgroundColor: colors.brand },
  secondary: {
    color: colors.brand,
    backgroundColor: colors.surface,
    border: `1px solid ${colors.brand}`,
  },
};

const buttonSizes: Record<ButtonSize, CSSProperties> = {
  base: { padding: '12px 20px', margin: '8px 0 24px' },
  sm: { padding: '6px 12px', margin: '4px 0' },
};

export const styles = {
  heading: (override: CSSProperties = {}): CSSProperties => ({
    fontSize: fontSizes.xl,
    fontWeight: 600,
    color: colors.text,
    margin: '0 0 16px',
    ...override,
  }),
  paragraph: (override: CSSProperties = {}): CSSProperties => ({
    fontSize: fontSizes.base,
    lineHeight: '24px',
    color: colors.text,
    margin: '0 0 16px',
    ...override,
  }),
  button: ({
    variant = 'primary',
    size = 'base',
    override = {},
  }: {
    variant?: ButtonVariant;
    size?: ButtonSize;
    override?: CSSProperties;
  } = {}): CSSProperties => ({
    display: 'inline-block',
    borderRadius: '6px',
    fontSize: fontSizes.base,
    fontWeight: 600,
    textDecoration: 'none',
    ...buttonVariants[variant],
    ...buttonSizes[size],
    ...override,
  }),
  footer: {
    color: colors.muted,
    fontSize: fontSizes.xs,
    lineHeight: '18px',
    margin: 0,
  } satisfies CSSProperties,
};
