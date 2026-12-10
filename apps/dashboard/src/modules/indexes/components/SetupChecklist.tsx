import { CheckIcon, CircleNotchIcon, ClockIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ProgressBar } from '@/components/ProgressBar';
import { Skeleton } from '@/components/Skeleton';
import { cn } from '@/utils/cn';

export type ImportStepState = 'current' | 'queued' | 'busy' | 'done';

type StepState = ImportStepState | 'todo';

type StepProps = {
  number: number;
  state: StepState;
  title: string;
  note?: string;
  isLast?: boolean;
  children?: ReactNode;
};

const Step = ({ number, state, title, note, isLast, children }: StepProps) => {
  const { t } = useTranslation('indexes');
  const isActive = state === 'current' || state === 'busy' || state === 'queued';

  return (
    <li
      aria-current={state === 'current' ? 'step' : undefined}
      className="relative grid min-h-11 grid-cols-[22px_minmax(0,1fr)] gap-3"
    >
      {!isLast && (
        <span
          aria-hidden
          className={cn(
            'absolute top-6 bottom-0.5 left-2.5 w-0.5 rounded-full',
            state === 'done' ? 'bg-accent' : 'bg-line-strong',
          )}
        />
      )}
      <span
        className={cn(
          'grid size-[22px] place-items-center rounded-full border-[1.5px] bg-surface text-xs',
          state === 'done' && 'border-accent bg-accent text-on-accent',
          (state === 'busy' || state === 'queued') && 'border-warn text-warn',
          state === 'current' && 'border-accent font-medium text-accent-text',
          state === 'todo' && 'border-line-strong text-fg-3',
        )}
      >
        {state === 'done' ? (
          <CheckIcon aria-hidden className="size-[13px]" />
        ) : state === 'busy' ? (
          <CircleNotchIcon aria-hidden className="size-[13px] animate-spin" />
        ) : state === 'queued' ? (
          <ClockIcon aria-hidden className="size-[13px]" />
        ) : (
          number
        )}
      </span>
      <div className="min-w-0 pt-px">
        <span className={cn('text-sm', isActive ? 'font-medium text-fg' : 'text-fg-2')}>
          {title}
        </span>
        {state === 'done' && (
          <span className="ml-2 text-xs text-accent-text">{t('checklist.done')}</span>
        )}
        {note && <span className="ml-2 text-xs text-warn">{note}</span>}
        {children}
      </div>
    </li>
  );
};

type ChecklistFrameProps = { done: number; total: number; children: ReactNode };

const ChecklistFrame = ({ done, total, children }: ChecklistFrameProps) => {
  const { t } = useTranslation('indexes');
  const progress = t('checklist.progress', { done, total });

  return (
    <section
      aria-labelledby="setup-checklist-title"
      className="rounded-panel border border-line bg-surface px-[18px] pt-4 pb-1.5 shadow-card"
    >
      <div className="mb-3 flex items-center gap-3">
        <h2 id="setup-checklist-title" className="text-[15px] font-semibold">
          {t('checklist.title')}
        </h2>
        <ProgressBar share={done / total} label={progress} className="ml-auto h-1 w-[120px]" />
        <span className="text-xs whitespace-nowrap text-fg-2">{progress}</span>
      </div>
      {children}
    </section>
  );
};

export type SetupChecklistProps = { importStep: ImportStepState };

export const SetupChecklist = ({ importStep }: SetupChecklistProps) => {
  const { t } = useTranslation('indexes');

  return (
    <ChecklistFrame done={importStep === 'done' ? 1 : 0} total={3}>
      <ol>
        <Step
          number={1}
          state={importStep}
          title={t('checklist.import-data.title')}
          note={
            importStep === 'busy' || importStep === 'queued'
              ? t(`checklist.import-data.${importStep}`)
              : undefined
          }
        >
          {importStep === 'current' && (
            <p className="mt-0.5 mb-2.5 text-[13px] text-fg-2">
              {t('checklist.import-data.description')}
            </p>
          )}
        </Step>
        <Step
          number={2}
          state={importStep === 'done' ? 'current' : 'todo'}
          title={t('checklist.search-page.title')}
        >
          {importStep === 'done' && (
            <p className="mt-0.5 mb-2.5 text-[13px] text-fg-2">
              {t('checklist.search-page.description')}
            </p>
          )}
        </Step>
        <Step number={3} state="todo" title={t('checklist.install.title')} isLast />
      </ol>
    </ChecklistFrame>
  );
};

const SKELETON_STEPS = [
  { title: 'w-28', note: null },
  { title: 'w-44', note: 'w-80' },
  { title: 'w-36', note: null },
] as const;

export const SetupChecklistSkeleton = () => (
  <div
    aria-hidden
    className="rounded-panel border border-line bg-surface px-[18px] pt-4 pb-1.5 shadow-card"
  >
    <div className="mb-3 flex items-center gap-3">
      <span className="text-[15px]">
        <Skeleton isText className="w-36" />
      </span>
      <Skeleton className="ml-auto h-1 w-[120px] rounded-full" />
      <span className="text-xs">
        <Skeleton isText className="w-16" />
      </span>
    </div>
    <ul>
      {SKELETON_STEPS.map((step) => (
        <li key={step.title} className="grid min-h-11 grid-cols-[22px_minmax(0,1fr)] gap-3">
          <Skeleton className="size-[22px] rounded-full" />
          <div className="min-w-0 pt-px">
            <span className="text-sm">
              <Skeleton isText className={step.title} />
            </span>
            {step.note && (
              <p className="mt-0.5 mb-2.5 text-[13px]">
                <Skeleton isText className={`${step.note} max-w-full`} />
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  </div>
);
