import { createFileRoute } from '@tanstack/react-router';
import { ChatScreen } from '@/features/pn/chat';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/chat')({
 head:()=>pageHead('Hub de Comunicação','Converse com seu Personal, Nutri e equipe em um só lugar.'),
 component:()=> <ChatScreen/>,
});
