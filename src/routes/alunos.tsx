import { createFileRoute } from '@tanstack/react-router';
import { StaffScreen } from '@/features/pn/staff';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/alunos')({
 head:()=>pageHead('Gestão de Alunos','Acompanhamento dos alunos vinculados à sua equipe.'),
 component:()=> <StaffScreen view="students"/>,
});
