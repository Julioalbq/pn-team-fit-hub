import { createFileRoute } from '@tanstack/react-router';
import { ProfileScreen } from '@/features/pn/account';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/perfil')({
 head:()=>pageHead('Meu perfil','Seus objetivos, dados pessoais e acesso ao PN TEAM.'),
 component:()=> <ProfileScreen/>,
});
