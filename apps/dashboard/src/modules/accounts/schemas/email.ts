import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import { EMAIL_MAX_LENGTH } from '../constants';

export const useEmailSchema = () => {
  const { t } = useTranslation('validations');
  return z
    .email({ error: t('email') })
    .max(EMAIL_MAX_LENGTH, { error: t('too-long', { max: EMAIL_MAX_LENGTH }) });
};
