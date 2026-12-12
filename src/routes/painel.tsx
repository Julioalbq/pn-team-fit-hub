import { createFileRoute } from '@tanstack/react-router';
import { StaffScreen } from '@/features/pn/staff';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/painel')({
 head:()=>pageHead('Painel da equipe','Acompanhe alertas e cuide dos seus alunos no PN CLUB.'),
 component:()=> <StaffScreen/>,
});
