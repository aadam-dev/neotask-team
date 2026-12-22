import {createClient} from '@supabase/supabase-js';
const {SUPABASE_URL:url,SUPABASE_SERVICE_ROLE_KEY:service,JUDGE_EMAIL:email,JUDGE_PASSWORD:password}=process.env;
if(!url||!service||!email||!password||password.length<12)throw Error('Set project credentials and a dedicated judge email and unique password (12+ characters) in .env.test.');
const admin=createClient(url,service,{auth:{persistSession:false,autoRefreshToken:false}});
const ok=({data,error})=>{if(error)throw error;return data;};
const {user}=ok(await admin.auth.admin.createUser({email,password,email_confirm:true}));
try{
 const list=ok(await admin.from('lists').insert({user_id:user.id,name:'ATF demo tasks'}).select('id').single());
 ok(await admin.from('tasks').insert([{list_id:list.id,text:'Review the warm-up brief',done:true},{list_id:list.id,text:'Create a sample task',done:false},{list_id:list.id,text:'Test the mobile layout',done:false}]));
 console.log('Judge account and sample tasks created:',email,'(password remains in your local .env.test)');
}catch(e){await admin.auth.admin.deleteUser(user.id);throw e;}
