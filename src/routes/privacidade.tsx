import { createFileRoute } from '@tanstack/react-router';
import { PrivacyScreen } from '@/features/pn/privacy';
import { pageHead } from '@/features/pn/meta';

export const Route = createFileRoute('/privacidade')({
  head: () => pageHead('Privacidade', 'Saiba como o PN CLUB protege seus dados e como exportar registros ou excluir sua conta.'),
  component: () => <PrivacyScreen />,
});
