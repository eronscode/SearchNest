import { CheckIcon, CircleNotchIcon, ClockIcon } from '@phosphor-icons/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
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

const Step = ({ number, state, title, note, isLast, children }: StepProps) => (
  <li
    aria-current={state === 'current' ? 'step' : undefined}
    className={cn(
      'relative grid grid-cols-[22px_minmax(0,1fr)] gap-2.5 pb-2',
      state === 'todo' && 'opacity-50',
    )}
  >
    {!isLast && (
      <span
        aria-hidden
        className={cn(
          'absolute top-6 bottom-0 left-2.5 w-0.5 rounded-full',
          state === 'done' ? 'bg-accent' : 'bg-line-strong',
        )}
      />
    )}
    <span
      className={cn(
        'grid size-[22px] place-items-center rounded-full border-[1.5px] bg-surface text-xs font-semibold',
        state === 'done' && 'border-accent bg-accent text-on-accent',
        (state === 'busy' || state === 'queued') && 'border-warn text-warn',
        state === 'current' && 'border-accent text-accent-text shadow-ring',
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
    <div className={cn('min-w-0 pt-0.5', state === 'done' && 'text-fg-3')}>
      <b className="font-semibold">{title}</b>
      {note && <span className="ml-2 text-xs text-warn">{note}</span>}
      {children}
    </div>
  </li>
);

type ChecklistFrameProps = { progress: ReactNode; children: ReactNode };

const ChecklistFrame = ({ progress, children }: ChecklistFrameProps) => {
  const { t } = useTranslation('indexes');

  return (
    <section
      aria-labelledby="setup-checklist-title"
      className="max-w-[620px] rounded-panel border border-line bg-surface px-4 pt-3 pb-1 shadow-card"
    >
      <div className="mb-2 flex items-baseline justify-between gap-2.5">
        <h2 id="setup-checklist-title" className="text-base font-semibold">
          {t('checklist.title')}
        </h2>
        <span className="text-xs text-fg-3">{progress}</span>
      </div>
      {children}
    </section>
  );
};

export type SetupChecklistProps = { importStep: ImportStepState };

export const SetupChecklist = ({ importStep }: SetupChecklistProps) => {
  const { t } = useTranslation('indexes');

  return (
    <ChecklistFrame
      progress={t('checklist.progress', { done: importStep === 'done' ? 1 : 0, total: 3 })}
    >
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
            <p className="mt-0.5 text-[13px] text-fg-2">{t('checklist.import-data.description')}</p>
          )}
        </Step>
        <Step
          number={2}
          state={importStep === 'done' ? 'current' : 'todo'}
          title={t('checklist.search-page.title')}
        >
          {importStep === 'done' && (
            <p className="mt-0.5 text-[13px] text-fg-2">{t('checklist.search-page.description')}</p>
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
    className="max-w-[620px] rounded-panel border border-line bg-surface px-4 pt-3 pb-1 shadow-card"
  >
    <div className="mb-2 flex items-baseline justify-between gap-2.5">
      <span className="text-base">
        <Skeleton isText className="w-36" />
      </span>
      <span className="text-xs">
        <Skeleton isText className="w-16" />
      </span>
    </div>
    <ul>
      {SKELETON_STEPS.map((step) => (
        <li key={step.title} className="grid grid-cols-[22px_minmax(0,1fr)] gap-2.5 pb-2">
          <Skeleton className="size-[22px] rounded-full" />
          <div className="min-w-0 pt-0.5">
            <Skeleton isText className={step.title} />
            {step.note && (
              <p className="mt-0.5 text-[13px]">
                <Skeleton isText className={`${step.note} max-w-full`} />
              </p>
            )}
          </div>
        </li>
      ))}
    </ul>
  </div>
);
