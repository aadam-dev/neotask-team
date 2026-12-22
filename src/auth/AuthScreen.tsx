import {useRef, useState, type FormEvent} from 'react';
import type {SupabaseClient} from '@supabase/supabase-js';
import {ArrowRight, CircleAlert, MailCheck} from 'lucide-react';
import {Button} from '../ui/Button';
import {Field} from '../ui/Field';
import {LogoMark} from '../ui/Logo';
import {authError, validateAuth, type AuthErrors} from '../model';

type Mode = 'signin' | 'signup';

export function Auth({client}: {client: SupabaseClient}) {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [errors, setErrors] = useState<AuthErrors>({});
  const [failure, setFailure] = useState('');
  const [sentTo, setSentTo] = useState('');
  const [busy, setBusy] = useState(false);
  const form = useRef<HTMLFormElement>(null);
  const signup = mode === 'signup';
  const firstError = (['email', 'password', 'confirm'] as const).find(k => errors[k]);

  function switchMode(next: Mode) {
    setMode(next); setErrors({}); setFailure(''); setConfirm('');
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    setFailure('');
    const found = validateAuth({email, password, confirm}, signup);
    setErrors(found);
    const firstInvalid = (['email', 'password', 'confirm'] as const).find(k => found[k]);
    if (firstInvalid) { form.current?.querySelector<HTMLInputElement>(`#auth-${firstInvalid}`)?.focus(); return; }

    setBusy(true);
    try {
      const credentials = {email: email.trim(), password};
      if (signup) {
        const {data, error} = await client.auth.signUp(credentials);
        if (error) throw error;
        // With email confirmation on, Supabase answers an existing address with a user that has no identities.
        if (data.user && data.user.identities?.length === 0) throw {code: 'user_already_exists', message: 'already exists'};
        if (!data.session) setSentTo(credentials.email);
      } else {
        const {error} = await client.auth.signInWithPassword(credentials);
        if (error) throw error;
      }
    } catch (err) {
      setFailure(authError(err as {message: string; code?: string; status?: number}));
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-canvas px-5 py-10">
      <div className="w-full max-w-[400px] animate-rise">
        <div className="mb-8 flex flex-col items-center text-center">
          <LogoMark className="size-14" />
          <h1 className="mt-5 font-display text-[28px] font-semibold tracking-[-0.025em]">
            {sentTo ? 'Check your inbox' : signup ? 'Create your account' : 'Sign in to NeoTask'}
          </h1>
          <p className="mt-1.5 text-[15px] text-secondary">
            {sentTo ? 'One last step before you start.' : signup ? 'Your lists, private and on every device.' : 'A calm place for everything you need to do.'}
          </p>
        </div>

        <div className="rounded-[20px] bg-surface p-6 shadow-card sm:p-7">
          {sentTo ? (
            <div className="text-center" role="status">
              <div className="mx-auto grid size-12 place-items-center rounded-full bg-tint/10 text-tint"><MailCheck className="size-6" aria-hidden /></div>
              <p className="mt-4 text-[15px] leading-relaxed text-secondary">
                We sent a confirmation link to <span className="font-semibold text-label">{sentTo}</span>. Open it to activate your account, then sign in here.
              </p>
              <Button variant="secondary" size="lg" className="mt-6 w-full" onClick={() => { setSentTo(''); switchMode('signin'); }}>Back to sign in</Button>
            </div>
          ) : (
            <form ref={form} noValidate onSubmit={submit} className="space-y-4">
              <Field
                id="auth-email" label="Email address" type="email" autoComplete="email" inputMode="email" autoCapitalize="none" spellCheck={false}
                placeholder="name@example.com" value={email} error={errors.email} announce={firstError === 'email'}
                onChange={e => { setEmail(e.target.value); if (errors.email) setErrors({...errors, email: undefined}); }}
              />
              <Field
                id="auth-password" label="Password" password autoComplete={signup ? 'new-password' : 'current-password'}
                placeholder={signup ? 'At least 8 characters' : 'Your password'} value={password} error={errors.password} announce={firstError === 'password'}
                hint={signup ? 'Use 8 or more characters.' : undefined}
                onChange={e => { setPassword(e.target.value); if (errors.password) setErrors({...errors, password: undefined}); }}
              />
              {signup ? (
                <Field
                  id="auth-confirm" label="Confirm password" password autoComplete="new-password" placeholder="Type it again"
                  value={confirm} error={errors.confirm} announce={firstError === 'confirm'}
                  onChange={e => { setConfirm(e.target.value); if (errors.confirm) setErrors({...errors, confirm: undefined}); }}
                />
              ) : null}

              {failure ? (
                <div role="alert" className="flex items-start gap-2.5 rounded-xl bg-danger/10 px-3.5 py-3 text-[14px] text-danger">
                  <CircleAlert className="mt-px size-[18px] shrink-0" aria-hidden />
                  <span>{failure}</span>
                </div>
              ) : null}

              <Button type="submit" size="lg" className="w-full" loading={busy}>
                {busy ? (signup ? 'Creating account…' : 'Signing in…') : signup ? 'Create account' : 'Sign in'}
                {busy ? null : <ArrowRight aria-hidden />}
              </Button>
            </form>
          )}
        </div>

        {sentTo ? null : (
          <p className="mt-6 text-center text-[14px] text-secondary">
            {signup ? 'Already have an account?' : 'New to NeoTask?'}{' '}
            <button type="button" className="font-semibold text-tint hover:underline hover:underline-offset-4" onClick={() => switchMode(signup ? 'signin' : 'signup')}>
              {signup ? 'Sign in' : 'Create account'}
            </button>
          </p>
        )}
      </div>
    </main>
  );
}
