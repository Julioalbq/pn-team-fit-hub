import { createFileRoute } from '@tanstack/react-router';
import { DietScreen } from '@/features/pn/diet';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/dieta')({
 head:()=>pageHead('Plano alimentar','Refeições, hidratação e validação dos pratos com sua nutricionista.'),
 component:()=> <DietScreen/>,
});
