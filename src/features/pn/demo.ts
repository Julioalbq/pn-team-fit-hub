import { media } from './media';
export const demoStudents = [
 {id:'julio',name:'Júlio Cesar',goal:'Hipertrofia',frequency:'4/5',diet:92,status:'Dor',avatar:media.julio},
 {id:'mariana',name:'Mariana Silva',goal:'Emagrecimento',frequency:'5/5',diet:88,status:'Foto pendente',avatar:media.mariana},
 {id:'pedro',name:'Pedro Santos',goal:'Condicionamento',frequency:'1/4',diet:61,status:'Ausente 3d',avatar:media.pedro},
 {id:'renata',name:'Renata Lopes',goal:'Força',frequency:'3/4',diet:95,status:'—',avatar:media.renata},
];
export const exercises = [
 {name:'Puxada Frontal Aberta',sets:3,reps:'10 a 12 reps',weight:55,image:media.pulldown},
 {name:'Remada Baixa',sets:3,reps:'10 a 12 reps',weight:45,image:media.row},
 {name:'Rosca Direta',sets:3,reps:'12 reps',weight:20,image:media.curl},
 {name:'Puxada Articulada',sets:3,reps:'10 a 12 reps',weight:50,image:media.pulldown},
 {name:'Remada Unilateral',sets:3,reps:'12 reps',weight:22,image:media.row},
 {name:'Rosca Alternada',sets:3,reps:'12 reps',weight:12,image:media.curl},
 {name:'Rosca Martelo',sets:3,reps:'12 reps',weight:14,image:media.curl},
];
export interface CareEvent { id:string; student_id:string; kind:string; content:Record<string,unknown>; status:string; response:string|null; created_at:string; seen_at?:string|null; resolved_at?:string|null; }
/** What a message is about: tapping it opens the exercise or meal. */
export interface MsgContext { type:'exercise'|'meal'|'pain'; name:string; day?:string; set?:number; }
export interface Message { id:string; student_id:string; sender_id:string; channel:string; body:string; media_path:string|null; media_type:string|null; created_at:string; context?:MsgContext|null; }
export const initialEvents:CareEvent[] = [
 {id:'demo-pain',student_id:'julio',kind:'pain',content:{area:'Ombro Direito',intensity:7,exercise:'Desenvolvimento Halteres',set:2,day:'thu',description:'Dor aguda no ombro direito ao passar de 90°'},status:'pending',response:null,created_at:new Date('2026-11-20T14:00:00Z').toISOString(),seen_at:new Date('2026-11-20T14:15:00Z').toISOString(),resolved_at:null},
 {id:'demo-meal',student_id:'mariana',kind:'meal',content:{meal:'Almoço',image:media.meal},status:'pending',response:null,created_at:'2026-11-20T14:35:00Z'},
];
export const initialMessages:Message[] = [
 {id:'m1',student_id:'julio',sender_id:'personal',channel:'personal',body:'Júlio, reduza 2kg na próxima série e foque na retração de escápulas. Grave a execução de frente se o incômodo persistir.',media_path:null,media_type:null,created_at:'2026-11-20T14:32:00Z'},
 {id:'m2',student_id:'julio',sender_id:'julio',channel:'personal',body:'Vídeo de execução · Série 3',media_path:media.video,media_type:'image',created_at:'2026-11-20T14:36:00Z',context:{type:'exercise',name:'Puxada Articulada',day:'tue',set:3}},
 {id:'m3',student_id:'julio',sender_id:'nutritionist',channel:'nutritionist',body:'Prato do almoço aprovado! 48g de proteína atingidos, segue o plano para o pós-treino.',media_path:media.meal,media_type:'image',created_at:'2026-11-20T12:50:00Z',context:{type:'meal',name:'Almoço',day:'fri'}},
 {id:'m4',student_id:'julio',sender_id:'personal',channel:'team',body:'Equipe alinhada para a semana. Camila, ajustei o volume do treino de hoje para respeitar a recuperação do ombro.',media_path:null,media_type:null,created_at:'2026-11-20T13:00:00Z'},
];
import type { WeekPlan } from './week';
const backBiceps = exercises.map(x => `${x.name} · ${x.sets}×${x.reps.replace(' a ', '–').replace(' reps', '')} · ${x.weight}kg`).join('\n');
export const demoWorkoutWeek: WeekPlan = {
 mon: { title: 'Treino A · Peito e Tríceps', rest: false, text: 'Supino Reto · 4×8–10 · 60kg\nSupino Inclinado Halteres · 3×10 · 24kg\nCrucifixo Máquina · 3×12 · 40kg\nTríceps Corda · 3×12 · 25kg\nTríceps Francês · 3×10 · 14kg' },
 tue: { title: 'Treino B · Costas e Bíceps', rest: false, text: backBiceps },
 wed: { title: 'Treino C · Pernas', rest: false, text: 'Agachamento Livre · 4×8 · 70kg\nLeg Press 45° · 4×10 · 180kg\nCadeira Extensora · 3×12 · 50kg\nMesa Flexora · 3×12 · 40kg\nPanturrilha em Pé · 4×15 · 60kg' },
 thu: { title: 'Treino D · Ombros e Abdômen', rest: false, text: 'Desenvolvimento Halteres · 4×10 · 22kg\nElevação Lateral · 3×12 · 10kg\nCrucifixo Inverso · 3×12 · 8kg\nAbdominal Infra · 3×15 · 0kg' },
 fri: { title: 'Treino E · Full Body', rest: false, text: 'Levantamento Terra · 4×6 · 80kg\nRemada Curvada · 3×10 · 40kg\nSupino Reto · 3×10 · 55kg\nAfundo com Halteres · 3×12 · 14kg' },
 sat: { title: 'Cardio e Mobilidade', rest: false, text: 'Esteira Inclinada · 1×30 min · 0kg\nMobilidade de Quadril · 3×10 · 0kg\nPrancha · 3×40s · 0kg' },
 sun: { title: 'Descanso', rest: true, text: 'Caminhada leve e alongamento, se quiser.' },
};
const breakfast = 'Café da Manhã 07:30\nOvos mexidos · 2 unidades\nPão integral · 2 fatias\nMamão · 100g';
const snack = 'Lanche da Tarde 16:00\nIogurte natural · 170g\nBanana · 1 unidade\nAveia · 30g';
const day = (title: string, lunch: string, dinner: string) => ({ title, rest: false, text: `${breakfast}\n\nAlmoço 12:30\n${lunch}\n\n${snack}\n\nJantar 20:00\n${dinner}` });
const chicken = 'Frango Grelhado · 150g\nArroz Integral · 120g\nFeijão · 80g\nSalada · à vontade';
const fish = 'Peixe grelhado · 150g\nBatata-doce · 150g\nLegumes · à vontade';
const beef = 'Patinho moído · 130g\nArroz Integral · 120g\nFeijão · 80g\nSalada · à vontade';
export const demoNutritionWeek: WeekPlan = {
 mon: day('Cardápio de treino', chicken, fish), tue: day('Cardápio de treino', beef, fish), wed: day('Cardápio de treino', chicken, 'Omelete · 3 ovos\nSalada · à vontade\nAzeite · 1 colher'),
 thu: day('Cardápio de treino', beef, fish), fri: day('Cardápio de treino', chicken, fish), sat: day('Cardápio leve', fish, 'Sopa de legumes com frango · 400ml'),
 sun: day('Cardápio livre com equilíbrio', chicken, 'Refeição livre · 1 prato'),
};

