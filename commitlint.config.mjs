export default {
  extends: ['@commitlint/config-conventional'],
  plugins: [
    {
      rules: {
        'no-ai-attribution': ({ raw }) => [
          !/^co-authored-by:|generated with \[?claude/im.test(raw ?? ''),
          'remove Co-authored-by and generated-by lines',
        ],
      },
    },
  ],
  rules: {
    'header-max-length': [2, 'always', 72],
    'body-max-line-length': [0],
    'no-ai-attribution': [2, 'always'],
  },
};
