import { useTranslation } from 'react-i18next';
import { Button } from '@/components/Button';
import { Dialog } from '@/components/Dialog';
import type { IndexRecord, SearchIndex } from '../types';
import { RecordValue } from './RecordValue';

export type RecordDialogProps = {
  index: SearchIndex;
  record: IndexRecord | null;
  onClose: () => void;
};

export const RecordDialog = ({ index, record, onClose }: RecordDialogProps) => {
  const { t } = useTranslation('indexes');

  return (
    <Dialog.Root open={record !== null} onOpenChange={(open) => !open && onClose()}>
      {record && (
        <Dialog.Content className="sm:max-w-lg">
          <Dialog.Title className="truncate">
            {t('records.record-title', { id: record.id })}
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-[13px]">
            {t('records.record-description')}
          </Dialog.Description>
          <Dialog.Body>
            <dl className="grid gap-3 text-[13px]">
              {index.fields.map((field) => (
                <div key={field.name} className="grid gap-0.5">
                  <dt className="font-mono text-xs text-fg-3">{field.name}</dt>
                  <dd className="break-words">
                    <RecordValue type={field.type} value={record.values[field.name]} isFull />
                  </dd>
                </div>
              ))}
            </dl>
          </Dialog.Body>
          <Dialog.Footer>
            <Dialog.Close asChild>
              <Button>{t('actions.close')}</Button>
            </Dialog.Close>
          </Dialog.Footer>
        </Dialog.Content>
      )}
    </Dialog.Root>
  );
};
