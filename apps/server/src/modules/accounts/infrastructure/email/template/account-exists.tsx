import { Card, Layout } from '@/platform/email/components/index.js';

export function AccountExists({ link }: { link: string }) {
  return (
    <Layout preview="You already have a Searchnest account">
      <Card.Container>
        <Card.Heading>You already have an account</Card.Heading>
        <Card.Text>
          Someone tried to sign up for Searchnest with this email address, but it already has an
          account.
        </Card.Text>
        <Card.Button href={link}>Log in</Card.Button>
        <Card.Footer>
          If this wasn&apos;t you, you can ignore this email. Your account hasn&apos;t changed.
        </Card.Footer>
      </Card.Container>
    </Layout>
  );
}
