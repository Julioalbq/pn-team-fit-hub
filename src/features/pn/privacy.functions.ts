import { createServerFn } from '@tanstack/react-start';
import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';
/** Self-deletion only. The authenticated identity, never an input UUID, selects the account. */
export const deleteMyAccount=createServerFn({method:'POST'}).middleware([requireSupabaseAuth]).inputValidator((v:unknown)=>{if(!v||typeof v!=='object'||(v as Record<string,unknown>)['confirmation']!=='EXCLUIR')throw new Error('Digite EXCLUIR para confirmar.');return {confirmation:'EXCLUIR'};}).handler(async({context})=>{
 const uid=context.userId;
 const {supabaseAdmin:admin}=await import('@/integrations/supabase/client.server');
 // Storage files owned by this student or uploaded by this professional.
 const paths:string[]=[];
 const walk=async(prefix:string)=>{let offset=0;while(true){const{data,error}=await admin.storage.from('team-media').list(prefix,{limit:1000,offset});if(error)throw new Error('Não foi possível remover seus arquivos. Tente novamente.');for(const f of data??[]){const path=prefix?`${prefix}/${f.name}`:f.name;if(f.id){const parts=path.split('/');if(parts[0]===uid||parts[1]===uid)paths.push(path);}else await walk(path);}if((data?.length??0)<1000)break;offset+=1000;}};
 await walk('');
 for(let i=0;i<paths.length;i+=100){const{error}=await admin.storage.from('team-media').remove(paths.slice(i,i+100));if(error)throw new Error('Não foi possível remover seus arquivos.');}
 const results=await Promise.all([
 admin.from('student_teams').update({personal_id:null}).eq('personal_id',uid),
 admin.from('student_teams').update({nutritionist_id:null}).eq('nutritionist_id',uid),
 admin.from('team_invitations').delete().eq('invited_by',uid),
 admin.from('channel_reads').delete().eq('user_id',uid),
 admin.from('team_messages').delete().eq('sender_id',uid),
 admin.from('care_plans').delete().eq('author_id',uid),
 admin.from('care_events').delete().eq('author_id',uid),
 ]);
 if(results.some(r=>r.error))throw new Error('Não foi possível concluir a exclusão. Tente novamente.');
 const{error}=await admin.auth.admin.deleteUser(uid);
 if(error)throw new Error('Não foi possível excluir sua conta. Tente novamente.');
 return {deleted:true};
});
