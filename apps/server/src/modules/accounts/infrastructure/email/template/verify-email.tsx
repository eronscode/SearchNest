import { Card, Layout } from '@/platform/email/components/index.js';

export function VerifyEmail({ link }: { link: string }) {
  return (
    <Layout preview="Verify your email to start using Searchnest">
      <Card.Container>
        <Card.Heading>Verify your email</Card.Heading>
        <Card.Text>Confirm your email address to start using Searchnest.</Card.Text>
        <Card.Button href={link}>Verify email</Card.Button>
        <Card.Footer>
          This link works for 24 hours. If you didn&apos;t sign up, you can ignore this email.
        </Card.Footer>
      </Card.Container>
    </Layout>
  );
}