import { parseExercises, parseMeals, WEEK_DAYS } from './week';
import { repRange, type Effort } from './progression';
import { blankLog, isoDay, type MealLog } from './nutrition';
import type { BodyLog, Health } from './health';
const DEMO_NOW = new Date('2026-12-05T12:00:00Z');
const dateOfWeekday = (index: number, weeksBack: number, hour: number) => { const d = new Date(DEMO_NOW.getFullYear(), DEMO_NOW.getMonth(), DEMO_NOW.getDate() - ((DEMO_NOW.getDay() + 6) % 7) + index - weeksBack * 7, hour); return d; };
/** Two previous weeks of sets for Júlio, so "última vez" and the progression have history. */
export const demoSetEvents: CareEvent[] = WEEK_DAYS.flatMap((d, index) => [2, 1].flatMap(weeksBack => {
 const plan = demoWorkoutWeek[d.key]; if (plan.rest) return [];
 const when = dateOfWeekday(index, weeksBack, 19); if (when >= DEMO_NOW) return [];
 const session = `demo-${d.key}-${weeksBack}`;
 return parseExercises(plan.text).flatMap((ex, e) => Array.from({ length: ex.sets }, (_, i) => {
  const [lo] = repRange(ex.reps) ?? [12, 12];
  const effort: Effort = e === 0 ? 'easy' : i === ex.sets - 1 && e % 2 === 1 ? 'limit' : 'ideal';
  const weight = Math.max(0, ex.weight - (weeksBack === 2 ? 2.5 : 0));
  return { id: `${session}-${e}-${i}`, student_id: 'julio', kind: 'set', content: { exercise: ex.name, weight, reps: lo + (weeksBack === 1 ? 1 : 0), set: i + 1, effort, session, day: d.key }, status: 'pending', response: null, created_at: new Date(when.getTime() + (e * 10 + i * 3) * 60000).toISOString() } as CareEvent;
 }));
}));
/** Meal records for the past days of this week and last week (demo adherence history). */
export const demoMealLogs: MealLog[] = [1, 0].flatMap(weeksBack => WEEK_DAYS.flatMap((d, index) => {
 const date = dateOfWeekday(index, weeksBack, 12); const today = isoDay(DEMO_NOW); const day = isoDay(date);
 if (day > today) return [];
 return parseMeals(demoNutritionWeek[d.key].text).filter(m => m.items.length).flatMap((m, mi): MealLog[] => {
  if (day === today && mi > 0) return [];
  const log = blankLog('julio', day, m); const seed = (index * 7 + mi * 3 + weeksBack) % 9;
  if (seed === 4) return [{ ...log, status: 'skipped' as const, reason: 'Sem tempo' }];
  log.items.forEach((x, i) => { x.eaten = !(seed === 2 && i === log.items.length - 1); });
  return [{ ...log, status: log.items.every(x => x.eaten) ? 'eaten' as const : 'partial' as const }];
 });
}));
export const demoHealth: Record<string, Health> = { julio: { injuries: 'Desconforto no ombro direito em movimentos acima da cabeça (desde outubro).', restrictions: 'Intolerância leve à lactose.', routine: 'Trabalho das 9h às 18h · treino às 19h · durmo das 23h às 6h30.', goals: [{ title: 'Chegar a 80 kg', target: '80 kg', deadline: '2027-02-28' }, { title: 'Supino reto 70 kg × 8', target: '70 kg', deadline: '2027-03-31' }], updated_at: '2026-11-16T09:00:00Z' } };
export const demoBodyLogs: BodyLog[] = [85.2, 84.6, 84.1, 83.9, 83.2, 82.9, 82.5].map((w, i) => {
 const d = new Date(DEMO_NOW.getFullYear(), DEMO_NOW.getMonth(), DEMO_NOW.getDate() - (6 - i) * 7);
 return { id: `demo-body-${i}`, student_id: 'julio', logged_on: isoDay(d), weight_kg: w, waist_cm: Math.round((92 - i * 0.8) * 10) / 10, hip_cm: 101 - i * 0.3, chest_cm: 104 + i * 0.2, arm_cm: 36.5 + i * 0.1, thigh_cm: 58 + i * 0.1, photo_path: i === 0 || i === 6 ? media.julio : null, note: '', created_at: d.toISOString() };
});
export const demoReads = [{ student_id: 'julio', channel: 'personal', user_id: 'personal', read_at: '2026-11-20T14:40:00Z' }, { student_id: 'julio', channel: 'nutritionist', user_id: 'nutritionist', read_at: '2026-11-20T13:10:00Z' }];
