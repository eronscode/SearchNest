import { useTranslation } from 'react-i18next';

export type PageMetaProps = { title: string };

export const PageMeta = ({ title }: PageMetaProps) => {
  const { t: tc } = useTranslation('common');
  return <title>{`${title} - ${tc('title-suffix')}`}</title>;
};
