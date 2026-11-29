import { EnvelopeSimpleIcon } from '@phosphor-icons/react';
import { Trans, useTranslation } from 'react-i18next';
import { useSendVerificationEmail } from '../api/sendVerificationEmail';
import { AuthCard } from './AuthCard';

export type CheckEmailCardProps = {
  email: string;
  backLabel: string;
  onBack: () => void;
};

export const CheckEmailCard = ({ email, backLabel, onBack }: CheckEmailCardProps) => {
  const { t } = useTranslation('accounts');
  const { mutate, isPending, isSuccess } = useSendVerificationEmail();

  return (
    <AuthCard>
      <AuthCard.Icon>
        <EnvelopeSimpleIcon />
      </AuthCard.Icon>
      <AuthCard.Title>{t('title.check-email')}</AuthCard.Title>
      <AuthCard.Description>
        <Trans
          t={t}
          i18nKey="description.check-email"
          values={{ email }}
          components={{ bold: <strong className="font-semibold text-fg" /> }}
        />
      </AuthCard.Description>
      <p className="text-[13px] text-fg-2">
        {isSuccess ? (
          t('description.new-link-sent')
        ) : (
          <Trans
            t={t}
            i18nKey="alt.resend-link"
            components={{
              cta: (
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => mutate({ email })}
                  className="text-accent-text hover:underline disabled:opacity-50"
                />
              ),
            }}
          />
        )}
      </p>
      <AuthCard.Footer>
        <button type="button" onClick={onBack} className="text-accent-text hover:underline">
          {backLabel}
        </button>
      </AuthCard.Footer>
    </AuthCard>
  );
};
