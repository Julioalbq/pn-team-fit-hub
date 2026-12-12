import { createFileRoute } from '@tanstack/react-router';
import { TeamScreen } from '@/features/pn/manage';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/equipe')({
 head:()=>pageHead('Acesso da Equipe','Gerencie convites e vínculos dos profissionais PN CLUB.'),
 component:()=> <TeamScreen/>,
});
