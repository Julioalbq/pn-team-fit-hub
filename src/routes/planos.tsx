import { createFileRoute } from '@tanstack/react-router';
import { PrescriptionScreen } from '@/features/pn/manage';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/planos')({
 head:()=>pageHead('Planos Nutricionais','Prescreva refeições e acompanhe a evolução alimentar.'),
 component:()=> <PrescriptionScreen nutrition/>,
});
