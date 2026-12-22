export type Task = {id:string;list_id:string;text:string;done:boolean;created_at:string};
export type TaskList = {id:string;user_id:string;name:string;created_at:string;tasks:Task[]};
export type Filter = 'all'|'open'|'done';
export const openCount = (tasks: Task[]) => tasks.filter(t=>!t.done).length;
export const visibleTasks = (tasks:Task[],filter:Filter) => tasks.filter(t=>filter==='all'||(filter==='done'?t.done:!t.done));
export function cleanText(value:string,max:number,label:string){
  const v=value.trim(); if(!v) throw new Error(label+' cannot be empty.'); if(v.length>max) throw new Error(label+' must be '+max+' characters or fewer.'); return v;
}
export function authError(error:{message:string;code?:string}) {
  if(error.code==='invalid_credentials'||/invalid login credentials/i.test(error.message)) return 'Email or password is incorrect.';
  if(error.code==='user_already_exists'||/already registered|already exists/i.test(error.message)) return 'An account already exists. Please sign in.';
  if(error.code==='email_not_confirmed') return 'Confirm your email before signing in.';
  return error.message;
}
