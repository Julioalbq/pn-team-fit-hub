import { WEEK_DAYS, parseMeals, type WeekPlan } from './week';

export type MarketUnit = 'g' | 'ml' | 'un' | string;
export interface MarketItem { key: string; name: string; amount: number; unit: MarketUnit; days: number; }
export interface MarketList { items: MarketItem[]; free: MarketItem[]; days: number; }

const norm = (s: string) => s.trim().replace(/\s+/g, ' ').toLowerCase();
const UNIT_ALIASES: Record<string, [MarketUnit, number]> = {
 g: ['g', 1], gr: ['g', 1], grama: ['g', 1], gramas: ['g', 1], kg: ['g', 1000], mg: ['g', 0.001],
 ml: ['ml', 1], l: ['ml', 1000], litro: ['ml', 1000], litros: ['ml', 1000],
 un: ['un', 1], und: ['un', 1], unid: ['un', 1], unidade: ['un', 1], unidades: ['un', 1],
 fatia: ['fatia', 1], fatias: ['fatia', 1], colher: ['colher', 1], colheres: ['colher', 1],
 scoop: ['scoop', 1], scoops: ['scoop', 1], xícara: ['xícara', 1], xícaras: ['xícara', 1],
};

/** "150g" → 150 g; "1,5kg" → 1500 g; "2 unidades" → 2 un; "à vontade" → null. */
export function parseQuantity(qty: string): { amount: number; unit: MarketUnit } | null {
 const m = qty.trim().toLowerCase().match(/^(\d+(?:[.,]\d+)?)\s*([a-zà-ú]*)\.?$/i);
 if (!m?.[1]) return null;
 const n = Number(m[1].replace(',', '.'));
 const raw = m[2] ?? '';
 const alias = UNIT_ALIASES[raw];
 if (alias) return { amount: n * alias[1], unit: alias[0] };
 return { amount: n, unit: raw ? raw.replace(/s$/, '') : 'un' };
}

/** Adds up every ingredient of the weekly nutrition plan (Monday → Sunday). */
export function buildMarketList(week: WeekPlan): MarketList {
 const items = new Map<string, MarketItem & { seen: Set<string> }>();
 const free = new Map<string, MarketItem & { seen: Set<string> }>();
 let days = 0;
 for (const { key: day } of WEEK_DAYS) {
  const meals = parseMeals(week[day].text);
  if (meals.some(m => m.items.length)) days++;
  for (const meal of meals) for (const it of meal.items) {
   const name = it.name.trim();
   if (!name || /^refei[cç][aã]o livre/i.test(name)) continue;
   const q = parseQuantity(it.qty);
   const target = q ? items : free;
   const key = q ? `${norm(name)}|${q.unit}` : norm(name);
   const cur = target.get(key) ?? { key, name, amount: 0, unit: q?.unit ?? '', days: 0, seen: new Set<string>() };
   cur.amount += q?.amount ?? 0;
   cur.seen.add(day);
   cur.days = cur.seen.size;
   target.set(key, cur);
  }
 }
 const out = (m: typeof items) => [...m.values()].map(({ seen: _s, ...x }) => ({ ...x, amount: Math.round(x.amount * 1000) / 1000 })).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
 return { items: out(items), free: out(free), days };
}

const num = (n: number) => n.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
const PLURAL: Record<string, string> = { un: 'unidades', colher: 'colheres', 'xícara': 'xícaras' };
/** 700 → "700 g"; 1050 → "1,05 kg"; 2800 ml → "2,8 L"; 14 un → "14 unidades". */
export function formatAmount(amount: number, unit: MarketUnit): string {
 if (unit === 'g') return amount >= 1000 ? `${num(amount / 1000)} kg` : `${num(amount)} g`;
 if (unit === 'ml') return amount >= 1000 ? `${num(amount / 1000)} L` : `${num(amount)} ml`;
 if (unit === 'un') return `${num(amount)} ${amount === 1 ? 'unidade' : 'unidades'}`;
 return `${num(amount)} ${amount === 1 ? unit : PLURAL[unit] ?? `${unit}s`}`;
}
