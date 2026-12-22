import {PGlite} from '@electric-sql/pglite';
import {readFileSync} from 'node:fs';
import {beforeAll,afterAll,describe,it,expect} from 'vitest';
const a='11111111-1111-4111-8111-111111111111',b='22222222-2222-4222-8222-222222222222';
const l1='a1111111-1111-4111-8111-111111111111',l2='a2222222-2222-4222-8222-222222222222',t1='b1111111-1111-4111-8111-111111111111';
let db:PGlite;
async function asUser(id:string){await db.exec("reset role; select set_config('request.jwt.claim.sub','"+id+"',false); set role authenticated;");}
beforeAll(async()=>{
 db=new PGlite();
 await db.exec(`create role anon; create role authenticated; create schema auth;
 create table auth.users(id uuid primary key);
 insert into auth.users values ('${a}'),('${b}');
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated,anon;
 grant execute on function auth.uid() to authenticated,anon;`);
 await db.exec(readFileSync('supabase/migrations/001_neotask.sql','utf8'));
 await asUser(a);await db.exec(`insert into public.lists(id,name) values ('${l1}','A list');insert into public.tasks(id,list_id,text) values ('${t1}','${l1}','A task');`);
 await asUser(b);await db.exec(`insert into public.lists(id,name) values ('${l2}','B list');`);
},30000);
afterAll(async()=>{await db?.close();});
describe('PostgreSQL RLS (local auth.uid shim, actual migration)',()=>{
 it('hides other users lists and child tasks',async()=>{await asUser(b);expect((await db.query('select * from lists')).rows).toHaveLength(1);expect((await db.query('select * from tasks')).rows).toHaveLength(0);});
 it('blocks cross-account updates and deletes',async()=>{await asUser(b);expect((await db.query(`update lists set name='bad' where id='${l1}' returning id`)).rows).toHaveLength(0);expect((await db.query(`delete from tasks where id='${t1}' returning id`)).rows).toHaveLength(0);});
 it('blocks forged ownership and task insertion',async()=>{await asUser(b);await expect(db.exec(`insert into lists(user_id,name) values ('${a}','bad')`)).rejects.toThrow(/row-level security/);await expect(db.exec(`insert into tasks(list_id,text) values ('${l1}','bad')`)).rejects.toThrow(/row-level security/);});
 it('blocks reassignment to a different owner',async()=>{await asUser(a);await expect(db.exec(`update tasks set list_id='${l2}' where id='${t1}'`)).rejects.toThrow(/row-level security/);await expect(db.exec(`update lists set user_id='${b}' where id='${l1}'`)).rejects.toThrow(/row-level security/);});
 it('denies anonymous access',async()=>{await db.exec('reset role; set role anon');await expect(db.query('select * from lists')).rejects.toThrow(/permission denied/);await expect(db.query('select * from tasks')).rejects.toThrow(/permission denied/);});
 it('permits own task updates and list deletion with cascade',async()=>{await asUser(a);expect((await db.query(`update tasks set done=true where id='${t1}' returning done`)).rows).toEqual([{done:true}]);expect((await db.query(`delete from lists where id='${l1}' returning id`)).rows).toHaveLength(1);expect((await db.query('select * from tasks')).rows).toHaveLength(0);});
});
