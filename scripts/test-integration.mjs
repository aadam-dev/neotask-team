import {createClient} from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const {SUPABASE_URL:url,SUPABASE_PUBLISHABLE_KEY:key,SUPABASE_SERVICE_ROLE_KEY:service}=process.env;
if(!url||!key||!service)throw Error('Use .env.test with credentials for a disposable Supabase project; see README.');
const opt={auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}};
const admin=createClient(url,service,opt);
const client=()=>createClient(url,key,opt);
const users=[];
const ok=({data,error})=>{if(error)throw error;return data;};
const denied=(r)=>assert.ok(r.error||Array.isArray(r.data)&&r.data.length===0,'Expected denial or no visible rows');
async function newUser(){
 const email='neotask-'+randomUUID()+'@example.com',password='Neo!'+randomUUID();
 const data=ok(await admin.auth.admin.createUser({email,password,email_confirm:true}));users.push(data.user.id);
 const c=client();ok(await c.auth.signInWithPassword({email,password}));return {c,id:data.user.id,email,password};
}
try{
 const a=await newUser(),b=await newUser();
 const list=ok(await a.c.from('lists').insert({name:'First list',user_id:a.id}).select().single());
 const other=ok(await b.c.from('lists').insert({name:'Other list'}).select().single());
 const task=ok(await a.c.from('tasks').insert({list_id:list.id,text:'Review brief'}).select().single());
 assert.equal(task.done,false);
 assert.equal(ok(await a.c.from('lists').update({name:'Renamed'}).eq('id',list.id).select().single()).name,'Renamed');
 assert.equal(ok(await a.c.from('tasks').update({text:'Updated',done:true}).eq('id',task.id).select().single()).done,true);
 assert.equal(ok(await a.c.from('tasks').update({done:false}).eq('id',task.id).select().single()).done,false);
 assert.equal(ok(await a.c.from('tasks').select().eq('id',task.id).single()).text,'Updated');
 const another=client();ok(await another.auth.signInWithPassword({email:a.email,password:a.password}));
 assert.equal(ok(await another.from('lists').select('id,tasks(id)').eq('id',list.id).single()).tasks[0].id,task.id);
 console.log('PASS create/rename list, create/edit/complete/reopen task, cross-session persistence');
 denied(await b.c.from('lists').select().eq('id',list.id));denied(await b.c.from('tasks').select().eq('id',task.id));
 denied(await b.c.from('lists').update({name:'Hacked'}).eq('id',list.id).select());
 denied(await b.c.from('lists').delete().eq('id',list.id).select());
 denied(await b.c.from('tasks').update({text:'Hacked'}).eq('id',task.id).select());
 denied(await b.c.from('tasks').delete().eq('id',task.id).select());
 denied(await b.c.from('tasks').insert({list_id:list.id,text:'Hacked'}).select());
 denied(await b.c.from('lists').insert({user_id:a.id,name:'Hacked'}).select());
 denied(await a.c.from('tasks').update({list_id:other.id}).eq('id',task.id).select());
 denied(await a.c.from('lists').update({user_id:b.id}).eq('id',list.id).select());
 const anon=client();denied(await anon.from('lists').select());denied(await anon.from('tasks').select());
 console.log('PASS anonymous and cross-account read/write isolation, ownership transfer protection');
 assert.equal(ok(await a.c.from('tasks').delete().eq('id',task.id).select()).length,1);
 const child=ok(await a.c.from('tasks').insert({list_id:list.id,text:'Cascade test'}).select().single());
 assert.equal(ok(await a.c.from('lists').delete().eq('id',list.id).select()).length,1);
 assert.equal(ok(await a.c.from('tasks').select().eq('id',child.id)).length,0);
 ok(await a.c.auth.signOut());denied(await a.c.from('lists').select());
 console.log('PASS delete task, cascade list deletion, sign-out');
}finally{
 for(const id of users){const {error}=await admin.auth.admin.deleteUser(id);if(error)console.error('Cleanup needed for test user:',id,error.message);}
}
