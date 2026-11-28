import { Button, Heading, Hr, Link, Section, Text } from '@react-email/components';
import type { CSSProperties, ReactNode } from 'react';
import { type ButtonSize, type ButtonVariant, colors, styles } from './styles.js';

type Children = { children: ReactNode };
type Overridable = Children & { style?: CSSProperties };

function CardContainer({ children }: Children) {
  return <Section>{children}</Section>;
}

function CardHeading({ children, style }: Overridable) {
  return <Heading style={styles.heading(style)}>{children}</Heading>;
}

function CardText({ children, style }: Overridable) {
  return <Text style={styles.paragraph(style)}>{children}</Text>;
}

function CardLink({ children, href }: Children & { href: string }) {
  return (
    <Link href={href} style={{ color: colors.text, textDecoration: 'underline' }}>
      {children}
    </Link>
  );
}

function CardButton({
  children,
  href,
  variant,
  size,
  style,
}: Overridable & { href: string; variant?: ButtonVariant; size?: ButtonSize }) {
  return (
    <Button href={href} style={styles.button({ variant, size, override: style })}>
      {children}
    </Button>
  );
}

function CardFooter({ children }: Children) {
  return (
    <>
      <Hr style={{ borderColor: colors.border, margin: '8px 0 16px' }} />
      <Text style={styles.footer}>{children}</Text>
    </>
  );
}

export const Card = {
  Container: CardContainer,
  Heading: CardHeading,
  Text: CardText,
  Link: CardLink,
  Button: CardButton,
  Footer: CardFooter,
};
