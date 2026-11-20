import { createFileRoute } from '@tanstack/react-router';
import { AuthScreen } from '@/features/pn/account';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/auth')({
 head:()=>pageHead('Entrar','Acesse sua conta PN TEAM e continue sua evolução.'),
 component:()=> <AuthScreen/>,
});
