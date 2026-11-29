import { Card, Layout } from '@/platform/email/components/index.js';

export function ResetPassword({ link }: { link: string }) {
  return (
    <Layout preview="Reset your SearchNest password">
      <Card.Container>
        <Card.Heading>Reset your password</Card.Heading>
        <Card.Text>Choose a new password for your SearchNest account.</Card.Text>
        <Card.Button href={link}>Reset password</Card.Button>
        <Card.Footer>
          This link works for 1 hour. If you didn&apos;t ask to reset your password, you can ignore
          this email.
        </Card.Footer>
      </Card.Container>
    </Layout>
  );
}
