import { useEffect, useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowLeft, Check, Copy, MessageCircle, ShoppingCart, RotateCcw } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { usePN } from './store';
import { Phone, Progress } from './shell';
import { buildMarketList, formatAmount } from './shopping';

export function MarketScreen(){
 const p=usePN();const sid=p.user?.id??'julio';const week=p.weekOf(sid,'nutrition');
 const list=useMemo(()=>buildMarketList(week),[week]);
 const storeKey=`pn-market-${sid}`;const[bought,setBought]=useState<string[]>([]);
 useEffect(()=>{try{setBought(JSON.parse(localStorage.getItem(storeKey)??'[]'));}catch{setBought([]);}},[storeKey]);
 const save=(next:string[])=>{setBought(next);try{localStorage.setItem(storeKey,JSON.stringify(next));}catch{/* storage unavailable */}};
 const toggle=(k:string)=>save(bought.includes(k)?bought.filter(x=>x!==k):[...bought,k]);
 const all=[...list.items,...list.free];const done=all.filter(i=>bought.includes(i.key)).length;
 const copy=async()=>{const text=['Mercado da semana · PN CLUB',...list.items.map(i=>`• ${i.name}: ${formatAmount(i.amount,i.unit)}`),...list.free.map(i=>`• ${i.name}: a gosto`)].join('\n');try{await navigator.clipboard.writeText(text);toast.success('Lista copiada');}catch{toast.error('Não foi possível copiar a lista.');}};
 const Row=({k,name,qty,days}:{k:string;name:string;qty:string;days:number})=>{const on=bought.includes(k);return <button type="button" role="checkbox" aria-checked={on} onClick={()=>toggle(k)} className="w-full flex items-center gap-3 py-3.5 border-b last:border-0 text-left"><span className={`size-6 shrink-0 rounded-full border grid place-items-center ${on?'bg-primary border-primary text-primary-foreground':'border-border'}`}>{on&&<Check className="size-3.5"/>}</span><span className="flex-1 min-w-0"><span className={`block text-sm ${on?'line-through text-muted-foreground':''}`}>{name}</span><span className="block text-[11px] text-muted-foreground mt-0.5">{days===1?'1 dia':`${days} dias`} no cardápio</span></span><span className={`text-sm font-bold tabular-nums ${on?'text-muted-foreground':''}`}>{qty}</span></button>;};
 return <Phone>
  <div className="flex items-center gap-3 mb-5"><Button variant="outline" size="icon" asChild title="Voltar para a dieta"><Link to="/dieta"><ArrowLeft/></Link></Button><div><p className="eyebrow">Dieta da semana</p><h1 className="text-xl font-extrabold mt-1">Mercado</h1></div></div>
  {list.items.length+list.free.length===0?<section className="panel p-6 text-center grid gap-3 place-items-center"><ShoppingCart className="size-7 text-violet-bright"/><h2 className="text-lg font-bold">Lista vazia</h2><p className="text-sm text-muted-foreground">A lista aparece quando sua nutricionista montar o cardápio da semana.</p><Button variant="secondary" asChild><Link to="/chat"><MessageCircle/>Falar com a Nutri</Link></Button></section>:<>
  <section className="panel p-4"><div className="flex items-baseline justify-between"><p className="text-sm"><strong className="font-heading text-2xl font-extrabold">{done}</strong><span className="text-muted-foreground"> de {all.length} itens no carrinho</span></p><span className="text-xs text-muted-foreground">{list.days} {list.days===1?'dia':'dias'} de cardápio</span></div><div className="mt-3"><Progress value={all.length?done/all.length*100:0}/></div><p className="text-xs text-muted-foreground mt-3">Quantidades somadas de segunda a domingo, exatamente como no plano da sua Nutri.</p></section>
  {list.items.length>0&&<section className="panel px-4 py-1 mt-4">{list.items.map(i=><Row key={i.key} k={i.key} name={i.name} qty={formatAmount(i.amount,i.unit)} days={i.days}/>)}</section>}
  {list.free.length>0&&<section className="mt-5"><h2 className="eyebrow mb-2">À vontade · compre a gosto</h2><div className="panel px-4 py-1">{list.free.map(i=><Row key={i.key} k={i.key} name={i.name} qty="a gosto" days={i.days}/>)}</div></section>}
  <div className="grid grid-cols-2 gap-2 mt-5"><Button variant="secondary" onClick={copy}><Copy/>Copiar lista</Button><Button variant="ghost" disabled={!done} onClick={()=>save([])}><RotateCcw/>Limpar marcações</Button></div>
  </>}
 </Phone>;
}
