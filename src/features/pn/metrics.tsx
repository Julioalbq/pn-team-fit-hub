import { useEffect, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Save, Scale, Ruler, Cake, ArrowUpRight } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { usePN } from './store';
import { useNow } from './shell';
import { ageFrom, formatAge, formatHeight, formatWeight, parseNumber, validateMetrics, type BodyMetrics } from './body';

export const isStudentOnly = (roles: string[]) => roles.includes('student') && !roles.some(r => r !== 'student');

/** Student form: date of birth, height and weight, shared with their personal and nutritionist. */
export function MetricsForm(){
 const p=usePN();const now=useNow();const sid=p.user?.id??'julio';const current=p.metrics[sid];
 const[birth,setBirth]=useState('');const[height,setHeight]=useState('');const[weight,setWeight]=useState('');const[busy,setBusy]=useState(false);
 useEffect(()=>{setBirth(current?.birth_date??'');setHeight(current?String(current.height_cm).replace('.',','):'');setWeight(current?String(current.weight_kg).replace('.',','):'');},[current?.birth_date,current?.height_cm,current?.weight_kg]);
 const age=birth&&now?ageFrom(birth,now):NaN;
 return <form id="medidas" className="panel p-4 grid gap-4 mt-6 scroll-mt-6" onSubmit={async e=>{e.preventDefault();const m={birth_date:birth,height_cm:parseNumber(height),weight_kg:parseNumber(weight)};const err=validateMetrics(m,now??new Date());if(err){toast.error(err);return;}setBusy(true);try{await p.saveMetrics(m);toast.success('Dados enviados ao seu Personal e à sua Nutri');}catch(x){toast.error(x instanceof Error?x.message:'Não foi possível salvar.');}finally{setBusy(false);}}}>
  <div><h2 className="text-base font-bold">Idade, peso e altura</h2><p className="text-xs text-muted-foreground mt-1">Seu Personal e sua Nutri usam estes dados para montar treino e dieta.</p></div>
  <label>Data de nascimento<input type="date" required value={birth} max={now?new Date(now.getFullYear()-10,now.getMonth(),now.getDate()).toISOString().slice(0,10):undefined} onChange={e=>setBirth(e.target.value)}/>{!Number.isNaN(age)&&age>=0&&<span className="text-xs text-secondary-foreground">{formatAge(age)}</span>}</label>
  <div className="grid grid-cols-2 gap-3"><label>Altura (cm)<input inputMode="decimal" required placeholder="178" value={height} onChange={e=>setHeight(e.target.value)}/></label><label>Peso (kg)<input inputMode="decimal" required placeholder="82,5" value={weight} onChange={e=>setWeight(e.target.value)}/></label></div>
  {current?.updated_at&&<p className="text-[11px] text-muted-foreground">Atualizado em {new Date(current.updated_at).toLocaleDateString('pt-BR')}</p>}
  <Button type="submit" disabled={busy}><Save/>{busy?'Salvando…':current?'Atualizar dados':'Salvar e enviar à equipe'}</Button>
 </form>;
}

/** Reminder on the student's home while the details are missing. */
export function MetricsPrompt(){
 const p=usePN();const sid=p.user?.id??'julio';
 if(p.loading||!isStudentOnly(p.roles)||p.metrics[sid])return null;
 return <section className="panel !border-primary/70 p-4 mb-4 flex items-center gap-3"><Scale className="size-6 text-violet-bright shrink-0"/><div className="flex-1"><h2 className="text-sm font-bold">Complete seus dados</h2><p className="text-xs text-muted-foreground mt-1">Informe idade, peso e altura para sua equipe.</p></div><Button size="sm" asChild><Link to="/perfil" hash="medidas">Preencher<ArrowUpRight/></Link></Button></section>;
}

/** Compact view for the personal and the nutritionist. */
export function MetricsSummary({studentId,compact=false}:{studentId:string;compact?:boolean}){
 const p=usePN();const now=useNow();const m:BodyMetrics|undefined=p.metrics[studentId];
 if(!m)return <span className="text-xs text-muted-foreground">{compact?'—':'Aluno ainda não informou idade, peso e altura.'}</span>;
 const age=now?ageFrom(m.birth_date,now):NaN;
 const items=[{icon:Cake,label:'Idade',value:Number.isNaN(age)?'—':formatAge(age)},{icon:Scale,label:'Peso',value:formatWeight(m.weight_kg)},{icon:Ruler,label:'Altura',value:formatHeight(m.height_cm)}];
 if(compact)return <span className="text-xs whitespace-nowrap">{items.map(x=>x.value).join(' · ')}</span>;
 return <div className="flex flex-wrap gap-2">{items.map(x=><span key={x.label} className="panel !rounded-full px-3 py-1.5 text-xs flex items-center gap-1.5"><x.icon className="size-3.5 text-violet-bright"/><span className="text-muted-foreground">{x.label}</span><strong>{x.value}</strong></span>)}{m.updated_at&&<span className="text-[11px] text-muted-foreground self-center">atualizado em {new Date(m.updated_at).toLocaleDateString('pt-BR')}</span>}</div>;
}
