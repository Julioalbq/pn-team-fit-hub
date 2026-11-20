import { createFileRoute } from '@tanstack/react-router';
import { StaffScreen } from '@/features/pn/staff';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/evasao')({
 head:()=>pageHead('Indicadores de Evasão','Identifique ausências e retome o contato com seus alunos.'),
 component:()=> <StaffScreen view="retention"/>,
});
