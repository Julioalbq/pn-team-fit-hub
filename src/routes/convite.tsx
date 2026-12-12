import { createFileRoute } from '@tanstack/react-router';
import { InvitationScreen } from '@/features/pn/manage';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/convite')({
 head:()=>pageHead('Convite da equipe','Aceite seu convite para integrar a equipe PN CLUB.'),
 component:()=> <InvitationScreen/>,
});
