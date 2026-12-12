import { createFileRoute } from '@tanstack/react-router';
import { WorkoutScreen } from '@/features/pn/workout';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/treino')({
 head:()=>pageHead('Treino em execução','Registre suas séries e acompanhe seu descanso com o PN CLUB.'),
 component:()=> <WorkoutScreen/>,
});
