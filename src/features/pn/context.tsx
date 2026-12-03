import { Link } from '@tanstack/react-router';
import { ArrowUpRight, Dumbbell, Utensils } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { MsgContext } from './demo';
export function ContextLink({context}:{context:MsgContext}){return <Button variant="link" className="!h-auto !p-0 text-xs whitespace-normal text-left justify-start mb-2" asChild><Link to={context.type==='meal'?'/dieta':'/treino'} hash={encodeURIComponent(JSON.stringify(context))}>{context.type==='meal'?<Utensils className="!size-3"/>:<Dumbbell className="!size-3"/>}{context.name}{context.set?` · Série ${context.set}`:''}<ArrowUpRight className="!size-3 shrink-0"/></Link></Button>;}
export function readContextHash(hash:string):MsgContext|null{try{const c=JSON.parse(decodeURIComponent(hash.replace(/^#/,''))) as Record<string,unknown>;if((c['type']==='exercise'||c['type']==='meal'||c['type']==='pain')&&typeof c['name']==='string')return c as unknown as MsgContext;}catch{}return null;}
