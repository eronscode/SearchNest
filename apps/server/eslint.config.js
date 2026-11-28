import base from '@searchnest/config/eslint/base';

export default [
  ...base,
  {
    // Lets consistent-type-imports keep value imports that NestJS needs for dependency injection.
    languageOptions: {
      parserOptions: { emitDecoratorMetadata: true, experimentalDecorators: true },
    },
  },
];
