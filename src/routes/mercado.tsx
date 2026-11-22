import { createFileRoute } from '@tanstack/react-router';
import { MarketScreen } from '@/features/pn/market';
import { pageHead } from '@/features/pn/meta';
export const Route = createFileRoute('/mercado')({
 head:()=>pageHead('Mercado da semana','Lista de compras com as quantidades exatas de cada ingrediente da dieta semanal.'),
 component:()=> <MarketScreen/>,
});
