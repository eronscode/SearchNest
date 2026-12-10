import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/Button';
import { LoadError } from '@/components/LoadError';
import { Panel } from '@/components/Panel';
import { Table } from '@/components/Table';
import { formatNumber } from '@/utils/format';
import { useGetRejectedRecords } from '../api/getRejectedRecords';

export type RejectedRecordsPanelProps = { workspaceId: string; indexId: string; importId: string };

export const RejectedRecordsPanel = ({
  workspaceId,
  indexId,
  importId,
}: RejectedRecordsPanelProps) => {
  const { t } = useTranslation('imports');
  const [searchParams, setSearchParams] = useSearchParams();
  const requested = Math.max(1, Number(searchParams.get('page')) || 1);
  const records = useGetRejectedRecords({ workspaceId, indexId, importId, page: requested });
  const data = records.data;
  const pages = data ? Math.max(1, Math.ceil(data.previewCount / data.pageSize)) : 1;
  const page = Math.min(requested, pages);
  const goTo = (next: number) =>
    setSearchParams((params) => {
      params.set('page', String(next));
      return params;
    });

  return (
    <Panel>
      <Panel.Header
        title={t('detail.rejected-title')}
        description={t('detail.rejected-description')}
      />
      {records.isError ? (
        <div className="border-t border-line p-[18px]">
          <LoadError message={t('detail.rejected-error')} onRetry={() => void records.refetch()} />
        </div>
      ) : (
        <Table wrapperClassName="border-t border-line">
          <Table.Head>
            <Table.Row>
              <Table.HeaderCell align="end">{t('detail.row')}</Table.HeaderCell>
              <Table.HeaderCell>{t('detail.record-id')}</Table.HeaderCell>
              <Table.HeaderCell>{t('check.field')}</Table.HeaderCell>
              <Table.HeaderCell>{t('detail.value')}</Table.HeaderCell>
              <Table.HeaderCell>{t('detail.reason')}</Table.HeaderCell>
            </Table.Row>
          </Table.Head>
          {data ? (
            <Table.Body>
              {data.rejectedRecords.map((record, position) => (
                <Table.Row key={`${record.rowNumber}-${position}`}>
                  <Table.Cell align="end" className="py-2 text-fg-2 tabular-nums">
                    {record.rowNumber !== null ? formatNumber(record.rowNumber) : ''}
                  </Table.Cell>
                  <Table.Cell className="py-2 font-mono">
                    {record.recordId ?? <span className="text-fg-3">{t('detail.missing')}</span>}
                  </Table.Cell>
                  <Table.Cell className="py-2 font-mono">{record.field}</Table.Cell>
                  <Table.Cell className="py-2">
                    <code className="rounded-[4px] bg-danger/10 px-1.5 py-0.5 text-danger">
                      {record.value || t('detail.empty')}
                    </code>
                  </Table.Cell>
                  <Table.Cell className="py-2 text-fg-2">{record.reason}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          ) : (
            <Table.Skeleton columns={5} rows={4} label={t('detail.rejected-loading')} />
          )}
        </Table>
      )}
      {data && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-[18px] py-3 text-[13px] text-fg-2">
          <span>
            {data.totalCount > data.previewCount
              ? t('detail.preview', {
                  preview: formatNumber(data.previewCount),
                  total: formatNumber(data.totalCount),
                })
              : t('detail.page', { page, pages })}
          </span>
          {pages > 1 && (
            <span className="flex gap-2">
              <Button disabled={page <= 1} onClick={() => goTo(page - 1)}>
                {t('detail.previous')}
              </Button>
              <Button disabled={page >= pages} onClick={() => goTo(page + 1)}>
                {t('detail.next')}
              </Button>
            </span>
          )}
        </div>
      )}
    </Panel>
  );
};
