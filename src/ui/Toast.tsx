import {createContext, useCallback, useContext, useRef, useState, type ReactNode} from 'react';
import {CircleAlert, CircleCheck} from 'lucide-react';
import {cx} from './cx';

type Toast = {id: number; tone: 'ok' | 'error'; text: string};
const Ctx = createContext<(tone: Toast['tone'], text: string) => void>(() => {});

export const useToast = () => useContext(Ctx);

/** Small status messages at the bottom of the screen, announced politely to screen readers. */
export function ToastProvider({children}: {children: ReactNode}) {
  const [items, setItems] = useState<Toast[]>([]);
  const next = useRef(0);
  const push = useCallback((tone: Toast['tone'], text: string) => {
    const id = ++next.current;
    setItems(list => [...list.slice(-2), {id, tone, text}]);
    setTimeout(() => setItems(list => list.filter(t => t.id !== id)), tone === 'error' ? 6000 : 3200);
  }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 pb-[max(1rem,env(safe-area-inset-bottom))]" role="status" aria-live="polite">
        {items.map(t => (
          <div key={t.id} className="pointer-events-auto flex max-w-[92vw] animate-rise items-center gap-2.5 rounded-full bg-label px-4 py-2.5 text-[14px] font-medium text-canvas shadow-float">
            {t.tone === 'error' ? <CircleAlert className={cx('size-[18px] shrink-0 text-danger')} aria-hidden /> : <CircleCheck className="size-[18px] shrink-0 text-tint" aria-hidden />}
            <span>{t.text}</span>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}
