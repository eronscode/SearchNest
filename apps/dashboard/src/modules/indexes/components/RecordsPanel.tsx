import { MagnifyingGlassIcon, XIcon } from '@phosphor-icons/react';
import { type FormEvent, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router';
import { Button } from '@/components/Button';
import { LoadError } from '@/components/LoadError';
import { Panel } from '@/components/Panel';
import { Table } from '@/components/Table';
import { formatNumber } from '@/utils/format';
import { useGetRecords } from '../api/getRecords';
import type { IndexRecord, SearchIndex } from '../types';
import { RecordDialog } from './RecordDialog';
import { RecordValue } from './RecordValue';

const PAGE_SIZE = 100;

export type RecordsPanelProps = { workspaceId: string; index: SearchIndex };

export const RecordsPanel = ({ workspaceId, index }: RecordsPanelProps) => {
  const { t } = useTranslation('indexes');
  const [searchParams, setSearchParams] = useSearchParams();
  const search = searchParams.get('q') ?? '';

  const runSearch = (next: string) =>
    setSearchParams((params) => {
      if (next) params.set('q', next);
      else params.delete('q');
      return params;
    });

  return (
    <Panel className="overflow-hidden">
      <Panel.Header
        title={t('records.title')}
        description={t('records.description')}
        actions={<SearchBox key={search} initial={search} onSearch={runSearch} />}
      />
      <RecordsTable key={search} workspaceId={workspaceId} index={index} search={search} />
    </Panel>
  );
};

type SearchBoxProps = { initial: string; onSearch: (search: string) => void };

const SearchBox = ({ initial, onSearch }: SearchBoxProps) => {
  const { t } = useTranslation('indexes');
  const [value, setValue] = useState(initial);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    onSearch(value.trim());
  };

  return (
    <form role="search" onSubmit={submit} className="relative w-full sm:w-72">
      <MagnifyingGlassIcon
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-fg-3"
      />
      <input
        type="search"
        aria-label={t('records.search')}
        placeholder={t('records.search-placeholder')}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        className="h-9 w-full rounded-control border border-line-strong bg-surface pr-9 pl-8 text-[13px] focus:border-accent focus:shadow-ring focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {initial && (
        <button
          type="button"
          aria-label={t('records.clear')}
          onClick={() => onSearch('')}
          className="absolute top-1/2 right-2 grid size-5 -translate-y-1/2 place-items-center rounded-full text-fg-3 hover:text-fg"
        >
          <XIcon aria-hidden className="size-3.5" />
        </button>
      )}
    </form>
  );
};

type RecordsTableProps = { workspaceId: string; index: SearchIndex; search: string };

const RecordsTable = ({ workspaceId, index, search }: RecordsTableProps) => {
  const { t } = useTranslation('indexes');
  const [cursors, setCursors] = useState<(string | null)[]>([null]);
  const [opened, setOpened] = useState<IndexRecord | null>(null);
  const after = cursors.at(-1) ?? null;
  const records = useGetRecords({ workspaceId, indexId: index.id, search, after });
  const fields = [...index.fields].sort((a, b) => Number(b.isPrimaryKey) - Number(a.isPrimaryKey));
  const columns = fields.length;
  const from = (cursors.length - 1) * PAGE_SIZE;

  if (records.isError) {
    return (
      <Panel.Body>
        <LoadError message={t('records.load-error')} onRetry={() => void records.refetch()} />
      </Panel.Body>
    );
  }

  const data = records.data;
  return (
    <>
      <Table wrapperClassName="border-t border-line">
        <Table.Head>
          <Table.Row>
            {fields.map((field) => (
              <Table.HeaderCell
                key={field.name}
                align={field.type === 'number' ? 'end' : 'start'}
                className="font-mono whitespace-nowrap"
              >
                {field.name}
              </Table.HeaderCell>
            ))}
          </Table.Row>
        </Table.Head>
        {!data ? (
          <Table.Skeleton columns={columns} rows={8} label={t('records.loading')} />
        ) : data.records.length === 0 ? (
          <Table.Empty columns={columns}>
            {search ? t('records.no-matches', { search }) : t('records.empty')}
          </Table.Empty>
        ) : (
          <Table.Body className={records.isPlaceholderData ? 'opacity-60' : undefined}>
            {data.records.map((record) => (
              <Table.Row
                key={record.id}
                isInteractive
                tabIndex={0}
                className="cursor-pointer focus-visible:bg-surface-2 focus-visible:outline-none"
                onClick={() => setOpened(record)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter') setOpened(record);
                }}
              >
                {fields.map((field) => (
                  <Table.Cell
                    key={field.name}
                    align={field.type === 'number' ? 'end' : 'start'}
                    className={
                      field.isPrimaryKey
                        ? 'font-mono whitespace-nowrap'
                        : 'max-w-[240px] truncate whitespace-nowrap'
                    }
                  >
                    <RecordValue type={field.type} value={record.values[field.name]} />
                  </Table.Cell>
                ))}
              </Table.Row>
            ))}
          </Table.Body>
        )}
      </Table>
      {data && data.records.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-[18px] py-3 text-[13px] text-fg-2">
          <span>
            {t('records.range', {
              from: formatNumber(from + 1),
              to: formatNumber(from + data.records.length),
              total: formatNumber(data.total),
            })}
          </span>
          <span className="flex gap-2">
            {cursors.length > 2 && (
              <Button onClick={() => setCursors([null])}>{t('records.first')}</Button>
            )}
            <Button
              disabled={cursors.length === 1}
              onClick={() => setCursors((current) => current.slice(0, -1))}
            >
              {t('records.previous')}
            </Button>
            <Button
              disabled={!data.next || records.isPlaceholderData}
              onClick={() => setCursors((current) => [...current, data.next])}
            >
              {t('records.next')}
            </Button>
          </span>
        </div>
      )}
      <RecordDialog index={index} record={opened} onClose={() => setOpened(null)} />
    </>
  );
};
