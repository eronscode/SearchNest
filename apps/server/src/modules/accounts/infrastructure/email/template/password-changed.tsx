import { Card, Layout } from '@/platform/email/components/index.js';

export function PasswordChanged({ link }: { link: string }) {
  return (
    <Layout preview="Your Searchnest password was changed">
      <Card.Container>
        <Card.Heading>Your password was changed</Card.Heading>
        <Card.Text>
          The password for your Searchnest account was just changed, and every device was signed
          out.
        </Card.Text>
        <Card.Button href={link}>Sign in</Card.Button>
        <Card.Footer>
          If you didn&apos;t do this, reset your password right away from the sign-in page.
        </Card.Footer>
      </Card.Container>
    </Layout>
  );
}
