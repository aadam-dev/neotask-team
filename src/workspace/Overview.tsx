import {ChevronRight, ListPlus, Plus} from 'lucide-react';
import {Button} from '../ui/Button';
import {Ring} from '../ui/Progress';
import {Skeleton} from '../ui/Skeleton';
import {greeting, openCount, progress, type TaskList} from '../model';

const today = () => new Intl.DateTimeFormat(undefined, {weekday: 'long', day: 'numeric', month: 'long'}).format(new Date());

export function Overview({lists, loading, onOpen, onNewList}: {
  lists: TaskList[]; loading: boolean; onOpen: (id: string) => void; onNewList: () => void;
}) {
  const all = lists.flatMap(l => l.tasks);
  const open = openCount(all);
  const done = all.length - open;
  const pct = progress(all);

  return (
    <div className="mx-auto w-full max-w-[880px] px-4 pb-24 pt-6 sm:px-8 sm:pt-10">
      <header className="mb-7 flex items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.05em] text-secondary">{today()}</p>
          <h1 className="mt-1 font-display text-[28px] font-bold tracking-[-0.025em] sm:text-[34px]">{greeting(new Date().getHours())}</h1>
        </div>
        {lists.length ? <Button onClick={onNewList} className="hidden sm:inline-flex"><Plus aria-hidden />New list</Button> : null}
      </header>

      {loading ? (
        <div className="space-y-4" aria-busy="true" aria-label="Loading your lists">
          <Skeleton className="h-36 w-full rounded-card" />
          <Skeleton className="h-56 w-full rounded-card" />
        </div>
      ) : lists.length === 0 ? (
        <section className="rounded-card bg-surface px-6 py-14 text-center shadow-card">
          <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-tint/10 text-tint"><ListPlus className="size-7" aria-hidden /></div>
          <h2 className="mt-5 font-display text-[21px] font-semibold tracking-[-0.015em]">Create your first list</h2>
          <p className="mx-auto mt-2 max-w-sm text-[15px] text-secondary">Lists keep related tasks together. Start with one, like “This week” or “Groceries”.</p>
          <Button size="lg" className="mt-6" onClick={onNewList}><Plus aria-hidden />Create a list</Button>
        </section>
      ) : (
        <>
          <section aria-label="Summary" className="grid gap-4 rounded-card bg-surface p-5 shadow-card sm:grid-cols-[auto_1fr] sm:items-center sm:gap-8 sm:p-6">
            <div className="flex items-center gap-5">
              <Ring value={pct} size={104} stroke={11} label={`${pct}% of all tasks complete`}>
                <span className="tabular font-display text-[24px] font-bold tracking-[-0.02em]">{pct}<span className="text-[15px] text-secondary">%</span></span>
              </Ring>
              <div className="sm:hidden">
                <p className="font-semibold">{all.length ? `${done} of ${all.length} done` : 'No tasks yet'}</p>
                <p className="text-[14px] text-secondary">across {lists.length} {lists.length === 1 ? 'list' : 'lists'}</p>
              </div>
            </div>
            <dl className="grid grid-cols-3 divide-x divide-separator">
              <Stat label="Open" value={open} accent />
              <Stat label="Completed" value={done} />
              <Stat label="Lists" value={lists.length} />
            </dl>
          </section>

          <section className="mt-8" aria-labelledby="lists-heading">
            <div className="mb-2.5 flex items-center justify-between px-1">
              <h2 id="lists-heading" className="text-[13px] font-semibold uppercase tracking-[0.05em] text-secondary">Your lists</h2>
              <div className="flex items-center gap-3 text-[12px] text-secondary" aria-hidden>
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-tint" />Done</span>
                <span className="flex items-center gap-1.5"><span className="size-2 rounded-full bg-fill/30" />Open</span>
              </div>
            </div>
            <ul className="overflow-hidden rounded-card bg-surface shadow-card">
              {lists.map(l => <ListRow key={l.id} list={l} onOpen={() => onOpen(l.id)} />)}
            </ul>
            <Button variant="plain" className="mt-3 sm:hidden" onClick={onNewList}><Plus aria-hidden />New list</Button>
          </section>
        </>
      )}
    </div>
  );
}

function Stat({label, value, accent}: {label: string; value: number; accent?: boolean}) {
  return (
    <div className="px-4 first:pl-0 sm:px-6">
      <dt className="text-[13px] text-secondary">{label}</dt>
      <dd className={'tabular mt-0.5 font-display text-[26px] font-semibold tracking-[-0.02em] ' + (accent ? 'text-tint' : '')}>{value}</dd>
    </div>
  );
}

function ListRow({list, onOpen}: {list: TaskList; onOpen: () => void}) {
  const total = list.tasks.length;
  const open = openCount(list.tasks);
  const done = total - open;
  return (
    <li className="hairline last:shadow-none">
      <button type="button" onClick={onOpen} className="group flex w-full items-center gap-4 px-4 py-3.5 text-left transition-colors hover:bg-fill/[0.06] sm:px-5">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-3">
            <span className="truncate font-semibold">{list.name}</span>
            <span className="tabular shrink-0 text-[13px] text-secondary">
              {total ? <><span className="font-semibold text-label">{open}</span> open</> : 'Empty'}
            </span>
          </div>
          {/* Stacked bar: completed share in the tint colour, open share in grey. */}
          <div
            role="img"
            aria-label={total ? `${done} of ${total} tasks done` : 'No tasks'}
            className="mt-2 flex h-2 w-full gap-[2px] overflow-hidden rounded-full"
          >
            {total ? (
              <>
                {done ? <span className="h-full rounded-full bg-tint transition-[flex-grow] duration-500" style={{flexGrow: done}} /> : null}
                {open ? <span className="h-full rounded-full bg-fill/25 transition-[flex-grow] duration-500" style={{flexGrow: open}} /> : null}
              </>
            ) : <span className="h-full w-full rounded-full bg-fill/10" />}
          </div>
          <p className="tabular mt-1.5 text-[12px] text-tertiary">{total ? `${done} of ${total} done · ${progress(list.tasks)}%` : 'No tasks yet'}</p>
        </div>
        <ChevronRight className="size-[18px] shrink-0 text-tertiary transition-transform group-hover:translate-x-0.5" aria-hidden />
      </button>
    </li>
  );
}
