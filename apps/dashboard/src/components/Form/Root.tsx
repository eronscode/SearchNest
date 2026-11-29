import type { FormHTMLAttributes, Ref } from 'react';

export type RootProps = FormHTMLAttributes<HTMLFormElement> & { ref?: Ref<HTMLFormElement> };

export const Root = (props: RootProps) => <form noValidate {...props} />;
