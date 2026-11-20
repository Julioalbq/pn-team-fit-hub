import { createFileRoute } from '@tanstack/react-router';
import { HomeScreen } from '@/features/pn/home';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/')({
 head:()=>pageHead('Início','Seu treino de hoje, refeições e contato com sua equipe.'),
 component:()=> <HomeScreen/>,
});
