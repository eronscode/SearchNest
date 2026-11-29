import accounts from './locales/en/accounts.json';
import common from './locales/en/common.json';
import indexes from './locales/en/indexes.json';
import validations from './locales/en/validations.json';

export const resources = {
  en: { common, validations, accounts, indexes },
} as const;

export const defaultNamespace = 'common';
