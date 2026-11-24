import { parseQuantity } from './shopping';
/** Built-in food table (approximate values per 100 g or 100 ml, based on the Brazilian TACO table). */
export type FoodGroup = 'protein' | 'dairy' | 'carb' | 'legume' | 'fruit' | 'fat' | 'veg' | 'dish';
export interface Macros { kcal: number; p: number; c: number; f: number; }
export interface Food { key: string; name: string; match: RegExp; group: FoodGroup; per100: Macros; unitGrams?: number; }
const F = (key: string, name: string, match: RegExp, group: FoodGroup, kcal: number, p: number, c: number, f: number, unitGrams?: number): Food => ({ key, name, match, group, per100: { kcal, p, c, f }, ...(unitGrams ? { unitGrams } : {}) });
// Order matters: more specific names first.
export const FOODS: Food[] = [
 F('sopa', 'Sopa de legumes com frango', /sopa/i, 'dish', 40, 3, 5, 1),
 F('peru', 'Peito de peru', /peru/i, 'protein', 109, 19, 2, 2.5, 15),
 F('whey', 'Whey protein', /whey/i, 'protein', 400, 80, 10, 5, 30),
 F('ovo', 'Ovo', /ovo|omelete/i, 'protein', 143, 13, 0.7, 9.5, 50),
 F('salmao', 'Salmão grelhado', /salm[aã]o/i, 'protein', 211, 20, 0, 14),
 F('atum', 'Atum em água', /atum/i, 'protein', 118, 26, 0, 1),
 F('peixe', 'Peixe grelhado', /peixe|til[aá]pia|merluza|pescada/i, 'protein', 128, 26, 0, 2.7),
 F('frango', 'Frango grelhado', /frango/i, 'protein', 159, 32, 0, 2.5),
 F('patinho', 'Patinho moído', /patinho|carne|bife|alcatra|mo[ií]d[oa]|bovin/i, 'protein', 219, 36, 0, 7.3),
 F('queijo', 'Queijo minas', /queijo|ricota|cottage/i, 'dairy', 264, 17, 3, 20, 30),
 F('iogurte', 'Iogurte natural', /iogurte/i, 'dairy', 51, 4.1, 1.9, 3, 170),
 F('leite', 'Leite', /leite/i, 'dairy', 42, 3.3, 5, 1, 200),
 F('arroz-integral', 'Arroz integral', /arroz integral/i, 'carb', 124, 2.6, 25.8, 1),
 F('arroz', 'Arroz branco', /arroz/i, 'carb', 128, 2.5, 28, 0.2),
 F('batata-doce', 'Batata-doce', /batata[\s-]*doce/i, 'carb', 77, 0.6, 18.4, 0.1),
 F('batata', 'Batata inglesa', /batata/i, 'carb', 52, 1.2, 11.9, 0),
 F('mandioca', 'Mandioca', /mandioca|aipim|macaxeira/i, 'carb', 125, 0.6, 30, 0.3),
 F('quinoa', 'Quinoa', /quinoa/i, 'carb', 120, 4.4, 21.3, 1.9),
 F('macarrao', 'Macarrão', /macarr[aã]o|massa|espaguete/i, 'carb', 157, 5.8, 30.7, 0.9),
 F('tapioca', 'Tapioca', /tapioca/i, 'carb', 240, 0, 60, 0, 50),
 F('pao-integral', 'Pão integral', /p[aã]o integral/i, 'carb', 253, 9.4, 49.9, 3.7, 25),
 F('pao', 'Pão francês', /p[aã]o/i, 'carb', 300, 8, 58.6, 3.1, 50),
 F('aveia', 'Aveia', /aveia/i, 'carb', 394, 13.9, 66.6, 8.5, 15),
 F('feijao', 'Feijão', /feij[aã]o/i, 'legume', 76, 4.8, 13.6, 0.5),
 F('lentilha', 'Lentilha', /lentilha/i, 'legume', 93, 6.3, 16.3, 0.5),
 F('grao-de-bico', 'Grão-de-bico', /gr[aã]o[\s-]*de[\s-]*bico/i, 'legume', 164, 8.9, 27.4, 2.6),
 F('banana', 'Banana', /banana/i, 'fruit', 98, 1.3, 26, 0.1, 70),
 F('mamao', 'Mamão', /mam[aã]o|papaya/i, 'fruit', 40, 0.5, 10.4, 0.1),
 F('maca', 'Maçã', /ma[cç][aã]/i, 'fruit', 56, 0.3, 15.2, 0, 130),
 F('morango', 'Morango', /morango/i, 'fruit', 30, 0.9, 6.8, 0.3),
 F('abacate', 'Abacate', /abacate/i, 'fruit', 96, 1.2, 6, 8.4),
 F('azeite', 'Azeite', /azeite|[oó]leo/i, 'fat', 884, 0, 0, 100, 12),
 F('amendoim', 'Pasta de amendoim', /amendoim/i, 'fat', 588, 25, 20, 50, 15),
 F('castanha', 'Castanhas', /castanha|nozes|am[eê]ndoa/i, 'fat', 643, 14.5, 15, 63.5, 4),
 F('salada', 'Salada de folhas', /salada|alface|r[uú]cula|folhas/i, 'veg', 15, 1.3, 2.5, 0.2),
 F('legumes', 'Legumes', /legume|br[oó]colis|cenoura|abobrinha|vagem|couve/i, 'veg', 30, 1.5, 6, 0.3),
];
export function findFood(name: string): Food | undefined { return FOODS.find(f => f.match.test(name)); }
const DEFAULT_UNIT_GRAMS: Record<string, number> = { colher: 15, fatia: 25, scoop: 30 };
/** Converts an amount in its unit to grams (ml count as grams); null when unknown. */
export function toGrams(food: Food | undefined, amount: number, unit: string): number | null {
 if (unit === 'g' || unit === 'ml') return amount;
 const per = food?.unitGrams ?? DEFAULT_UNIT_GRAMS[unit];
 return per ? amount * per : null;
}
const r1 = (n: number) => Math.round(n * 10) / 10;
export function macrosOf(food: Food, grams: number): Macros {
 const k = grams / 100;
 return { kcal: Math.round(food.per100.kcal * k), p: r1(food.per100.p * k), c: r1(food.per100.c * k), f: r1(food.per100.f * k) };
}
export const ZERO: Macros = { kcal: 0, p: 0, c: 0, f: 0 };
export function addMacros(a: Macros, b: Macros): Macros { return { kcal: a.kcal + b.kcal, p: r1(a.p + b.p), c: r1(a.c + b.c), f: r1(a.f + b.f) }; }

