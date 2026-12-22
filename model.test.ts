import {describe,it,expect} from 'vitest';
import {authError,cleanText,openCount,visibleTasks,type Task} from '../src/model';
const tasks:Task[]=[{id:'a',list_id:'1',text:'Open',done:false,created_at:''},{id:'b',list_id:'1',text:'Done',done:true,created_at:''}];
describe('Task display',()=>{
 it('counts open tasks, not finished ones',()=>expect(openCount(tasks)).toBe(1));
 it('counts empty list',()=>expect(openCount([])).toBe(0));
 it('filters open, done and all',()=>{expect(visibleTasks(tasks,'open')).toEqual([tasks[0]]);expect(visibleTasks(tasks,'done')).toEqual([tasks[1]]);expect(visibleTasks(tasks,'all')).toEqual(tasks)});
});
describe('Validation',()=>{
 it('trims input',()=>expect(cleanText('  groceries  ',100,'List')).toBe('groceries'));
 it('rejects blanks',()=>expect(()=>cleanText('  ',100,'List')).toThrow('cannot be empty'));
 it('rejects overlong inputs',()=>expect(()=>cleanText('abcd',3,'Task')).toThrow('3 characters'));
 it('allows max length',()=>expect(cleanText('abc',3,'Task')).toBe('abc'));
});
describe('Auth messages',()=>{
 it('explains invalid credentials',()=>expect(authError({code:'invalid_credentials',message:'error'})).toMatch(/incorrect/));
 it('explains duplicate account',()=>expect(authError({code:'user_already_exists',message:'error'})).toMatch(/already exists/));
 it('explains confirmation',()=>expect(authError({code:'email_not_confirmed',message:'error'})).toMatch(/Confirm/));
});
