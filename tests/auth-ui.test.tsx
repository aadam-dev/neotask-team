// @vitest-environment jsdom
import {describe,it,expect,vi,afterEach} from 'vitest';
import {render,screen,cleanup} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {SupabaseClient} from '@supabase/supabase-js';
import {Auth} from '../src/App';
afterEach(cleanup);
describe('Authentication UI (mocked Supabase)',()=>{
 it('shows validation errors without calling a backend',async()=>{
  const signInWithPassword=vi.fn();
  render(<Auth client={{auth:{signInWithPassword}} as unknown as SupabaseClient}/>);
  await userEvent.click(screen.getByRole('button',{name:'Sign in'}));
  expect(screen.getByRole('alert').textContent).toMatch(/Enter your email/);expect(signInWithPassword).not.toHaveBeenCalled();
 });
 it('reports wrong credentials returned by the backend',async()=>{
  const signInWithPassword=vi.fn().mockResolvedValue({data:{},error:{code:'invalid_credentials',message:'error'}});
  render(<Auth client={{auth:{signInWithPassword}} as unknown as SupabaseClient}/>);
  await userEvent.type(screen.getByLabelText('Email address'),'user@example.com');
  await userEvent.type(screen.getByLabelText('Password'),'invalid-password');
  await userEvent.click(screen.getByRole('button',{name:'Sign in'}));
  expect((await screen.findByRole('alert')).textContent).toMatch(/incorrect/);
 });
 it('reports duplicate signup if the service exposes it',async()=>{
  const signUp=vi.fn().mockResolvedValue({data:{},error:{code:'user_already_exists',message:'error'}});
  render(<Auth client={{auth:{signUp}} as unknown as SupabaseClient}/>);
  await userEvent.click(screen.getByRole('button',{name:'Create account'}));
  await userEvent.type(screen.getByLabelText('Email address'),'user@example.com');
  await userEvent.type(screen.getByLabelText('Password'),'unique-password');
  await userEvent.click(screen.getByRole('button',{name:'Create account'}));
  expect((await screen.findByRole('alert')).textContent).toMatch(/already exists/);
 });
});
