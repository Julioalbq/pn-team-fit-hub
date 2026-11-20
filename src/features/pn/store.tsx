import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import type { User } from '@supabase/supabase-js';
import type { Json } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import { demoStudents, initialEvents, initialMessages, type CareEvent, type Message } from './demo';
import { type Role, WATER_STEP_ML } from './permissions';
interface Profile {id:string;display_name:string;avatar_url:string|null;goal:string;preferences:Json;}
interface Student {id:string;name:string;goal:string;frequency:string;diet:number;status:string;avatar:string;}
interface Store {
 user:User|null; profile:Profile|null; roles:Role[]; demo:boolean; demoRole:Role; loading:boolean;
 students:Student[]; events:CareEvent[]; messages:Message[]; water:number; sets:number; workoutStarted:boolean;
 changeDemoRole:(role:Role)=>void; refresh:()=>Promise<void>; addWater:()=>Promise<void>;
 record:(kind:string,content:Record<string,unknown>)=>Promise<void>; send:(body:string,channel:string,studentId?:string,file?:File)=>Promise<void>;
 resolve:(id:string,response:string,status?:string)=>Promise<void>; signOut:()=>Promise<void>; startWorkout:()=>void; finishSet:(exercise:string,weight:number,reps:number)=>Promise<void>;
}
const Context=createContext<Store|null>(null);
export function PNProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<User|null>(null); const [profile,setProfile]=useState<Profile|null>(null); const [roles,setRoles]=useState<Role[]>([]); const [demoRole,setDemoRole]=useState<Role>('student'); const [loading,setLoading]=useState(true);
 const [students,setStudents]=useState<Student[]>(demoStudents); const [events,setEvents]=useState<CareEvent[]>(initialEvents); const [messages,setMessages]=useState<Message[]>(initialMessages); const [water,setWater]=useState(1800); const [sets,setSets]=useState(1); const [workoutStarted,setWorkoutStarted]=useState(false);
 const qc=useQueryClient(); const router=useRouter();
 const load=useCallback(async(current:User|null)=>{
  setUser(current);
  if(!current){setProfile(null);setRoles([]);setStudents(demoStudents);setEvents(initialEvents);setMessages(initialMessages);setWater(1800);setLoading(false);return;}
  const [p,r,e,m,ps]=await Promise.all([supabase.from('profiles').select('*').eq('id',current.id).single(),supabase.from('user_roles').select('role').eq('user_id',current.id),supabase.from('care_events').select('*').order('created_at'),supabase.from('team_messages').select('*').order('created_at'),supabase.from('profiles').select('*').neq('id',current.id)]);
  if(p.error||r.error)toast.error('Não foi possível carregar seu perfil. Tente novamente.');
  setProfile(p.data);setRoles((r.data??[]).map(x=>x.role));setEvents((e.data??[]).map(x=>({...x,content:(x.content??{}) as Record<string,unknown>})));setMessages(m.data??[]);
  setStudents((ps.data??[]).map(x=>({id:x.id,name:x.display_name,goal:x.goal,frequency:'—',diet:0,status:'—',avatar:x.avatar_url??''})));
  const today=new Date().toISOString().slice(0,10);setWater((e.data??[]).filter(x=>x.kind==='water'&&x.student_id===current.id&&x.created_at.startsWith(today)).reduce((sum,x)=>sum+Number((x.content as Record<string,unknown>)['ml']??0),0));setLoading(false);
 },[]);
 useEffect(()=>{supabase.auth.getUser().then(({data})=>load(data.user));const {data}=supabase.auth.onAuthStateChange((event,session)=>{if(!['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event))return;setTimeout(()=>{void load(session?.user??null);void router.invalidate();if(event!=='SIGNED_OUT')void qc.invalidateQueries();},0);});return()=>data.subscription.unsubscribe();},[load,qc,router]);
 useEffect(()=>{if(!user)return;const timer=setInterval(()=>void load(user),12000);return()=>clearInterval(timer);},[user,load]);
 const refresh=async()=>{await load(user);};
 const record=async(kind:string,content:Record<string,unknown>)=>{if(user){const {error}=await supabase.from('care_events').insert({student_id:user.id,kind,content:content as Json});if(error)throw new Error('Não foi possível salvar o registro.');await refresh();}else setEvents(prev=>[...prev,{id:crypto.randomUUID(),student_id:'julio',kind,content,status:'pending',response:null,created_at:new Date().toISOString()}]);};
 const send=async(body:string,channel:string,studentId?:string,file?:File)=>{const id=studentId??user?.id??'julio';let path:string|null=null;if(file){if(user){path=`${id}/${user.id}/${crypto.randomUUID()}.${file.name.split('.').pop()}`;const {error}=await supabase.storage.from('team-media').upload(path,file);if(error)throw new Error('Não foi possível enviar o arquivo.');}else path=URL.createObjectURL(file);}if(user){const{error}=await supabase.from('team_messages').insert({student_id:id,channel,body,media_path:path,media_type:file?.type.startsWith('video')?'video':file?'image':null});if(error)throw new Error('Mensagem não enviada.');await refresh();}else setMessages(prev=>[...prev,{id:crypto.randomUUID(),student_id:id,sender_id:demoRole==='student'?'julio':demoRole,channel,body,media_path:path,media_type:file?.type.startsWith('video')?'video':file?'image':null,created_at:new Date().toISOString()}]);};
 const resolve=async(id:string,response:string,status='resolved')=>{if(user){const{error}=await supabase.from('care_events').update({response,status,resolved_by:user.id}).eq('id',id).select().single();if(error)throw new Error('Você não tem permissão para esta ação.');await refresh();}else{const event=events.find(x=>x.id===id);if(!event)return;setEvents(prev=>prev.map(x=>x.id===id?{...x,response,status}:x));await send(response,event.kind==='pain'?'personal':'nutritionist',event.student_id);}};
 const signOut=async()=>{await qc.cancelQueries();qc.clear();await supabase.auth.signOut();await router.navigate({to:'/auth',replace:true});};
 const addWater=async()=>{await record('water',{ml:WATER_STEP_ML});if(!user)setWater(x=>x+WATER_STEP_ML);toast.success('+250ml registrados');};
 const finishSet=async(exercise:string,weight:number,reps:number)=>{await record('set',{exercise,weight,reps});setSets(x=>x+1);};
 return <Context.Provider value={{user,profile,roles:user?roles:[demoRole],demo:!user,demoRole,loading,students,events,messages,water,sets,workoutStarted,changeDemoRole:setDemoRole,refresh,addWater,record,send,resolve,signOut,startWorkout:()=>setWorkoutStarted(true),finishSet}}>{children}</Context.Provider>;
}
export function usePN(){const value=useContext(Context);if(!value)throw new Error('PNProvider missing');return value;}
