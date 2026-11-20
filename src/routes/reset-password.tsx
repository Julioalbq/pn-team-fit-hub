import { createFileRoute } from '@tanstack/react-router';
import { ResetScreen } from '@/features/pn/account';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/reset-password')({
 head:()=>pageHead('Nova senha','Recupere seu acesso com segurança no PN TEAM.'),
 component:()=> <ResetScreen/>,
});
