import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';
import base from './base.js';

export default tseslint.config(...base, reactHooks.configs.flat.recommended, {
  languageOptions: { globals: { ...globals.browser } },
});
