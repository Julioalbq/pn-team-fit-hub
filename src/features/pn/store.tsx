import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { supabase } from '@/integrations/supabase/client';
import type { User } from '@supabase/supabase-js';
import type { Json } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import { demoStudents, initialEvents, initialMessages, demoWorkoutWeek, demoNutritionWeek, demoSetEvents, demoMealLogs, demoHealth, demoBodyLogs, demoReads, type CareEvent, type Message, type MsgContext } from './demo';
import { normalizeWeek, type PlanKind, type WeekPlan } from './week';
import { type Role, WATER_STEP_ML } from './permissions';
import type { BodyMetrics } from './body';
import type { MealLog, MealStatus, LoggedItem } from './nutrition';
import { weekAdherence } from './nutrition';
import { readGoals, CONSENT_VERSION, type BodyLog, type Consent, type Health } from './health';
import type { ReadLike } from './care';
interface Profile {id:string;display_name:string;avatar_url:string|null;goal:string;preferences:Json;}
interface Plan {id:string;student_id:string;kind:string;title:string;content:Json;updated_at:string;}
interface Student {id:string;name:string;goal:string;frequency:string;diet:number;status:string;avatar:string;}
export type NewBodyLog = Omit<BodyLog,'id'|'student_id'|'created_at'|'photo_path'>;
interface Store {
 user:User|null; profile:Profile|null; roles:Role[]; demo:boolean; demoRole:Role; loading:boolean;
 students:Student[]; events:CareEvent[]; messages:Message[]; water:number; sets:number; workoutStarted:boolean;
 plans:Plan[]; weekOf:(studentId:string,kind:PlanKind)=>WeekPlan; savePlan:(studentId:string,kind:PlanKind,week:WeekPlan)=>Promise<void>; planUpdatedAt:(studentId:string,kind:PlanKind)=>string;
 metrics:Record<string,BodyMetrics>; saveMetrics:(m:BodyMetrics)=>Promise<void>;
 reads:ReadLike[]; markRead:(studentId:string,channel:string)=>Promise<void>; markSeen:(ids:string[])=>Promise<void>;
 mealLogs:MealLog[]; saveMealLog:(log:{day:string;meal:string;status:MealStatus;reason:string|null;items:LoggedItem[]})=>Promise<void>;
 health:Record<string,Health>; saveHealth:(h:Health)=>Promise<void>;
 bodyLogs:BodyLog[]; addBodyLog:(log:NewBodyLog,photo?:File)=>Promise<void>; removeBodyLog:(id:string)=>Promise<void>;
 consent:Consent|null; acceptConsent:()=>Promise<void>; savePreferences:(patch:Record<string,unknown>)=>Promise<void>;
 changeDemoRole:(role:Role)=>void; refresh:()=>Promise<void>; addWater:()=>Promise<void>;
 record:(kind:string,content:Record<string,unknown>)=>Promise<void>; upload:(studentId:string,file:File,folder?:string)=>Promise<string>;
 send:(body:string,channel:string,studentId?:string,file?:File,context?:MsgContext)=>Promise<void>;
 resolve:(id:string,response:string,status?:string)=>Promise<void>; signOut:()=>Promise<void>; startWorkout:()=>void;
 finishSet:(content:{exercise:string;weight:number;reps:number;set:number;effort:string;session:string;day:string})=>Promise<void>;
}
const demoPlans:Plan[]=demoStudents.flatMap(x=>[{id:`${x.id}-workout`,student_id:x.id,kind:'workout',title:'Plano semanal',content:{days:demoWorkoutWeek} as unknown as Json,updated_at:'2026-11-16T09:00:00Z'},{id:`${x.id}-nutrition`,student_id:x.id,kind:'nutrition',title:'Plano semanal',content:{days:demoNutritionWeek} as unknown as Json,updated_at:'2026-11-16T09:00:00Z'}]);
const demoMetrics:Record<string,BodyMetrics>={julio:{birth_date:'1992-03-14',height_cm:178,weight_kg:82.5,updated_at:'2026-11-16T09:00:00Z'},mariana:{birth_date:'1996-07-02',height_cm:165,weight_kg:68,updated_at:'2026-11-18T09:00:00Z'},pedro:{birth_date:'1989-01-20',height_cm:182,weight_kg:91.4,updated_at:'2026-11-10T09:00:00Z'},renata:{birth_date:'1994-09-08',height_cm:170,weight_kg:64.2,updated_at:'2026-11-19T09:00:00Z'}};
const demoEvents=[...demoSetEvents,...initialEvents];
const demoConsent:Consent={version:CONSENT_VERSION,accepted_at:'2026-11-10T09:00:00Z'};
const asContext=(v:unknown):MsgContext|null=>v&&typeof v==='object'&&typeof (v as Record<string,unknown>)['name']==='string'?v as MsgContext:null;
const num=(v:unknown)=>v===null||v===undefined?null:Number(v);
const fileExt=(f:File)=>(f.name.includes('.')?f.name.split('.').pop():f.type.split('/')[1]?.split(';')[0])??'bin';
const mediaType=(f?:File)=>!f?null:f.type.startsWith('video')?'video':f.type.startsWith('audio')?'audio':'image';
const Context=createContext<Store|null>(null);
export function PNProvider({children}:{children:ReactNode}) {
 const [user,setUser]=useState<User|null>(null); const [profile,setProfile]=useState<Profile|null>(null); const [roles,setRoles]=useState<Role[]>([]); const [demoRole,setDemoRole]=useState<Role>('student'); const [loading,setLoading]=useState(true);
 const [students,setStudents]=useState<Student[]>(demoStudents); const [events,setEvents]=useState<CareEvent[]>(demoEvents); const [messages,setMessages]=useState<Message[]>(initialMessages); const [water,setWater]=useState(1800); const [sets,setSets]=useState(1); const [workoutStarted,setWorkoutStarted]=useState(false); const [plans,setPlans]=useState<Plan[]>(demoPlans); const [metrics,setMetrics]=useState<Record<string,BodyMetrics>>(demoMetrics);
 const [reads,setReads]=useState<ReadLike[]>(demoReads); const [mealLogs,setMealLogs]=useState<MealLog[]>(demoMealLogs); const [health,setHealth]=useState<Record<string,Health>>(demoHealth); const [bodyLogs,setBodyLogs]=useState<BodyLog[]>(demoBodyLogs); const [consent,setConsent]=useState<Consent|null>(demoConsent);
 const qc=useQueryClient(); const router=useRouter();
 const load=useCallback(async(current:User|null)=>{
  setUser(current);
  if(!current){setProfile(null);setRoles([]);setStudents(demoStudents);setEvents(demoEvents);setMessages(initialMessages);setWater(1800);setPlans(demoPlans);setMetrics(demoMetrics);setReads(demoReads);setMealLogs(demoMealLogs);setHealth(demoHealth);setBodyLogs(demoBodyLogs);setConsent(demoConsent);setLoading(false);return;}
  const since=new Date(Date.now()-21*86400000).toISOString().slice(0,10);
  const [p,r,e,m,ps,pl,bm,rd,ml,hl,bl,cs]=await Promise.all([
   supabase.from('profiles').select('*').eq('id',current.id).single(),
   supabase.from('user_roles').select('role').eq('user_id',current.id),
   supabase.from('care_events').select('*').order('created_at'),
   supabase.from('team_messages').select('*').order('created_at'),
   supabase.from('profiles').select('*').neq('id',current.id),
   supabase.from('care_plans').select('*').order('updated_at',{ascending:false}),
   supabase.from('student_metrics').select('*'),
   supabase.from('channel_reads').select('*'),
   supabase.from('meal_logs').select('*').gte('day',since),
   supabase.from('student_health').select('*'),
   supabase.from('body_logs').select('*').order('logged_on'),
   supabase.from('privacy_consents').select('*').eq('user_id',current.id).maybeSingle(),
  ]);
  if(p.error||r.error)toast.error('Não foi possível carregar seu perfil. Tente novamente.');
  const logs:MealLog[]=(ml.data??[]).map(x=>({id:x.id,student_id:x.student_id,day:x.day,meal:x.meal,status:x.status as MealStatus,reason:x.reason,items:(Array.isArray(x.items)?x.items:[]) as unknown as LoggedItem[],updated_at:x.updated_at}));
  const planRows=pl.data??[];
  setMetrics(Object.fromEntries((bm.data??[]).map(x=>[x.student_id,{birth_date:x.birth_date,height_cm:Number(x.height_cm),weight_kg:Number(x.weight_kg),updated_at:x.updated_at}])));
  setProfile(p.data);setRoles((r.data??[]).map(x=>x.role));setEvents((e.data??[]).map(x=>({...x,content:(x.content??{}) as Record<string,unknown>})));setMessages((m.data??[]).map(x=>({...x,context:asContext(x.context)})));setPlans(planRows);
  setReads(rd.data??[]);setMealLogs(logs);setConsent(cs.data?{version:cs.data.version,accepted_at:cs.data.accepted_at}:null);
  setHealth(Object.fromEntries((hl.data??[]).map(x=>[x.student_id,{injuries:x.injuries,restrictions:x.restrictions,routine:x.routine,goals:readGoals(x.goals),updated_at:x.updated_at}])));
  setBodyLogs((bl.data??[]).map(x=>({...x,weight_kg:num(x.weight_kg),waist_cm:num(x.waist_cm),hip_cm:num(x.hip_cm),chest_cm:num(x.chest_cm),arm_cm:num(x.arm_cm),thigh_cm:num(x.thigh_cm)})));
  const now=new Date();
  setStudents((ps.data??[]).map(x=>{const plan=planRows.find(y=>y.student_id===x.id&&y.kind==='nutrition');return {id:x.id,name:x.display_name,goal:x.goal,frequency:'—',diet:plan?weekAdherence(normalizeWeek(plan.content,plan.title),now,logs.filter(l=>l.student_id===x.id)).average??0:0,status:'—',avatar:x.avatar_url??''};}));
  const today=now.toISOString().slice(0,10);setWater((e.data??[]).filter(x=>x.kind==='water'&&x.student_id===current.id&&x.created_at.startsWith(today)).reduce((sum,x)=>sum+Number((x.content as Record<string,unknown>)['ml']??0),0));setLoading(false);
 },[]);
 useEffect(()=>{supabase.auth.getUser().then(({data})=>load(data.user));const {data}=supabase.auth.onAuthStateChange((event,session)=>{if(!['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event))return;setTimeout(()=>{void load(session?.user??null);void router.invalidate();if(event!=='SIGNED_OUT')void qc.invalidateQueries();},0);});return()=>data.subscription.unsubscribe();},[load,qc,router]);
 useEffect(()=>{if(!user)return;const timer=setInterval(()=>void load(user),12000);return()=>clearInterval(timer);},[user,load]);
 const refresh=async()=>{await load(user);};
 const demoSender=demoRole==='student'?'julio':demoRole;
 const record=async(kind:string,content:Record<string,unknown>)=>{if(user){const {error}=await supabase.from('care_events').insert({student_id:user.id,kind,content:content as Json});if(error)throw new Error('Não foi possível salvar o registro.');await refresh();}else setEvents(prev=>[...prev,{id:crypto.randomUUID(),student_id:'julio',kind,content,status:'pending',response:null,created_at:new Date().toISOString(),seen_at:null,resolved_at:null}]);};
 const upload=async(studentId:string,file:File,folder='')=>{if(!user)return URL.createObjectURL(file);const path=`${studentId}/${user.id}/${folder?`${folder}/`:''}${crypto.randomUUID()}.${fileExt(file)}`;const {error}=await supabase.storage.from('team-media').upload(path,file,{contentType:file.type||undefined});if(error)throw new Error('Não foi possível enviar o arquivo.');return path;};
 const send=async(body:string,channel:string,studentId?:string,file?:File,context?:MsgContext)=>{const id=studentId??user?.id??'julio';const path=file?await upload(id,file):null;const row={student_id:id,channel,body,media_path:path,media_type:mediaType(file),context:(context??null) as Json};if(user){const{error}=await supabase.from('team_messages').insert(row);if(error)throw new Error('Mensagem não enviada.');await refresh();}else setMessages(prev=>[...prev,{...row,context:context??null,id:crypto.randomUUID(),sender_id:demoSender,created_at:new Date().toISOString()}]);};
 const resolve=async(id:string,response:string,status='resolved')=>{if(user){const{error}=await supabase.from('care_events').update({response,status,resolved_by:user.id}).eq('id',id).select().single();if(error)throw new Error('Você não tem permissão para esta ação.');await refresh();}else{const event=events.find(x=>x.id===id);if(!event)return;const now=new Date().toISOString();setEvents(prev=>prev.map(x=>x.id===id?{...x,response,status,resolved_at:now,seen_at:x.seen_at??now}:x));await send(response,event.kind==='pain'?'personal':'nutritionist',event.student_id);}};
 const markRead=async(studentId:string,channel:string)=>{const read_at=new Date().toISOString();const me=user?.id??demoSender;setReads(prev=>[...prev.filter(r=>!(r.student_id===studentId&&r.channel===channel&&r.user_id===me)),{student_id:studentId,channel,user_id:me,read_at}]);if(user)await supabase.from('channel_reads').upsert({student_id:studentId,channel,user_id:user.id,read_at});};
 const markSeen=async(ids:string[])=>{const now=new Date().toISOString();setEvents(prev=>prev.map(x=>ids.includes(x.id)&&!x.seen_at?{...x,seen_at:now}:x));if(user)await Promise.all(ids.map(id=>supabase.rpc('mark_event_seen',{_id:id})));};
 const saveMealLog:Store['saveMealLog']=async log=>{const sid=user?.id??'julio';const updated_at=new Date().toISOString();setMealLogs(prev=>[...prev.filter(x=>!(x.student_id===sid&&x.day===log.day&&x.meal===log.meal)),{...log,student_id:sid,updated_at}]);if(user){const{error}=await supabase.from('meal_logs').upsert({student_id:user.id,day:log.day,meal:log.meal,status:log.status,reason:log.reason,items:log.items as unknown as Json,updated_at},{onConflict:'student_id,day,meal'});if(error){await refresh();throw new Error('Não foi possível salvar a refeição.');}}};
 const saveHealth=async(h:Health)=>{const row={injuries:h.injuries,restrictions:h.restrictions,routine:h.routine,goals:h.goals as unknown as Json,updated_at:new Date().toISOString()};if(user){const{error}=await supabase.from('student_health').upsert({student_id:user.id,...row});if(error)throw new Error('Não foi possível salvar.');await refresh();}else setHealth(prev=>({...prev,julio:{...h,updated_at:row.updated_at}}));};
 const addBodyLog=async(log:NewBodyLog,photo?:File)=>{const sid=user?.id??'julio';const photo_path=photo?await upload(sid,photo,'evolucao'):null;if(user){const{error}=await supabase.from('body_logs').insert({...log,student_id:user.id,photo_path});if(error)throw new Error('Não foi possível salvar o registro.');if(log.weight_kg&&metrics[user.id]){const cur=metrics[user.id];if(cur)await supabase.from('student_metrics').update({weight_kg:log.weight_kg,updated_at:new Date().toISOString()}).eq('student_id',user.id);}await refresh();}else{setBodyLogs(prev=>[...prev,{...log,id:crypto.randomUUID(),student_id:sid,photo_path,created_at:new Date().toISOString()}].sort((a,b)=>a.logged_on.localeCompare(b.logged_on)));const cur=metrics['julio'];if(log.weight_kg&&cur)setMetrics(prev=>({...prev,julio:{...cur,weight_kg:log.weight_kg??cur.weight_kg,updated_at:new Date().toISOString()}}));}};
 const removeBodyLog=async(id:string)=>{if(user){const{error}=await supabase.from('body_logs').delete().eq('id',id);if(error)throw new Error('Não foi possível remover.');await refresh();}else setBodyLogs(prev=>prev.filter(x=>x.id!==id));};
 const acceptConsent=async()=>{const c={version:CONSENT_VERSION,accepted_at:new Date().toISOString()};if(user){const{error}=await supabase.from('privacy_consents').upsert({user_id:user.id,...c});if(error)throw new Error('Não foi possível registrar seu consentimento.');}setConsent(c);};
 const savePreferences=async(patch:Record<string,unknown>)=>{const base=(profile?.preferences&&typeof profile.preferences==='object'&&!Array.isArray(profile.preferences)?profile.preferences:{}) as Record<string,Json>;const preferences={...base,...patch} as Json;if(user){const{error}=await supabase.from('profiles').update({preferences}).eq('id',user.id);if(error)throw new Error('Não foi possível salvar suas preferências.');}setProfile(prev=>prev?{...prev,preferences}:{id:'julio',display_name:'Júlio Cesar',avatar_url:null,goal:'Hipertrofia',preferences});};
 const latest=(studentId:string,kind:PlanKind)=>plans.filter(x=>x.student_id===studentId&&x.kind===kind).sort((a,b)=>b.updated_at.localeCompare(a.updated_at))[0];
 const weekOf=(studentId:string,kind:PlanKind)=>{const x=latest(studentId,kind);return normalizeWeek(x?.content,x?.title);};
 const planUpdatedAt=(studentId:string,kind:PlanKind)=>latest(studentId,kind)?.updated_at??'';
 const savePlan=async(studentId:string,kind:PlanKind,week:WeekPlan)=>{const content={days:week} as unknown as Json;const title='Plano semanal';const current=latest(studentId,kind);const updated_at=new Date().toISOString();if(user){const{error}=current?await supabase.from('care_plans').update({content,title,updated_at}).eq('id',current.id).select().single():await supabase.from('care_plans').insert({student_id:studentId,kind,title,content}).select().single();if(error)throw new Error('Você não tem permissão para editar este plano.');await refresh();}else setPlans(prev=>[{id:crypto.randomUUID(),student_id:studentId,kind,title,content,updated_at},...prev.filter(x=>!(x.student_id===studentId&&x.kind===kind))]);};
 const saveMetrics=async(m:BodyMetrics)=>{const row={birth_date:m.birth_date,height_cm:m.height_cm,weight_kg:m.weight_kg};if(user){const{error}=await supabase.from('student_metrics').upsert({student_id:user.id,...row}).select().single();if(error)throw new Error('Não foi possível salvar seus dados.');await refresh();}else setMetrics(prev=>({...prev,julio:{...row,updated_at:new Date().toISOString()}}));};
 const signOut=async()=>{await qc.cancelQueries();qc.clear();await supabase.auth.signOut();await router.navigate({to:'/auth',replace:true});};
 const addWater=async()=>{await record('water',{ml:WATER_STEP_ML});if(!user)setWater(x=>x+WATER_STEP_ML);toast.success('+250ml registrados');};
 const finishSet:Store['finishSet']=async content=>{await record('set',content);setSets(x=>x+1);};
 return <Context.Provider value={{user,profile,roles:user?roles:[demoRole],demo:!user,demoRole,loading,students,events,messages,water,plans,weekOf,savePlan,metrics,saveMetrics,planUpdatedAt,sets,workoutStarted,reads,markRead,markSeen,mealLogs,saveMealLog,health,saveHealth,bodyLogs,addBodyLog,removeBodyLog,consent,acceptConsent,savePreferences,changeDemoRole:setDemoRole,refresh,addWater,record,upload,send,resolve,signOut,startWorkout:()=>setWorkoutStarted(true),finishSet}}>{children}</Context.Provider>;
}
export function usePN(){const value=useContext(Context);if(!value)throw new Error('PNProvider missing');return value;}