export interface PlannedItem { name: string; qty: string; amount: number | null; unit: string; food?: Food | undefined; macros: Macros | null; }
/** "Frango Grelhado" + "150g" → 248 kcal, 48 g de proteína. "à vontade" or unknown foods → macros null. */
export function planItem(name: string, qty: string): PlannedItem {
 const q = parseQuantity(qty); const food = findFood(name);
 if (!q) return { name, qty, amount: null, unit: '', food, macros: null };
 const grams = food ? toGrams(food, q.amount, q.unit) : null;
 return { name, qty, amount: q.amount, unit: q.unit, food, macros: food && grams !== null ? macrosOf(food, grams) : null };
}
/** Macros for an item with an adjusted amount in the same unit. */
export function itemMacros(name: string, amount: number, unit: string): Macros | null {
 const food = findFood(name); if (!food) return null;
 const g = toGrams(food, amount, unit); return g === null ? null : macrosOf(food, g);
}

export interface Substitute { food: Food; grams: number; macros: Macros; basis: 'proteína' | 'calorias'; }
/** Equivalent swaps from the same food group: protein sources match grams of protein, other groups match calories. Rounded to 5 g; closest in calories first. */
export function substitutesFor(name: string, amount: number, unit: string, limit = 3): Substitute[] {
 const food = findFood(name); if (!food || food.group === 'veg' || food.group === 'dish') return [];
 const g = toGrams(food, amount, unit); if (!g) return [];
 const basis = food.group === 'protein' ? 'proteína' : 'calorias';
 const key = basis === 'proteína' ? 'p' : 'kcal';
 const goal = food.per100[key] * g / 100;
 return FOODS.filter(x => x.group === food.group && x.key !== food.key && x.per100[key] > 0).map(x => {
  const grams = Math.max(5, Math.round(goal / x.per100[key] * 100 / 5) * 5);
  return { food: x, grams, macros: macrosOf(x, grams), basis } as Substitute;
 }).sort((a, b) => Math.abs(a.macros.kcal - g * food.per100.kcal / 100) - Math.abs(b.macros.kcal - g * food.per100.kcal / 100)).slice(0, limit);
}
export const fmtKcal = (n: number) => `${Math.round(n).toLocaleString('pt-BR')} kcal`;
