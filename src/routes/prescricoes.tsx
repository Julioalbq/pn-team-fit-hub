import { createFileRoute } from '@tanstack/react-router';
import { PrescriptionScreen } from '@/features/pn/manage';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/prescricoes')({
 head:()=>pageHead('Prescrição de Treinos','Prescreva treinos e alinhe o acompanhamento com a equipe.'),
 component:()=> <PrescriptionScreen/>,
});
