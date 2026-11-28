import { Body, Container, Head, Html, Preview, Section, Text } from '@react-email/components';
import type { ReactNode } from 'react';
import { colors, fontSizes } from './styles.js';

export function Layout({ preview, children }: { preview: string; children: ReactNode }) {
  return (
    <Html lang="en">
      <Head />
      <Preview>{preview}</Preview>
      <Body style={body}>
        <Section style={header}>
          <Text style={wordmark}>Searchnest</Text>
        </Section>
        <Container style={container}>{children}</Container>
        <Text style={copyright}>
          © {new Date().getFullYear()} Searchnest · Site search with filters and insights
        </Text>
      </Body>
    </Html>
  );
}

const body = {
  backgroundColor: colors.background,
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
  padding: '24px 0',
};

const header = { maxWidth: '520px', margin: '0 auto 16px', padding: '0 32px' };

const wordmark = { fontSize: fontSizes.lg, fontWeight: 700, color: colors.text, margin: 0 };

const container = {
  backgroundColor: colors.surface,
  border: `1px solid ${colors.border}`,
  borderRadius: '8px',
  maxWidth: '520px',
  margin: '0 auto',
  padding: '32px',
};

const copyright = {
  color: colors.muted,
  fontSize: fontSizes.xs,
  textAlign: 'center' as const,
  margin: '16px 0 0',
};
