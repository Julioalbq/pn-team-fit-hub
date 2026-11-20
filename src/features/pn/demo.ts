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
export interface CareEvent { id:string; student_id:string; kind:string; content:Record<string,unknown>; status:string; response:string|null; created_at:string; }
export interface Message { id:string; student_id:string; sender_id:string; channel:string; body:string; media_path:string|null; media_type:string|null; created_at:string; }
export const initialEvents:CareEvent[] = [
 {id:'demo-pain',student_id:'julio',kind:'pain',content:{area:'Ombro Direito',intensity:7,exercise:'Desenv. Halteres 22kg · Série 2/4',description:'Dor aguda no ombro direito ao passar de 90°'},status:'pending',response:null,created_at:new Date().toISOString()},
 {id:'demo-meal',student_id:'mariana',kind:'meal',content:{meal:'Almoço',image:media.meal},status:'pending',response:null,created_at:new Date().toISOString()},
];
export const initialMessages:Message[] = [
 {id:'m1',student_id:'julio',sender_id:'personal',channel:'personal',body:'Júlio, reduza 2kg na próxima série e foque na retração de escápulas. Grave a execução de frente se o incômodo persistir.',media_path:null,media_type:null,created_at:'2026-11-20T14:32:00Z'},
 {id:'m2',student_id:'julio',sender_id:'julio',channel:'personal',body:'Puxada Articulada - Série 3',media_path:media.video,media_type:'image',created_at:'2026-11-20T14:36:00Z'},
 {id:'m3',student_id:'julio',sender_id:'nutritionist',channel:'nutritionist',body:'Prato do almoço aprovado! 48g de proteína atingidos, segue o plano para o pós-treino.',media_path:media.meal,media_type:'image',created_at:'2026-11-20T12:50:00Z'},
 {id:'m4',student_id:'julio',sender_id:'personal',channel:'team',body:'Equipe alinhada para a semana. Camila, ajustei o volume do treino de hoje para respeitar a recuperação do ombro.',media_path:null,media_type:null,created_at:'2026-11-20T13:00:00Z'},
];
