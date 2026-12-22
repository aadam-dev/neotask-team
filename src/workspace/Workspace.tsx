import {useCallback, useEffect, useState, type ReactNode} from 'react';
import type {Session, SupabaseClient} from '@supabase/supabase-js';
import {ChevronDown, CircleAlert, LayoutGrid, LogOut, Plus} from 'lucide-react';
import {Button, IconButton} from '../ui/Button';
import {Dialog} from '../ui/Dialog';
import {LogoMark, Wordmark} from '../ui/Logo';
import {Ring} from '../ui/Progress';
import {Skeleton} from '../ui/Skeleton';
import {cx} from '../ui/cx';
import {openCount, progress, type TaskList} from '../model';
import {useWorkspace, type WorkspaceApi} from './useWorkspace';
import {Overview} from './Overview';
import {ListView} from './ListView';
import {NewListDialog} from './ListDialogs';

/** The selected list lives in the URL (?list=…) so a refresh or the back button keeps your place. */
function useSelectedList() {
  const read = () => new URLSearchParams(window.location.search).get('list') ?? '';
  const [id, setId] = useState(read);
  useEffect(() => {
    const onPop = () => setId(read());
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const select = useCallback((next: string, replace = false) => {
    const url = next ? '?list=' + encodeURIComponent(next) : window.location.pathname;
    if (replace) window.history.replaceState(null, '', url); else window.history.pushState(null, '', url);
    setId(next);
    window.scrollTo({top: 0});
  }, []);
  return [id, select] as const;
}

export function Workspace({client, session}: {client: SupabaseClient; session: Session}) {
  const api = useWorkspace(client, session.user.id);
  const [selectedId, select] = useSelectedList();
  const [creating, setCreating] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const selected = api.lists.find(l => l.id === selectedId);

  // An id that isn't one of this user's lists (mistyped, deleted, or someone else's) falls back to the overview.
  useEffect(() => { if (!api.loading && selectedId && !selected) select('', true); }, [api.loading, selectedId, selected, select]);

  async function signOut() {
    setSigningOut(true);
    window.history.replaceState(null, '', window.location.pathname);
    const {error} = await client.auth.signOut();
    if (error) setSigningOut(false);
  }

  const go = (id: string) => { setMenuOpen(false); select(id); };
  const email = session.user.email ?? '';

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[272px_1fr]">
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-separator bg-canvas/80 backdrop-blur-xl lg:flex" aria-label="Lists">
        <div className="px-5 pb-4 pt-5"><Wordmark /></div>
        <Nav api={api} selectedId={selected?.id ?? ''} onSelect={go} onNewList={() => setCreating(true)} />
        <Account email={email} signingOut={signingOut} onSignOut={signOut} />
      </aside>

      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-separator bg-canvas/85 px-3 backdrop-blur-xl lg:hidden">
          <LogoMark className="size-7 shrink-0" />
          <button
            type="button"
            onClick={() => setMenuOpen(true)}
            aria-haspopup="dialog"
            className="flex min-w-0 flex-1 items-center gap-1 rounded-lg px-2 py-1.5 text-left font-semibold hover:bg-fill/10"
          >
            <span className="truncate">{selected ? selected.name : 'Overview'}</span>
            <ChevronDown className="size-4 shrink-0 text-secondary" aria-hidden />
            <span className="sr-only">, switch list</span>
          </button>
          <IconButton label="New list" onClick={() => setCreating(true)}><Plus /></IconButton>
        </header>

        <main id="main">
          {api.loadError ? (
            <div className="mx-auto max-w-[560px] px-4 pt-16 text-center">
              <CircleAlert className="mx-auto size-9 text-danger" aria-hidden />
              <h1 className="mt-4 font-display text-[21px] font-semibold">Couldn’t load your lists</h1>
              <p className="mt-2 text-secondary">{api.loadError}</p>
              <Button className="mt-6" onClick={() => void api.reload()}>Try again</Button>
            </div>
          ) : selected ? (
            <ListView key={selected.id} list={selected} api={api} onDeleted={() => select('', true)} />
          ) : (
            <Overview lists={api.lists} loading={api.loading} onOpen={go} onNewList={() => setCreating(true)} />
          )}
        </main>
      </div>

      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title="Lists">
        <div className="-mx-2">
          <Nav api={api} selectedId={selected?.id ?? ''} onSelect={go} onNewList={() => { setMenuOpen(false); setCreating(true); }} compact />
        </div>
        <div className="-mx-5 -mb-5 mt-4 border-t border-separator sm:-mx-6 sm:-mb-6">
          <Account email={email} signingOut={signingOut} onSignOut={signOut} />
        </div>
      </Dialog>

      <NewListDialog open={creating} api={api} onClose={() => setCreating(false)} onCreated={id => select(id)} />
    </div>
  );
}

function Nav({api, selectedId, onSelect, onNewList, compact}: {
  api: WorkspaceApi; selectedId: string; onSelect: (id: string) => void; onNewList: () => void; compact?: boolean;
}) {
  return (
    <nav className={cx('min-h-0 flex-1 overflow-y-auto', compact ? '' : 'px-3')}>
      <NavItem active={!selectedId} onClick={() => onSelect('')} icon={<span className="grid size-6 place-items-center rounded-md bg-tint/10 text-tint"><LayoutGrid className="size-[15px]" aria-hidden /></span>}>
        Overview
      </NavItem>
      <div className="mb-1 mt-5 flex items-center justify-between pl-3 pr-1">
        <h2 className="text-[12px] font-semibold uppercase tracking-[0.05em] text-tertiary">My lists</h2>
        <IconButton label="New list" onClick={onNewList} className="size-7 [&_svg]:size-4"><Plus /></IconButton>
      </div>
      {api.loading ? (
        <div className="space-y-2 px-3 py-1">{[0, 1, 2].map(i => <Skeleton key={i} className="h-6 w-full" />)}</div>
      ) : api.lists.length === 0 ? (
        <p className="px-3 py-2 text-[13px] text-tertiary">No lists yet.</p>
      ) : (
        <ul className="space-y-px">
          {api.lists.map(l => <li key={l.id}><ListLink list={l} active={l.id === selectedId} onClick={() => onSelect(l.id)} /></li>)}
        </ul>
      )}
    </nav>
  );
}

function ListLink({list, active, onClick}: {list: TaskList; active: boolean; onClick: () => void}) {
  const open = openCount(list.tasks);
  return (
    <NavItem active={active} onClick={onClick} icon={<Ring value={progress(list.tasks)} size={22} stroke={3} />}>
      <span className="min-w-0 flex-1 truncate">{list.name}</span>
      <span className={cx('tabular text-[13px]', active ? 'text-label/70' : 'text-tertiary')} aria-label={`${open} open`}>{open || ''}</span>
    </NavItem>
  );
}

function NavItem({active, onClick, icon, children}: {active: boolean; onClick: () => void; icon: ReactNode; children: ReactNode}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={cx(
        'flex h-10 w-full items-center gap-2.5 rounded-[10px] px-2.5 text-left text-[15px] transition-colors lg:h-9 lg:text-[14px]',
        active ? 'bg-fill/[0.14] font-semibold text-label' : 'text-label/85 hover:bg-fill/[0.08]',
      )}
    >
      {icon}
      {children}
    </button>
  );
}

function Account({email, signingOut, onSignOut}: {email: string; signingOut: boolean; onSignOut: () => void}) {
  return (
    <div className="flex items-center gap-3 border-t border-separator px-4 py-3 lg:px-5">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-fill/[0.16] text-[13px] font-semibold uppercase text-secondary" aria-hidden>{email.slice(0, 1)}</span>
      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium" title={email}>{email}</p>
        <p className="text-[12px] text-tertiary">Signed in</p>
      </div>
      <IconButton label="Sign out" onClick={onSignOut} disabled={signingOut}><LogOut /></IconButton>
    </div>
  );
}
